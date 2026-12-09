import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const res = await query(
      `SELECT id, title, message, type, is_read, link_url, created_at
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC LIMIT 50`,
      [user.id]
    );

    const unreadCount = res.rows.filter((n) => !n.is_read).length;

    return NextResponse.json({
      success: true,
      unread_count: unreadCount,
      notifications: res.rows,
    });
  } catch (error: any) {
    console.error('Fetch notifications error:', error);
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, mark_all_read } = await req.json();

    if (mark_all_read) {
      await query(`UPDATE notifications SET is_read = TRUE WHERE user_id = $1`, [user.id]);
    } else if (id) {
      await query(`UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2`, [id, user.id]);
    }

    return NextResponse.json({ success: true, message: 'Updated notifications.' });
  } catch (error: any) {
    console.error('Update notifications error:', error);
    return NextResponse.json({ error: 'Failed to update notifications' }, { status: 500 });
  }
}
