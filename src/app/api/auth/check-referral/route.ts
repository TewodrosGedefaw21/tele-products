import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code')?.trim().toUpperCase();

  if (!code || code.length < 3) {
    return NextResponse.json({ valid: false, message: 'Code too short.' });
  }

  try {
    const res = await query(
      `SELECT rc.code, u.username
       FROM referral_codes rc
       JOIN users u ON u.id = rc.user_id
       WHERE rc.code = $1 AND rc.is_active = TRUE`,
      [code]
    );

    if (res.rows.length === 0) {
      return NextResponse.json({ valid: false, message: `Referral code "${code}" does not exist.` });
    }

    return NextResponse.json({
      valid: true,
      message: `Valid referral code — referred by @${res.rows[0].username}`,
      referrer_username: res.rows[0].username,
    });
  } catch (err) {
    return NextResponse.json({ valid: false, message: 'Could not verify code.' });
  }
}
