import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const COOKIE_NAME = 'tp_auth_token';
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'tele-products-super-secret-jwt-key-2026'
);

// Routes that require the user to be logged in (any role)
const AUTH_REQUIRED_PATHS = [
  '/dashboard',
  '/wallet',
  '/withdraw',
  '/my-products',
  '/products',
  '/referrals',
  '/transactions',
];

// Routes that require admin role
const ADMIN_PATHS = ['/admin'];

// API routes that require admin role
const ADMIN_API_PATHS = ['/api/admin'];

// API routes that require any authenticated user
const AUTH_API_PATHS = [
  '/api/dashboard',
  '/api/wallet',
  '/api/withdrawals',
  '/api/my-products',
  '/api/products/purchase',
  '/api/referrals',
  '/api/notifications',
  '/api/simulation/run',
];

function matchesPrefix(path: string, prefixes: string[]) {
  return prefixes.some((p) => path === p || path.startsWith(p + '/') || path.startsWith(p + '?'));
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip public assets and Next internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/' ||
    pathname.startsWith('/api/auth/') ||
    pathname.startsWith('/api/products') && !pathname.startsWith('/api/products/purchase')
  ) {
    return NextResponse.next();
  }

  const isAdminPage = matchesPrefix(pathname, ADMIN_PATHS);
  const isAdminApi = matchesPrefix(pathname, ADMIN_API_PATHS);
  const isAuthPage = matchesPrefix(pathname, AUTH_REQUIRED_PATHS);
  const isAuthApi = matchesPrefix(pathname, AUTH_API_PATHS);

  if (!isAdminPage && !isAdminApi && !isAuthPage && !isAuthApi) {
    return NextResponse.next();
  }

  // --- Verify JWT from cookie ---
  const token = req.cookies.get(COOKIE_NAME)?.value;

  if (!token) {
    // No session at all
    if (isAdminApi || isAuthApi) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }
    // Redirect pages to login
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  let payload: any;
  try {
    const { payload: p } = await jwtVerify(token, JWT_SECRET);
    payload = p;
  } catch {
    // Invalid / expired token
    if (isAdminApi || isAuthApi) {
      return NextResponse.json({ error: 'Unauthorized: Invalid or expired session.' }, { status: 401 });
    }
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('next', pathname);
    const res = NextResponse.redirect(loginUrl);
    res.cookies.delete(COOKIE_NAME);
    return res;
  }

  const role: string = payload.role ?? 'user';

  // --- Admin-only enforcement ---
  if (isAdminPage || isAdminApi) {
    if (role !== 'admin') {
      if (isAdminApi) {
        return NextResponse.json(
          { error: 'Forbidden: Admin access required.' },
          { status: 403 }
        );
      }
      // Regular user tried to visit /admin → send to their dashboard
      const dashUrl = req.nextUrl.clone();
      dashUrl.pathname = '/dashboard';
      dashUrl.search = '';
      return NextResponse.redirect(dashUrl);
    }
  }

  // --- Prevent admin from visiting user pages ---
  if (isAuthPage && role === 'admin') {
    const adminUrl = req.nextUrl.clone();
    adminUrl.pathname = '/admin';
    adminUrl.search = '';
    return NextResponse.redirect(adminUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
