import { NextRequest, NextResponse } from "next/server";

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

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
  if (!checkRateLimit(ip)) {
    return new NextResponse("Rate limit exceeded", { status: 429 });
  }

  const target = req.nextUrl.searchParams.get("target");
  const labelRaw = req.nextUrl.searchParams.get("label") || "Countdown";
  const label = escapeHtml(labelRaw);
  const daysLabel = escapeHtml(req.nextUrl.searchParams.get("daysLabel") || "Days");
  const hoursLabel = escapeHtml(req.nextUrl.searchParams.get("hoursLabel") || "Hours");
  const minsLabel = escapeHtml(req.nextUrl.searchParams.get("minsLabel") || "Mins");
  const secsLabel = escapeHtml(req.nextUrl.searchParams.get("secsLabel") || "Secs");
  const arrivedLabel = escapeHtml(req.nextUrl.searchParams.get("arrivedLabel") || "Time has arrived!");
  const lang = escapeHtml((req.nextUrl.searchParams.get("lang") || "en").slice(0, 8));

  if (!target) {
    return new NextResponse("Missing target query param (format: YYYY-MM-DD)", { status: 400 });
  }

  const targetEscaped = escapeHtml(target);
  const labelForTitle = escapeHtml(labelRaw);

  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${labelForTitle}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#0f0f1a}
.card{background:#1a1a2e;border-radius:12px;padding:24px;width:300px;text-align:center;color:#fff;box-shadow:0 8px 32px rgba(0,0,0,.3)}
.label{font-size:14px;font-weight:600;margin-bottom:16px;color:#e0e0e0}
.row{display:flex;justify-content:center;gap:16px}
.col{text-align:center}
.num{font-family:'Courier New',Courier,monospace;font-size:36px;font-weight:700;color:#6c63ff}
.txt{font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px;margin-top:2px}
.expired{font-size:18px;font-weight:600;color:#6c63ff;margin-bottom:8px}
.footer{margin-top:16px;font-size:11px;color:#555}
.footer a{color:#555;text-decoration:none}
</style>
</head>
<body>
<div class="card">
<div class="label">${label}</div>
<div class="row" id="countdown">
<div class="col"><div class="num" id="days">--</div><div class="txt">${daysLabel}</div></div>
<div class="col"><div class="num" id="hours">--</div><div class="txt">${hoursLabel}</div></div>
<div class="col"><div class="num" id="mins">--</div><div class="txt">${minsLabel}</div></div>
<div class="col"><div class="num" id="secs">--</div><div class="txt">${secsLabel}</div></div>
</div>
<div class="footer"><a href="https://datetimefrom.com" target="_blank" rel="noopener">Powered by datetimefrom.com</a></div>
</div>
<script>
(function(){
var target=new Date("${targetEscaped}T23:59:59").getTime();
function pad(n){return n<10?'0'+n:n}
function update(){
var now=Date.now();
var diff=target-now;
if(diff<=0){
document.getElementById('countdown').innerHTML='<div class="expired">${arrivedLabel}</div>';
return;
}
var s=Math.floor(diff/1000);
var d=Math.floor(s/86400);s%=86400;
var h=Math.floor(s/3600);s%=3600;
var m=Math.floor(s/60);s%=60;
document.getElementById('days').textContent=d;
document.getElementById('hours').textContent=pad(h);
document.getElementById('mins').textContent=pad(m);
document.getElementById('secs').textContent=pad(s);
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
      "Content-Security-Policy": CSP,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
