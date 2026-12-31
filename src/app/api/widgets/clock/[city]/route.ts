import { NextRequest, NextResponse } from "next/server";
import { getCityBySlug } from "@/lib/cities-server";
import { getTimezoneByName } from "@/lib/data";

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

  const tzInfo = getTimezoneByName(city.timezone);
  const abbr = escapeHtml(tzInfo?.abbreviation || "");
  const cityName = escapeHtml(city.name);
  const countryName = escapeHtml(city.countryName);
  const tz = escapeHtml(city.timezone);

  const now = new Date();
  let initialTime = "--:--:--";
  let initialDate = "--";
  try {
    initialTime = now.toLocaleTimeString("en-US", { timeZone: city.timezone, hour: "2-digit", minute: "2-digit", hour12: false });
    initialDate = now.toLocaleDateString("en-US", { timeZone: city.timezone, weekday: "long", year: "numeric", month: "long", day: "numeric" });
  } catch {
    initialTime = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
    initialDate = now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${cityName} Time</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#0f0f1a}
.card{background:#1a1a2e;border-radius:12px;padding:24px;width:300px;text-align:center;color:#fff;box-shadow:0 8px 32px rgba(0,0,0,.3)}
.city{font-size:16px;font-weight:600;margin-bottom:4px;color:#e0e0e0}
.country{font-size:13px;color:#888;margin-bottom:16px}
.clock{font-family:'Courier New',Courier,monospace;font-size:48px;font-weight:700;letter-spacing:2px;margin-bottom:8px}
.date{font-size:14px;color:#aaa;margin-bottom:8px}
.abbr{font-size:13px;color:#6c63ff;font-weight:600;text-transform:uppercase;letter-spacing:1px}
.footer{margin-top:16px;font-size:11px;color:#555}
.footer a{color:#555;text-decoration:none}
</style>
</head>
<body>
<div class="card">
<div class="city">${cityName}</div>
<div class="country">${countryName}</div>
<div class="clock" id="clock">${escapeHtml(initialTime)}</div>
<div class="date" id="date">${escapeHtml(initialDate)}</div>
<div class="abbr">${abbr}</div>
<div class="footer"><a href="https://timedate.online" target="_blank" rel="noopener">Powered by TimeDate</a></div>
</div>
<script>
(function(){
var tz="${tz}";
function update(){
var d=new Date();
document.getElementById('clock').textContent=d.toLocaleTimeString('en-US',{timeZone:tz,hour12:false});
document.getElementById('date').textContent=d.toLocaleDateString('en-US',{timeZone:tz,weekday:'long',year:'numeric',month:'long',day:'numeric'});
}
setInterval(update,1000);
update();
})();
</script>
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
