import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { getSetting } from '@/lib/settings';
import { syncUserProductEarnings } from '@/lib/earnings';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Auto-settle any due 24h product earning cycles
    await syncUserProductEarnings(user.id);

    // 1. Wallet balances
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

    const promoBal = parseFloat(wallet.promotional_balance);
    const availBal = parseFloat(wallet.available_balance);
    const earnBal = parseFloat(wallet.product_earnings_balance);
    const activeProd = parseFloat(wallet.active_products_invested);
    const totalBal = parseFloat((availBal + promoBal).toFixed(2));

    // 2. Referral metrics
    const refRes = await query(
      `SELECT
         COUNT(*)::int as total_referrals,
         COUNT(CASE WHEN status = 'Approved' OR status = 'Qualified' THEN 1 END)::int as approved_referrals,
         COUNT(CASE WHEN status = 'Registered' OR status = 'Pending review' THEN 1 END)::int as pending_referrals
       FROM referral_relationships
       WHERE referrer_id = $1`,
      [user.id]
    );

    // 3. User's referral code
    const codeRes = await query(`SELECT code FROM referral_codes WHERE user_id = $1`, [user.id]);
    const referralCode = codeRes.rows[0]?.code || '';

    // 4. Pending withdrawal check
    const wdRes = await query(
      `SELECT id, amount, status, payment_method, created_at
       FROM withdrawals
       WHERE user_id = $1
       ORDER BY created_at DESC LIMIT 1`,
      [user.id]
    );
    const latestWithdrawal = wdRes.rows[0] || null;

    // 5. Recent transactions (last 6)
    const txRes = await query(
      `SELECT id, transaction_type, amount, balance_bucket, balance_after, status, reference_id, description, created_at
       FROM wallet_transactions
       WHERE user_id = $1
       ORDER BY created_at DESC LIMIT 6`,
      [user.id]
    );

    // 6. Active products portfolio
    const prodRes = await query(
      `SELECT pp.id, pp.purchase_price, pp.duration_days, pp.start_date, pp.end_date,
              pp.actual_recorded_earnings, pp.projected_daily_earnings, pp.status,
              p.name as product_name, p.badge, p.projected_daily_rate
       FROM product_purchases pp
       JOIN products p ON p.id = pp.product_id
       WHERE pp.user_id = $1 AND pp.status = 'Active'
       ORDER BY pp.created_at DESC`,
      [user.id]
    );

    // 7. Simulated earnings chart data (last 14 days)
    const chartRes = await query(
      `SELECT earning_date::text as date, SUM(amount)::numeric(14,2) as daily_amount
       FROM simulated_earnings
       WHERE user_id = $1 AND earning_date >= CURRENT_DATE - INTERVAL '14 days'
       GROUP BY earning_date
       ORDER BY earning_date ASC`,
      [user.id]
    );

    // Fill in last 7 days chart array if empty or sparse
    const chartData: { date: string; amount: number; label: string }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().split('T')[0];
      const match = chartRes.rows.find((r) => r.date === dStr);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
      chartData.push({
        date: dStr,
        label: dayName,
        amount: match ? parseFloat(match.daily_amount) : 0,
      });
    }

    const telegramAdmin = await getSetting('telegram_admin_username', 'TELE_PRODUCTS_ADMIN');

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        status: user.status,
        referral_code: referralCode,
      },
      balances: {
        total_balance: totalBal,
        available_balance: availBal,
        promotional_balance: promoBal,
        product_earnings_balance: earnBal,
        active_products_invested: activeProd,
      },
      referrals: {
        code: referralCode,
        total: refRes.rows[0]?.total_referrals || 0,
        approved: refRes.rows[0]?.approved_referrals || 0,
        pending: refRes.rows[0]?.pending_referrals || 0,
      },
      latest_withdrawal: latestWithdrawal
        ? {
            id: latestWithdrawal.id,
            amount: parseFloat(latestWithdrawal.amount),
            status: latestWithdrawal.status,
            payment_method: latestWithdrawal.payment_method,
            created_at: latestWithdrawal.created_at,
          }
        : null,
      recent_transactions: txRes.rows.map((tx) => ({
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
      active_products: prodRes.rows.map((p) => ({
        id: p.id,
        name: p.product_name,
        badge: p.badge,
        price: parseFloat(p.purchase_price),
        daily_rate: parseFloat(p.projected_daily_rate),
        recorded_earnings: parseFloat(p.actual_recorded_earnings),
        status: p.status,
      })),
      chart_data: chartData,
      telegram: {
        username: telegramAdmin,
        url: `https://t.me/${telegramAdmin.replace(/^@/, '')}`,
      },
    });
  } catch (error: any) {
    console.error('Fetch dashboard error:', error);
    return NextResponse.json({ error: 'Failed to load dashboard data' }, { status: 500 });
  }
}
