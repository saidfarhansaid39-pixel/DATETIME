import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale } from './i18n/request';

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: "always"
});

export default function middleware(req: NextRequest) {
  if (req.nextUrl.pathname === "/sitemap.xml") {
    const url = req.nextUrl.clone();
    url.pathname = "/sitemap-index.xml";
    return NextResponse.redirect(url, 308);
  }
  return intlMiddleware(req);
}

export const config = {
  // Match all pathnames except for
  // - api routes
  // - _next (Next.js internals)
  // - _vercel (Vercel internals)
  // - static files (e.g. favicon.ico, sitemap chunks)
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)', '/sitemap.xml']
};
