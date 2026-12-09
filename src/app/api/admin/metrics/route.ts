import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  try {
    await requireAdmin();

    // 1. Users metrics
    const userRes = await query(`
      SELECT
        COUNT(*)::int as total_users,
        COUNT(CASE WHEN status = 'PARTIALLY_APPROVED' THEN 1 END)::int as partially_approved_users,
        COUNT(CASE WHEN status = 'FULLY_APPROVED' THEN 1 END)::int as fully_approved_users,
        COUNT(CASE WHEN status = 'SUSPENDED' THEN 1 END)::int as suspended_users,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END)::int as new_registrations_7d
      FROM users WHERE role = 'user'
    `);

    // 2. Referrals metrics
    const refRes = await query(`
      SELECT
        COUNT(*)::int as total_referrals,
        COUNT(CASE WHEN status = 'Approved' OR status = 'Qualified' THEN 1 END)::int as approved_referrals,
        COUNT(CASE WHEN status = 'Registered' OR status = 'Pending review' THEN 1 END)::int as pending_referrals,
        COALESCE(SUM(reward_amount), 0)::numeric(14,2) as total_referral_rewards
      FROM referral_relationships
    `);

    // 3. Products & Purchases
    const prodRes = await query(`
      SELECT
        COUNT(*)::int as total_purchases,
        COALESCE(SUM(purchase_price), 0)::numeric(14,2) as total_product_sales,
        COALESCE(SUM(actual_recorded_earnings), 0)::numeric(14,2) as total_simulated_earnings,
        COUNT(CASE WHEN status = 'Active' THEN 1 END)::int as active_purchases
      FROM product_purchases
    `);

    // 4. Bonuses issued
    const promoRes = await query(`
      SELECT
        COALESCE(SUM(amount), 0)::numeric(14,2) as total_promotional_bonuses
      FROM promotional_rewards
    `);

    // 5. Withdrawals
    const wdRes = await query(`
      SELECT
        COUNT(*)::int as total_withdrawals,
        COUNT(CASE WHEN status = 'Pending' THEN 1 END)::int as pending_withdrawals,
        COALESCE(SUM(CASE WHEN status = 'Pending' THEN amount ELSE 0 END), 0)::numeric(14,2) as pending_withdrawal_amount,
        COALESCE(SUM(CASE WHEN status = 'Completed' THEN amount ELSE 0 END), 0)::numeric(14,2) as completed_withdrawal_amount
      FROM withdrawals
    `);

    // 6. Total transactions
    const txRes = await query(`
      SELECT COUNT(*)::int as total_transactions FROM wallet_transactions
    `);

    return NextResponse.json({
      success: true,
      metrics: {
        users: userRes.rows[0],
        referrals: refRes.rows[0],
        products: prodRes.rows[0],
        bonuses: promoRes.rows[0],
        withdrawals: wdRes.rows[0],
        transactions_count: txRes.rows[0].total_transactions,
      },
    });
  } catch (error: any) {
    console.error('Admin metrics error:', error);
    if (error.message?.includes('UNAUTHORIZED') || error.message?.includes('FORBIDDEN')) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Failed to fetch admin metrics' }, { status: 500 });
  }
}
