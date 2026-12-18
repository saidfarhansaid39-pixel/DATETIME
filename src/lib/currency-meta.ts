export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$", EUR: "€", GBP: "£", JPY: "¥", CNY: "¥", INR: "₹",
  CAD: "C$", AUD: "A$", CHF: "Fr", BRL: "R$", KRW: "₩",
  SGD: "S$", HKD: "HK$", NOK: "kr", SEK: "kr", DKK: "kr",
  NZD: "NZ$", MXN: "MX$", THB: "฿", TRY: "₺", RUB: "₽",
  ZAR: "R", PLN: "zł", CZK: "Kč", HUF: "Ft", ILS: "₪",
  IDR: "Rp", MYR: "RM", PHP: "₱", RON: "lei", ISK: "kr",
  HRK: "kn", AED: "د.إ", SAR: "﷼", QAR: "ر.ق", KWD: "د.ك",
  BHD: "BD", OMR: "ر.ع.", EGP: "E£", MAD: "د.م.", DZD: "دج",
  TND: "د.ت", JOD: "JD", LBP: "ل.ل", IQD: "ع.د", PKR: "₨",
  BDT: "৳", LKR: "Rs", NPR: "Rs", NGN: "₦", KES: "KSh",
  GHS: "GH₵", TZS: "TSh", UGX: "USh", ETB: "Br", XOF: "CFA",
  XAF: "FCFA", XCD: "EC$", XPF: "₣", CLP: "CLP$", COP: "COL$",
  ARS: "AR$", PEN: "S/.", UYU: "$U", VND: "₫", TWD: "NT$",
  UAH: "₴", BGN: "лв", RSD: "дин.", GEL: "₾", AZN: "₼",
  KZT: "₸", AMD: "֏", BYN: "Br", MDL: "L", ALL: "L",
  MKD: "ден", BAM: "KM", AFN: "؋", IRR: "﷼", MNT: "₮",
  LAK: "₭", KHR: "៛", MMK: "K", MOP: "MOP$", BND: "B$",
  FJD: "FJ$", PGK: "K", WST: "WS$", TOP: "T$", SBD: "SI$",
  CRC: "₡", DOP: "RD$", GTQ: "Q", HNL: "L", NIO: "C$",
  PAB: "B/.", BOB: "Bs", PYG: "₲", VES: "Bs.", GYD: "GY$",
  SRD: "Sr$", TTD: "TT$", JMD: "J$", BBD: "Bds$", BSD: "B$",
  BZD: "BZ$", KYD: "CI$", AWG: "ƒ", ANG: "ƒ", CUP: "₱",
  HTG: "G",
};

const currencyNameCache = new Map<string, string>();

export function getCurrencySymbol(code: string): string {
  const upper = code.toUpperCase();
  return CURRENCY_SYMBOLS[upper] || upper;
}

export function getCurrencyName(code: string): string {
  const upper = code.toUpperCase();
  const cached = currencyNameCache.get(upper);
  if (cached) return cached;
  let name = upper;
  try {
    const dn = new Intl.DisplayNames(["en"], { type: "currency" });
    name = dn.of(upper) || upper;
  } catch {
    name = upper;
  }
  currencyNameCache.set(upper, name);
  return name;
}
