import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { getSetting } from '@/lib/settings';
import { syncUserProductEarnings } from '@/lib/earnings';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Auto-settle any due 24h product earning cycles
    await syncUserProductEarnings(user.id);

    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const search = searchParams.get('search');

    // 1. Fetch wallet balances
    const walletRes = await query(
      `SELECT id, promotional_balance, available_balance, product_earnings_balance, active_products_invested
       FROM wallets WHERE user_id = $1`,
      [user.id]
    );

    const wallet = walletRes.rows[0] || {
      id: null,
      promotional_balance: '0.00',
      available_balance: '0.00',
      product_earnings_balance: '0.00',
      active_products_invested: '0.00',
    };

    // 2. Fetch transaction history
    let txQuery = `
      SELECT id, transaction_type, amount, balance_bucket, balance_after, status, reference_id, description, created_at
      FROM wallet_transactions
      WHERE user_id = $1
    `;
    const params: any[] = [user.id];

    if (type && type !== 'all') {
      params.push(type);
      txQuery += ` AND transaction_type = $${params.length}`;
    }

    if (search && search.trim().length > 0) {
      params.push(`%${search.trim()}%`);
      txQuery += ` AND (description ILIKE $${params.length} OR reference_id ILIKE $${params.length})`;
    }

    txQuery += ` ORDER BY created_at DESC LIMIT 100`;

    const txRes = await query(txQuery, params);

    // 3. Telegram verification link
    const telegramAdmin = await getSetting('telegram_admin_username', 'TELE_PRODUCTS_ADMIN');
    const minWithdrawal = await getSetting('min_withdrawal_amount', '2000.00');

    return NextResponse.json({
      success: true,
      wallet: {
        id: wallet.id,
        promotional_balance: parseFloat(wallet.promotional_balance),
        available_balance: parseFloat(wallet.available_balance),
        product_earnings_balance: parseFloat(wallet.product_earnings_balance),
        active_products_invested: parseFloat(wallet.active_products_invested),
        total_balance: parseFloat(
          (
            parseFloat(wallet.available_balance) +
            parseFloat(wallet.promotional_balance)
          ).toFixed(2)
        ),
      },
      user_status: user.status,
      is_partially_approved: user.status === 'PARTIALLY_APPROVED',
      is_fully_approved: user.status === 'FULLY_APPROVED',
      telegram_admin_username: telegramAdmin,
      telegram_admin_url: `https://t.me/${telegramAdmin.replace(/^@/, '')}`,
      min_withdrawal: parseFloat(minWithdrawal),
      transactions: txRes.rows.map((tx) => ({
        id: tx.id,
        type: tx.transaction_type,
        amount: parseFloat(tx.amount),
        bucket: tx.balance_bucket,
        balance_after: parseFloat(tx.balance_after),
        status: tx.status,
        reference_id: tx.reference_id,
        description: tx.description,
        created_at: tx.created_at,
      })),
    });
  } catch (error: any) {
    console.error('Fetch wallet error:', error);
    return NextResponse.json({ error: 'Failed to fetch wallet information' }, { status: 500 });
  }
}
