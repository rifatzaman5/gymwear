import { NextRequest, NextResponse } from 'next/server';

// Protect routes that require authentication
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Only check our protected routes
  const isProtected = pathname === '/user-detail' || pathname.startsWith('/user-detail/');
  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get('auth_token')?.value;
  if (token) return NextResponse.next();

  // Not authenticated: redirect to /authentication
  const url = req.nextUrl.clone();
  url.pathname = '/authentication';
  // Optional: preserve intended path, could add search param like ?redirect=...
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/user-detail', '/user-detail/:path*'],
};
