import { type NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const isSupabaseConfigured = supabaseUrl?.startsWith('http') && supabaseKey && supabaseKey.length > 20;

    // Public routes
    const publicPaths = ['/auth/login', '/auth/signup', '/auth/callback'];
    const isPublicPath = publicPaths.some(path => pathname.startsWith(path));
    const isLandingPage = pathname === '/';
    const isApiPath = pathname.startsWith('/api');
    const isStaticPath = pathname.startsWith('/_next') || pathname.startsWith('/favicon');

    if (!isSupabaseConfigured) {
        if (isPublicPath || isLandingPage || isApiPath || isStaticPath) {
            return NextResponse.next();
        }
        return NextResponse.redirect(new URL('/auth/login?error=setup_required', request.url));
    }

    const { updateSession } = await import('@/lib/supabase/middleware');
    const { user, supabaseResponse } = await updateSession(request);

    if (isPublicPath || isLandingPage || isApiPath || isStaticPath) {
        if (user && isPublicPath) {
            return NextResponse.redirect(new URL('/home', request.url));
        }
        return supabaseResponse;
    }

    // Protected routes
    if (!user) {
        const loginUrl = new URL('/auth/login', request.url);
        loginUrl.searchParams.set('redirectTo', pathname);
        return NextResponse.redirect(loginUrl);
    }

    // Onboarding check
    if (pathname !== '/onboarding') {
        try {
            const profileRes = await fetch(
                `${supabaseUrl}/rest/v1/users?id=eq.${user.id}&select=onboarding_completed`,
                {
                    headers: {
                        'apikey': supabaseKey!,
                        'Authorization': `Bearer ${supabaseKey}`,
                    },
                }
            );
            const users = await profileRes.json();
            if (Array.isArray(users) && users.length > 0 && users[0].onboarding_completed === false) {
                return NextResponse.redirect(new URL('/onboarding', request.url));
            }
            if (Array.isArray(users) && users.length === 0) {
                return NextResponse.redirect(new URL('/onboarding', request.url));
            }
        } catch {
            // Let user through on error
        }
    }

    return supabaseResponse;
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
};
