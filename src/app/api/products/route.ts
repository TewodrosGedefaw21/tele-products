import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const res = await query(
      `SELECT id, name, slug, category, description, price, duration_days,
              projected_daily_rate, projected_total_return, risk_level, badge, features, is_active, is_paused
       FROM products
       WHERE is_active = TRUE
       ORDER BY price ASC`
    );

    return NextResponse.json({
      success: true,
      products: res.rows.map((p) => ({
        ...p,
        price: parseFloat(p.price),
        projected_daily_rate: parseFloat(p.projected_daily_rate),
        projected_total_return: parseFloat(p.projected_total_return),
        features: Array.isArray(p.features) ? p.features : JSON.parse(p.features || '[]'),
      })),
    });
  } catch (error: any) {
    console.error('Fetch products error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}
