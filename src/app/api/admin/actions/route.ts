import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  try {
    await requireAdmin();

    const res = await query(
      `SELECT a.id, a.action_type, a.target_type, a.target_id, a.details, a.reason, a.created_at,
              u.username as admin_username, u.full_name as admin_name
       FROM admin_actions a
       LEFT JOIN users u ON u.id = a.admin_user_id
       ORDER BY a.created_at DESC LIMIT 100`
    );

    return NextResponse.json({
      success: true,
      actions: res.rows.map((r) => ({
        ...r,
        details: typeof r.details === 'string' ? JSON.parse(r.details) : r.details,
      })),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Unauthorized' }, { status: 403 });
  }
}
