import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { query } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'tele-products-super-secret-jwt-key-2026';
const COOKIE_NAME = 'tp_auth_token';

export interface AuthUser {
  id: number;
  username: string;
  email: string | null;
  phone: string | null;
  full_name: string;
  role: 'user' | 'admin';
  status: 'PARTIALLY_APPROVED' | 'FULLY_APPROVED' | 'SUSPENDED';
  referral_code?: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(user: AuthUser): string {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      status: user.status,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) return null;

    const payload = verifyToken(token);
    if (!payload?.id) return null;

    // Fetch fresh user data from database to reflect any approval / status changes immediately
    const res = await query(
      `SELECT u.id, u.username, u.email, u.phone, u.full_name, u.role, u.status, rc.code as referral_code
       FROM users u
       LEFT JOIN referral_codes rc ON rc.user_id = u.id
       WHERE u.id = $1`,
      [payload.id]
    );

    if (res.rows.length === 0) return null;

    const user = res.rows[0];
    if (user.status === 'SUSPENDED') {
      return null;
    }

    return user;
  } catch (err) {
    console.error('Error fetching session user:', err);
    return null;
  }
}

export async function requireAuth(): Promise<AuthUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  return user;
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireAuth();
  if (user.role !== 'admin') {
    throw new Error('FORBIDDEN_NOT_ADMIN');
  }
  return user;
}

export { COOKIE_NAME };
