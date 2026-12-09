import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { getSetting } from '@/lib/settings';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
    }

    // Fetch wallet
    const walletRes = await query(
      `SELECT promotional_balance, available_balance, product_earnings_balance, active_products_invested
       FROM wallets WHERE user_id = $1`,
      [user.id]
    );

    const wallet = walletRes.rows[0] || {
      promotional_balance: '0.00',
      available_balance: '0.00',
      product_earnings_balance: '0.00',
      active_products_invested: '0.00',
    };

    // Fetch unread notifications count
    const notifRes = await query(
      `SELECT COUNT(*)::int as unread_count FROM notifications WHERE user_id = $1 AND is_read = FALSE`,
      [user.id]
    );

    // Fetch referral counts
    const refRes = await query(
      `SELECT
         COUNT(*)::int as total_referrals,
         COUNT(CASE WHEN status = 'Approved' OR status = 'Qualified' THEN 1 END)::int as approved_referrals,
         COUNT(CASE WHEN status = 'Registered' OR status = 'Pending review' THEN 1 END)::int as pending_referrals
       FROM referral_relationships
       WHERE referrer_id = $1`,
      [user.id]
    );

    const telegramAdmin = await getSetting('telegram_admin_username', 'TELE_PRODUCTS_ADMIN');

    return NextResponse.json({
      authenticated: true,
      user,
      wallet: {
        promotional_balance: parseFloat(wallet.promotional_balance),
        available_balance: parseFloat(wallet.available_balance),
        product_earnings_balance: parseFloat(wallet.product_earnings_balance),
        active_products_invested: parseFloat(wallet.active_products_invested),
        total_balance: parseFloat(
          (
            parseFloat(wallet.available_balance) +
            parseFloat(wallet.product_earnings_balance) +
            parseFloat(wallet.promotional_balance)
          ).toFixed(2)
        ),
      },
      stats: {
        unread_notifications: notifRes.rows[0]?.unread_count || 0,
        total_referrals: refRes.rows[0]?.total_referrals || 0,
        approved_referrals: refRes.rows[0]?.approved_referrals || 0,
        pending_referrals: refRes.rows[0]?.pending_referrals || 0,
      },
      config: {
        telegram_admin_username: telegramAdmin,
        telegram_admin_url: `https://t.me/${telegramAdmin.replace(/^@/, '')}`,
      },
    });
  } catch (error: any) {
    console.error('Session verification error:', error);
    return NextResponse.json({ authenticated: false, error: 'Session lookup failed' }, { status: 500 });
  }
}
