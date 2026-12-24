import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale } from './i18n/request';
import '@/lib/data';
import { getAllHolidaySlugs } from '@/lib/holiday-engine';

const VALID_HOLIDAY_SLUGS = new Set(getAllHolidaySlugs());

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
  // Return a real 404 status before streaming starts for invalid holiday slugs.
  // (Streamed notFound() responses keep HTTP 200 but carry noindex meta.)
  const holidayMatch = req.nextUrl.pathname.match(/^\/([^/]+)\/holiday\/([^/]+)\/?$/);
  if (holidayMatch && locales.includes(holidayMatch[1] as (typeof locales)[number]) && !VALID_HOLIDAY_SLUGS.has(holidayMatch[2])) {
    return new NextResponse("Not Found", { status: 404, headers: { "x-robots-tag": "noindex" } });
  }
  // Redirect legacy index aliases before streaming so they emit a real 3xx
  // status instead of a streamed meta-refresh with duplicate metadata.
  const aliasMatch = req.nextUrl.pathname.match(/^\/([^/]+)(\/calendar\/holidays|\/time\/city)\/?$/);
  if (aliasMatch && locales.includes(aliasMatch[1] as (typeof locales)[number])) {
    const target = aliasMatch[2] === "/calendar/holidays" ? "/holidays" : "/time";
    const url = req.nextUrl.clone();
    url.pathname = `/${aliasMatch[1]}${target}`;
    return NextResponse.redirect(url, 307);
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
