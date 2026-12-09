import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getClient, query } from '@/lib/db';
import { createNotification } from '@/lib/notifications';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    let sql = `
      SELECT w.id, w.user_id, w.amount, w.fee_amount, w.net_amount, w.payment_method, w.account_details,
             w.status, w.admin_notes, w.rejection_reason, w.processed_at, w.created_at,
             u.username, u.full_name, u.email, u.phone
      FROM withdrawals w
      JOIN users u ON u.id = w.user_id
    `;
    const params: any[] = [];

    if (status && status !== 'all') {
      params.push(status);
      sql += ` WHERE w.status = $1`;
    }

    sql += ` ORDER BY w.created_at DESC LIMIT 100`;

    const res = await query(sql, params);

    return NextResponse.json({
      success: true,
      withdrawals: res.rows.map((w) => ({
        ...w,
        amount: parseFloat(w.amount),
        fee_amount: parseFloat(w.fee_amount),
        net_amount: parseFloat(w.net_amount),
        account_details: typeof w.account_details === 'string' ? JSON.parse(w.account_details) : w.account_details,
      })),
    });
  } catch (error: any) {
    console.error('Admin withdrawals fetch error:', error);
    return NextResponse.json({ error: error.message || 'Unauthorized' }, { status: 403 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const { withdrawal_id, new_status, admin_notes, rejection_reason } = await req.json();

    if (!withdrawal_id || !new_status) {
      return NextResponse.json({ error: 'Withdrawal ID and new status are required.' }, { status: 400 });
    }

    const client = await getClient();

    try {
      await client.query('BEGIN');

      const wRes = await client.query(
        `SELECT id, user_id, amount, status FROM withdrawals WHERE id = $1 FOR UPDATE`,
        [withdrawal_id]
      );

      if (wRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'Withdrawal request not found' }, { status: 404 });
      }

      const w = wRes.rows[0];
      const previousStatus = w.status;
      const amount = parseFloat(w.amount);

      if (new_status === 'Rejected') {
        if (!rejection_reason || rejection_reason.trim().length < 5) {
          await client.query('ROLLBACK');
          return NextResponse.json({ error: 'Rejection reason of at least 5 characters is required.' }, { status: 400 });
        }

        // Refund the deducted amount back to available balance if it wasn't already rejected
        if (previousStatus !== 'Rejected') {
          const walletRes = await client.query(
            `UPDATE wallets
             SET available_balance = available_balance + $1, updated_at = NOW()
             WHERE user_id = $2
             RETURNING id, available_balance`,
            [amount, w.user_id]
          );

          if (walletRes.rows.length > 0) {
            await client.query(
              `INSERT INTO wallet_transactions
               (wallet_id, user_id, transaction_type, amount, balance_bucket, balance_after, status, reference_id, description)
               VALUES ($1, $2, 'refund', $3, 'available', $4, 'completed', $5, $6)`,
              [
                walletRes.rows[0].id,
                w.user_id,
                amount,
                walletRes.rows[0].available_balance,
                `REFUND-WD-${w.id}`,
                `Refund for rejected withdrawal #${w.id}. Reason: ${rejection_reason.trim()}`,
              ]
            );
          }
        }

        await client.query(
          `UPDATE withdrawals
           SET status = 'Rejected', rejection_reason = $1, admin_notes = $2, processed_at = NOW(), updated_at = NOW()
           WHERE id = $3`,
          [rejection_reason.trim(), admin_notes || null, withdrawal_id]
        );

        await createNotification(
          w.user_id,
          'Withdrawal Request Rejected',
          `Your withdrawal request #${w.id} of ${amount.toLocaleString()} ETB was rejected. Funds were refunded to your available balance. Reason: ${rejection_reason.trim()}`,
          'withdrawal_status',
          '/withdraw'
        );
      } else {
        // 'Approved', 'Processing', 'Completed'
        await client.query(
          `UPDATE withdrawals
           SET status = $1, admin_notes = $2, processed_at = CASE WHEN $1 = 'Completed' THEN NOW() ELSE processed_at END, updated_at = NOW()
           WHERE id = $3`,
          [new_status, admin_notes || null, withdrawal_id]
        );

        // Update transaction status if completed
        if (new_status === 'Completed') {
          await client.query(
            `UPDATE wallet_transactions
             SET status = 'completed'
             WHERE reference_id LIKE $1`,
            [`WD-${w.id}-%`]
          );
        }

        await createNotification(
          w.user_id,
          `Withdrawal Status: ${new_status}`,
          `Your withdrawal request #${w.id} has been marked as ${new_status}.${admin_notes ? ' Note: ' + admin_notes : ''}`,
          'withdrawal_status',
          '/withdraw'
        );
      }

      // Log admin audit action
      await client.query(
        `INSERT INTO admin_actions (admin_user_id, action_type, target_type, target_id, details, reason)
         VALUES ($1, 'WITHDRAWAL_STATUS_CHANGE', 'WITHDRAWAL', $2, $3, $4)`,
        [
          admin.id,
          withdrawal_id.toString(),
          JSON.stringify({ previous: previousStatus, new: new_status, amount }),
          rejection_reason || admin_notes || 'Processed by admin',
        ]
      );

      await client.query('COMMIT');

      return NextResponse.json({ success: true, message: `Withdrawal marked as ${new_status}` });
    } catch (txErr) {
      await client.query('ROLLBACK');
      throw txErr;
    } finally {
      client.release();
    }
  } catch (error: any) {
    console.error('Update withdrawal error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update withdrawal' }, { status: 500 });
  }
}
