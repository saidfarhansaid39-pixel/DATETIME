import { NextRequest, NextResponse } from "next/server";
import { getCityBySlug } from "@/lib/cities-server";
import { getWeatherForCity } from "@/lib/api/weatherService";

export const dynamic = "force-dynamic";

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; font-src 'none'";

const rateLimitMap = new Map<string, number>();
const RATE_LIMIT_WINDOW = 60_000;
const MAX_PER_WINDOW = 60;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const prev = rateLimitMap.get(ip);
  if (!prev || now - prev > RATE_LIMIT_WINDOW) {
    rateLimitMap.set(ip, now);
    return true;
  }
  const count = Math.floor((now - prev) / 1000);
  if (count > MAX_PER_WINDOW) return false;
  rateLimitMap.set(ip, now);
  return true;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ city: string }> }) {
  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
  if (!checkRateLimit(ip)) {
    return new NextResponse("Rate limit exceeded", { status: 429 });
  }

  const { city: slug } = await params;
  const city = getCityBySlug(slug);
  if (!city) {
    return new NextResponse("City not found", { status: 404 });
  }

  const cityName = escapeHtml(city.name);
  const humidityLabel = escapeHtml(req.nextUrl.searchParams.get("humidityLabel") || "Humidity");
  const windLabel = escapeHtml(req.nextUrl.searchParams.get("windLabel") || "Wind");
  const unavailableLabel = escapeHtml(req.nextUrl.searchParams.get("unavailableLabel") || "Weather data unavailable");
  const lang = escapeHtml((req.nextUrl.searchParams.get("lang") || "en").slice(0, 8));

  const weather = await getWeatherForCity(slug, `${city.name},${city.countryCode}`);
  if (!weather) {
    const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${cityName} Weather</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#0f0f1a}
.card{background:#1a1a2e;border-radius:12px;padding:24px;width:250px;text-align:center;color:#fff;box-shadow:0 8px 32px rgba(0,0,0,.3)}
.city{font-size:16px;font-weight:600;margin-bottom:12px;color:#e0e0e0}
.unavailable{font-size:14px;color:#888;margin-bottom:12px}
.footer{margin-top:12px;font-size:11px;color:#555}
.footer a{color:#555;text-decoration:none}
</style>
</head>
<body>
<div class="card">
<div class="city">${cityName}</div>
<div class="unavailable">${unavailableLabel}</div>
<div class="footer"><a href="https://datetimefrom.com" target="_blank" rel="noopener">Powered by DateTime</a></div>
</div>
</body>
</html>`;
    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store, max-age=0",
        "Content-Security-Policy": CSP,
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${cityName} Weather</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#0f0f1a}
.card{background:#1a1a2e;border-radius:12px;padding:24px;width:250px;text-align:center;color:#fff;box-shadow:0 8px 32px rgba(0,0,0,.3)}
.city{font-size:16px;font-weight:600;margin-bottom:12px;color:#e0e0e0}
.temp{font-size:42px;font-weight:700;margin-bottom:4px}
.condition{font-size:14px;color:#aaa;margin-bottom:12px}
.icon{width:64px;height:64px;margin-bottom:8px}
.details{display:flex;justify-content:space-around;font-size:12px;color:#888}
.details div{text-align:center}
.details span{display:block;font-weight:600;color:#ccc;margin-top:2px}
.footer{margin-top:12px;font-size:11px;color:#555}
.footer a{color:#555;text-decoration:none}
</style>
</head>
<body>
<div class="card">
<div class="city">${cityName}</div>
<img class="icon" src="${escapeHtml(weather.icon)}" alt="${escapeHtml(weather.condition)}" />
<div class="temp">${weather.tempC}&deg;C</div>
<div class="condition">${escapeHtml(weather.condition)}</div>
<div class="details">
<div>${humidityLabel}<span>${weather.humidity}%</span></div>
<div>${windLabel}<span>${weather.windKph} km/h</span></div>
</div>
<div class="footer"><a href="https://datetimefrom.com" target="_blank" rel="noopener">Powered by DateTime</a></div>
</div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store, max-age=0",
      "Content-Security-Policy": CSP,
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
