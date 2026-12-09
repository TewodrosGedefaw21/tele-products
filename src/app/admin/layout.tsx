import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { query } from '@/lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'tele-products-super-secret-jwt-key-2026';
const COOKIE_NAME = 'tp_auth_token';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Server-side auth check — runs before ANY HTML is delivered to the client
  const cookieStore = cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    redirect('/login?next=/admin');
  }

  let payload: any;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    redirect('/login?next=/admin');
  }

  if (!payload?.id) {
    redirect('/login?next=/admin');
  }

  // Verify role fresh from DB (token could be stale if role changed)
  let isAdmin = false;
  try {
    const res = await query(`SELECT role FROM users WHERE id = $1`, [payload.id]);
    isAdmin = res.rows.length > 0 && res.rows[0].role === 'admin';
  } catch {
    redirect('/login?next=/admin');
  }

  if (!isAdmin) {
    redirect('/dashboard');
  }
  return <>{children}</>;
}
