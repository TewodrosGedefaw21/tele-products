import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyPassword, generateToken, COOKIE_NAME } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { identifier, password } = await req.json();

    if (!identifier || !password) {
      return NextResponse.json({ error: 'Username/Email and password are required.' }, { status: 400 });
    }

    const cleanId = identifier.trim().toLowerCase();

    // Query user by username, email, or phone
    const res = await query(
      `SELECT u.id, u.username, u.email, u.phone, u.full_name, u.password_hash, u.role, u.status, u.suspension_reason,
              rc.code as referral_code
       FROM users u
       LEFT JOIN referral_codes rc ON rc.user_id = u.id
       WHERE LOWER(u.username) = $1 OR LOWER(u.email) = $1 OR u.phone = $1`,
      [cleanId]
    );

    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'Invalid credentials. Please verify your details.' }, { status: 401 });
    }

    const user = res.rows[0];

    // Check account status
    if (user.status === 'SUSPENDED') {
      return NextResponse.json({
        error: `Account suspended. Reason: ${user.suspension_reason || 'Compliance review pending. Contact support.'}`,
      }, { status: 403 });
    }

    const isMatch = await verifyPassword(password, user.password_hash);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid credentials. Please check your password.' }, { status: 401 });
    }

    const token = generateToken({
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      full_name: user.full_name,
      role: user.role,
      status: user.status,
      referral_code: user.referral_code,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Logged in successfully.',
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        status: user.status,
        referral_code: user.referral_code,
      },
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred during login.' }, { status: 500 });
  }
}
