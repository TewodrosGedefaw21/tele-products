import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  try {
    await requireAdmin();

    const res = await query(
      `SELECT p.*,
              (SELECT COUNT(*) FROM product_purchases WHERE product_id = p.id)::int as total_purchases,
              (SELECT COUNT(*) FROM product_purchases WHERE product_id = p.id AND status = 'Active')::int as active_purchases
       FROM products p
       ORDER BY p.price ASC`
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
    return NextResponse.json({ error: error.message || 'Unauthorized' }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const { name, slug, category, description, price, duration_days, projected_daily_rate, risk_level, badge, features } = body;

    if (!name || !price || !duration_days || !projected_daily_rate) {
      return NextResponse.json({ error: 'Name, price, duration, and projected rate are required.' }, { status: 400 });
    }

    const cleanSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const numPrice = parseFloat(price);
    const numDays = parseInt(duration_days, 10);
    const numRate = parseFloat(projected_daily_rate);
    const projectedTotal = parseFloat(((numPrice * numRate * numDays) / 100).toFixed(2));

    const res = await query(
      `INSERT INTO products
       (name, slug, category, description, price, duration_days, projected_daily_rate, projected_total_return, risk_level, badge, features)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id`,
      [
        name.trim(),
        cleanSlug,
        category || 'General',
        description || '',
        numPrice,
        numDays,
        numRate,
        projectedTotal,
        risk_level || 'Moderate',
        badge || null,
        JSON.stringify(features || []),
      ]
    );

    await query(
      `INSERT INTO admin_actions (admin_user_id, action_type, target_type, target_id, details)
       VALUES ($1, 'PRODUCT_CREATE', 'PRODUCT', $2, $3)`,
      [admin.id, res.rows[0].id.toString(), JSON.stringify({ name, price: numPrice })]
    );

    return NextResponse.json({ success: true, message: 'Product created successfully', product_id: res.rows[0].id });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create product' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const { id, name, category, description, price, duration_days, projected_daily_rate, risk_level, badge, is_active, is_paused } = body;

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required.' }, { status: 400 });
    }

    const numPrice = parseFloat(price);
    const numDays = parseInt(duration_days, 10);
    const numRate = parseFloat(projected_daily_rate);
    const projectedTotal = parseFloat(((numPrice * numRate * numDays) / 100).toFixed(2));

    await query(
      `UPDATE products
       SET name = $1, category = $2, description = $3, price = $4, duration_days = $5,
           projected_daily_rate = $6, projected_total_return = $7, risk_level = $8,
           badge = $9, is_active = $10, is_paused = $11, updated_at = NOW()
       WHERE id = $12`,
      [
        name,
        category,
        description,
        numPrice,
        numDays,
        numRate,
        projectedTotal,
        risk_level,
        badge,
        is_active,
        is_paused,
        id,
      ]
    );

    await query(
      `INSERT INTO admin_actions (admin_user_id, action_type, target_type, target_id, details)
       VALUES ($1, 'PRODUCT_UPDATE', 'PRODUCT', $2, $3)`,
      [admin.id, id.toString(), JSON.stringify(body)]
    );

    return NextResponse.json({ success: true, message: 'Product updated successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required.' }, { status: 400 });
    }

    // Check if any purchases exist
    const checkRes = await query('SELECT COUNT(*) FROM product_purchases WHERE product_id = $1', [id]);
    if (parseInt(checkRes.rows[0].count, 10) > 0) {
      // Soft disable
      await query('UPDATE products SET is_active = FALSE WHERE id = $1', [id]);
      return NextResponse.json({ success: true, message: 'Product disabled as existing purchase history exists.' });
    } else {
      await query('DELETE FROM products WHERE id = $1', [id]);
      return NextResponse.json({ success: true, message: 'Product deleted permanently.' });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete product' }, { status: 500 });
  }
}
