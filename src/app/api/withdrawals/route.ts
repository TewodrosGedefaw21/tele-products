import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getClient, query } from '@/lib/db';
import { getSetting } from '@/lib/settings';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const minAmount = parseFloat(await getSetting('min_withdrawal_amount', '2000.00'));
    const feePercent = parseFloat(await getSetting('withdrawal_fee_percent', '2.50'));
    const timeframe = await getSetting('withdrawal_processing_time', '1-24 Business Hours');
    const telegramAdmin = await getSetting('telegram_admin_username', 'TELE_PRODUCTS_ADMIN');

    // Get wallet available balance
    const walletRes = await query(
      `SELECT available_balance FROM wallets WHERE user_id = $1`,
      [user.id]
    );
    const availableBalance = parseFloat(walletRes.rows[0]?.available_balance || '0');

    // Get withdrawal history
    const res = await query(
      `SELECT id, amount, fee_amount, net_amount, payment_method, account_details, status, admin_notes, rejection_reason, processed_at, created_at
       FROM withdrawals
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [user.id]
    );

    return NextResponse.json({
      success: true,
      available_balance: availableBalance,
      min_withdrawal: minAmount,
      fee_percent: feePercent,
      processing_timeframe: timeframe,
      is_fully_approved: user.status === 'FULLY_APPROVED',
      is_partially_approved: user.status === 'PARTIALLY_APPROVED',
      telegram_admin_url: `https://t.me/${telegramAdmin.replace(/^@/, '')}`,
      withdrawals: res.rows.map((w) => ({
        id: w.id,
        amount: parseFloat(w.amount),
        fee_amount: parseFloat(w.fee_amount),
        net_amount: parseFloat(w.net_amount),
        payment_method: w.payment_method,
        account_details: typeof w.account_details === 'string' ? JSON.parse(w.account_details) : w.account_details,
        status: w.status,
        admin_notes: w.admin_notes,
        rejection_reason: w.rejection_reason,
        processed_at: w.processed_at,
        created_at: w.created_at,
      })),
    });
  } catch (error: any) {
    console.error('Fetch withdrawals error:', error);
    return NextResponse.json({ error: 'Failed to fetch withdrawals' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Rule: Must be FULLY_APPROVED
    if (user.status !== 'FULLY_APPROVED') {
      const telegramAdmin = await getSetting('telegram_admin_username', 'TELE_PRODUCTS_ADMIN');
      return NextResponse.json(
        {
          error:
            'Your account is partially approved. To complete account verification and gain access to withdrawal features, contact our administration team.',
          code: 'ACCOUNT_NOT_FULLY_APPROVED',
          telegram_url: `https://t.me/${telegramAdmin.replace(/^@/, '')}`,
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { amount, payment_method, account_number, account_name } = body;

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json({ error: 'Please enter a valid withdrawal amount.' }, { status: 400 });
    }

    const minAmount = parseFloat(await getSetting('min_withdrawal_amount', '2000.00'));
    if (parsedAmount < minAmount) {
      return NextResponse.json(
        { error: `Minimum withdrawal amount is ${minAmount.toLocaleString()} ETB.` },
        { status: 400 }
      );
    }

    if (!payment_method) {
      return NextResponse.json({ error: 'Please select a valid payment method.' }, { status: 400 });
    }

    if (!account_number || account_number.trim().length < 5) {
      return NextResponse.json({ error: 'Please enter a valid account or phone number.' }, { status: 400 });
    }

    if (!account_name || account_name.trim().length < 2) {
      return NextResponse.json({ error: 'Please enter the registered account holder name.' }, { status: 400 });
    }

    const feePercent = parseFloat(await getSetting('withdrawal_fee_percent', '2.50'));
    const feeAmount = parseFloat(((parsedAmount * feePercent) / 100).toFixed(2));
    const netAmount = parseFloat((parsedAmount - feeAmount).toFixed(2));

    const client = await getClient();

    try {
      await client.query('BEGIN');

      // Lock user's wallet
      const walletRes = await client.query(
        `SELECT id, available_balance FROM wallets WHERE user_id = $1 FOR UPDATE`,
        [user.id]
      );

      if (walletRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'Wallet not found.' }, { status: 500 });
      }

      const wallet = walletRes.rows[0];
      const availableBalance = parseFloat(wallet.available_balance);

      if (availableBalance < parsedAmount) {
        await client.query('ROLLBACK');
        return NextResponse.json(
          {
            error: `Insufficient available balance. You requested ${parsedAmount.toLocaleString()} ETB, but only have ${availableBalance.toLocaleString()} ETB available.`,
          },
          { status: 400 }
        );
      }

      // Deduct from available balance
      const newAvailableBalance = parseFloat((availableBalance - parsedAmount).toFixed(2));
      await client.query(
        `UPDATE wallets
         SET available_balance = $1, updated_at = NOW()
         WHERE id = $2`,
        [newAvailableBalance, wallet.id]
      );

      // Create withdrawal request
      const withdrawalRes = await client.query(
        `INSERT INTO withdrawals
         (user_id, amount, fee_amount, net_amount, payment_method, account_details, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'Pending')
         RETURNING id`,
        [
          user.id,
          parsedAmount,
          feeAmount,
          netAmount,
          payment_method,
          JSON.stringify({
            account_number: account_number.trim(),
            account_name: account_name.trim(),
            payment_method,
          }),
        ]
      );
      const withdrawalId = withdrawalRes.rows[0].id;

      // Record wallet transaction
      const refId = `WD-${withdrawalId}-${Date.now().toString().slice(-6)}`;
      await client.query(
        `INSERT INTO wallet_transactions
         (wallet_id, user_id, transaction_type, amount, balance_bucket, balance_after, status, reference_id, description)
         VALUES ($1, $2, 'withdrawal', $3, 'available', $4, 'pending', $5, $6)`,
        [
          wallet.id,
          user.id,
          -parsedAmount,
          newAvailableBalance,
          refId,
          `Withdrawal request #${withdrawalId} via ${payment_method} (${account_name})`,
        ]
      );

      // Create notification
      await client.query(
        `INSERT INTO notifications (user_id, title, message, type, link_url)
         VALUES ($1, 'Withdrawal Request Submitted', $2, 'withdrawal_request', '/withdraw')`,
        [
          user.id,
          `Your withdrawal request of ${parsedAmount.toLocaleString()} ETB via ${payment_method} has been received and is pending verification.`,
        ]
      );

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        message: 'Withdrawal request submitted successfully. It will be processed within the standard timeframe.',
        withdrawal_id: withdrawalId,
        new_balance: newAvailableBalance,
      });
    } catch (txErr) {
      await client.query('ROLLBACK');
      throw txErr;
    } finally {
      client.release();
    }
  } catch (error: any) {
    console.error('Withdrawal submission error:', error);
    return NextResponse.json({ error: error.message || 'Failed to submit withdrawal request' }, { status: 500 });
  }
}
