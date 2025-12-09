// proxy.js
import { NextRequest, NextResponse } from 'next/server';
import { auth } from './server/auth';

export async function proxy(request: NextRequest) {
    const isAuthenticated = await auth();

    if (!isAuthenticated && request.nextUrl.pathname.startsWith('/dashboard')) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*'], // Apply proxy to all routes under /dashboard
};