import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { query } from '@/lib/db';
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
    const statusFilter = searchParams.get('status');

    let sql = `
      SELECT pp.id, pp.purchase_price, pp.duration_days, pp.start_date, pp.end_date,
             pp.projected_daily_earnings, pp.projected_total_earnings, pp.actual_recorded_earnings,
             pp.status, pp.last_earnings_date, pp.created_at,
             p.name as product_name, p.slug as product_slug, p.category, p.projected_daily_rate,
             p.badge, p.risk_level,
             (SELECT COUNT(*)::int FROM simulated_earnings se WHERE se.purchase_id = pp.id) as days_credited
      FROM product_purchases pp
      JOIN products p ON p.id = pp.product_id
      WHERE pp.user_id = $1
    `;
    const params: any[] = [user.id];

    if (statusFilter && ['Active', 'Completed', 'Cancelled'].includes(statusFilter)) {
      sql += ` AND pp.status = $2`;
      params.push(statusFilter);
    }

    sql += ` ORDER BY pp.created_at DESC`;

    const res = await query(sql, params);

    const now = new Date();
    const MS_PER_DAY = 24 * 60 * 60 * 1000;
    const products = res.rows.map((row) => {
      const start = new Date(row.start_date).getTime();
      const end = new Date(row.end_date).getTime();
      const durationDays = Math.max(1, parseInt(row.duration_days, 10));
      const daysCredited = parseInt(row.days_credited || '0', 10);
      const totalDurationMs = Math.max(1, end - start);
      const elapsedMs = Math.max(0, Math.min(totalDurationMs, now.getTime() - start));
      const progressPercent = Math.min(100, Math.round((elapsedMs / totalDurationMs) * 100));
      const daysLeft = Math.max(0, Math.ceil((end - now.getTime()) / MS_PER_DAY));

      const purchasePrice = parseFloat(row.purchase_price);
      const dailyEarning = parseFloat(row.projected_daily_earnings);
      const dailyCreditReturn = parseFloat((purchasePrice / durationDays).toFixed(2));
      const totalDailyPayout = parseFloat((dailyEarning + dailyCreditReturn).toFixed(2));
      const nextPayoutAt =
        row.status === 'Active' && daysCredited < durationDays
          ? new Date(start + (daysCredited + 1) * MS_PER_DAY).toISOString()
          : null;

      return {
        id: row.id,
        product_name: row.product_name,
        product_slug: row.product_slug,
        category: row.category,
        badge: row.badge,
        risk_level: row.risk_level,
        purchase_price: purchasePrice,
        duration_days: durationDays,
        days_credited: daysCredited,
        start_date: row.start_date,
        end_date: row.end_date,
        projected_daily_earnings: dailyEarning,
        daily_credit_return: dailyCreditReturn,
        total_daily_payout: totalDailyPayout,
        next_payout_at: nextPayoutAt,
        projected_daily_rate: parseFloat(row.projected_daily_rate),
        projected_total_earnings: parseFloat(row.projected_total_earnings),
        actual_recorded_earnings: parseFloat(row.actual_recorded_earnings),
        status: row.status,
        last_earnings_date: row.last_earnings_date,
        progress_percent: progressPercent,
        days_remaining: daysLeft,
        created_at: row.created_at,
      };
    });

    return NextResponse.json({ success: true, purchases: products });
  } catch (error: any) {
    console.error('Fetch portfolio error:', error);
    return NextResponse.json({ error: 'Failed to fetch portfolio' }, { status: 500 });
  }
}
