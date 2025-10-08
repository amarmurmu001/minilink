import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Add paths that don't require authentication
const publicPaths = [
  '/api/auth/login',
  '/api/auth/register',
  '/login',
  '/register',
  '/',
  '/u', // Public profile pages start with /u/
];

export function middleware(request: NextRequest) {
  // Check if the path is public
  const isPublicPath = publicPaths.some(path => 
    request.nextUrl.pathname === path || 
    request.nextUrl.pathname.startsWith('/u/') ||
    request.nextUrl.pathname.startsWith('/_next/') ||
    request.nextUrl.pathname.startsWith('/api/u/') // Public API routes
  );

  // Allow public paths without authentication
  if (isPublicPath) {
    return NextResponse.next();
  }

  // Get token from cookie (edge runtime safe)
  const token = request.cookies.get('token')?.value || null;
  
  // If no token is present, redirect to login
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Optionally: we could do lightweight format check here. For now, just presence is enough
  return NextResponse.next();
}

// Configure paths that should be protected by authentication
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/settings/:path*',
    '/api/((?!auth|u).*)/:path*', // Protect all API routes except /api/auth and /api/u
  ],
};