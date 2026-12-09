import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getClient, query } from '@/lib/db';
import { createNotification } from '@/lib/notifications';
import { creditReferralBonusOnApproval } from '@/lib/referrals';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const status = searchParams.get('status');

    let sql = `
      SELECT u.id, u.username, u.email, u.phone, u.full_name, u.role, u.status, u.suspension_reason, u.created_at,
             w.promotional_balance, w.available_balance, w.product_earnings_balance, w.active_products_invested,
             rc.code as referral_code,
             (SELECT COUNT(*) FROM referral_relationships WHERE referrer_id = u.id)::int as referrals_count,
             (SELECT COUNT(*) FROM product_purchases WHERE user_id = u.id)::int as purchases_count
      FROM users u
      LEFT JOIN wallets w ON w.user_id = u.id
      LEFT JOIN referral_codes rc ON rc.user_id = u.id
      WHERE u.role = 'user'
    `;
    const params: any[] = [];

    if (search && search.trim().length > 0) {
      params.push(`%${search.trim()}%`);
      sql += ` AND (u.username ILIKE $${params.length} OR u.full_name ILIKE $${params.length} OR u.email ILIKE $${params.length} OR u.phone ILIKE $${params.length})`;
    }

    if (status && status !== 'all') {
      params.push(status);
      sql += ` AND u.status = $${params.length}`;
    }

    sql += ` ORDER BY u.created_at DESC LIMIT 100`;

    const res = await query(sql, params);

    return NextResponse.json({
      success: true,
      users: res.rows.map((u) => ({
        ...u,
        promotional_balance: parseFloat(u.promotional_balance || '0'),
        available_balance: parseFloat(u.available_balance || '0'),
        product_earnings_balance: parseFloat(u.product_earnings_balance || '0'),
        active_products_invested: parseFloat(u.active_products_invested || '0'),
      })),
    });
  } catch (error: any) {
    console.error('Admin users error:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch users' }, { status: 403 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const { user_id, action, status, reason, promotional_adjustment } = body;

    if (!user_id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const client = await getClient();

    try {
      await client.query('BEGIN');

      const userRes = await client.query('SELECT id, username, status FROM users WHERE id = $1', [user_id]);
      if (userRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      const targetUser = userRes.rows[0];

      if (action === 'CHANGE_STATUS') {
        if (!['PARTIALLY_APPROVED', 'FULLY_APPROVED'].includes(status)) {
          await client.query('ROLLBACK');
          return NextResponse.json({ error: 'Invalid approval status' }, { status: 400 });
        }

        await client.query(
          `UPDATE users SET status = $1, suspension_reason = NULL, updated_at = NOW() WHERE id = $2`,
          [status, user_id]
        );

        // Audit action
        await client.query(
          `INSERT INTO admin_actions (admin_user_id, action_type, target_type, target_id, details, reason)
           VALUES ($1, 'USER_STATUS_CHANGE', 'USER', $2, $3, $4)`,
          [admin.id, user_id.toString(), JSON.stringify({ previous: targetUser.status, new: status }), reason || 'Admin review']
        );

        // Notify user & credit any pending referral bonus to referrer
        if (status === 'FULLY_APPROVED') {
          await creditReferralBonusOnApproval(client, user_id, targetUser.username);
          await createNotification(
            user_id,
            'Account Fully Approved 🎉',
            'Your account has been fully verified and approved by the administration team! Product purchasing and withdrawal access are now active.',
            'account_approval',
            '/products'
          );
        } else {
          await createNotification(
            user_id,
            'Account Status Updated',
            'Your account verification status is currently set to Partially Approved. Please reach out to Telegram admin for guidance.',
            'account_approval',
            '/wallet'
          );
        }
      } else if (action === 'SUSPEND') {
        if (!reason || reason.trim().length < 5) {
          await client.query('ROLLBACK');
          return NextResponse.json({ error: 'A documented reason of at least 5 characters is required to suspend an account.' }, { status: 400 });
        }

        await client.query(
          `UPDATE users SET status = 'SUSPENDED', suspension_reason = $1, updated_at = NOW() WHERE id = $2`,
          [reason.trim(), user_id]
        );

        await client.query(
          `INSERT INTO admin_actions (admin_user_id, action_type, target_type, target_id, details, reason)
           VALUES ($1, 'USER_SUSPENSION', 'USER', $2, $3, $4)`,
          [admin.id, user_id.toString(), JSON.stringify({ previous: targetUser.status, new: 'SUSPENDED' }), reason.trim()]
        );
      } else if (action === 'ADJUST_PROMOTIONAL_BALANCE') {
        const adjustment = parseFloat(promotional_adjustment);
        if (isNaN(adjustment) || adjustment === 0) {
          await client.query('ROLLBACK');
          return NextResponse.json({ error: 'Valid non-zero adjustment amount is required.' }, { status: 400 });
        }

        if (!reason || reason.trim().length < 5) {
          await client.query('ROLLBACK');
          return NextResponse.json({ error: 'A documented reason of at least 5 characters is required for balance adjustments.' }, { status: 400 });
        }

        // Lock wallet
        const wRes = await client.query('SELECT id, promotional_balance FROM wallets WHERE user_id = $1 FOR UPDATE', [user_id]);
        if (wRes.rows.length === 0) {
          await client.query('ROLLBACK');
          return NextResponse.json({ error: 'Wallet not found' }, { status: 404 });
        }
        const wallet = wRes.rows[0];
        const currentBal = parseFloat(wallet.promotional_balance);
        const newBal = Math.max(0, parseFloat((currentBal + adjustment).toFixed(2)));

        await client.query(
          `UPDATE wallets SET promotional_balance = $1, updated_at = NOW() WHERE id = $2`,
          [newBal, wallet.id]
        );

        // Record promotional reward record
        await client.query(
          `INSERT INTO promotional_rewards (user_id, reward_type, amount, rules_applied)
           VALUES ($1, 'PROMO_ADJUSTMENT', $2, $3)`,
          [user_id, adjustment, `Admin adjustment: ${reason.trim()}`]
        );

        // Record wallet transaction
        await client.query(
          `INSERT INTO wallet_transactions
           (wallet_id, user_id, transaction_type, amount, balance_bucket, balance_after, status, reference_id, description)
           VALUES ($1, $2, 'adjustment', $3, 'promotional', $4, 'completed', $5, $6)`,
          [
            wallet.id,
            user_id,
            adjustment,
            newBal,
            `ADJ-${Date.now().toString().slice(-6)}`,
            `Admin promotional balance adjustment (${adjustment > 0 ? '+' : ''}${adjustment} ETB): ${reason.trim()}`,
          ]
        );

        // Audit action
        await client.query(
          `INSERT INTO admin_actions (admin_user_id, action_type, target_type, target_id, details, reason)
           VALUES ($1, 'BALANCE_ADJUSTMENT', 'USER', $2, $3, $4)`,
          [admin.id, user_id.toString(), JSON.stringify({ adjustment, previous: currentBal, new: newBal }), reason.trim()]
        );

        await createNotification(
          user_id,
          'Promotional Balance Adjusted',
          `Your promotional bonus balance has been adjusted by ${adjustment > 0 ? '+' : ''}${adjustment} ETB. Reason: ${reason.trim()}`,
          'admin_announcement',
          '/wallet'
        );
      }

      await client.query('COMMIT');
      return NextResponse.json({ success: true, message: 'User updated successfully' });
    } catch (txErr) {
      await client.query('ROLLBACK');
      throw txErr;
    } finally {
      client.release();
    }
  } catch (error: any) {
    console.error('Update user error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update user' }, { status: 500 });
  }
}
