import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { LogoMark, LogoWordmark } from "./logo";

export function Footer() {
  const t = useTranslations("common");

  const toolLinks = [
    { href: "/time", label: t("nav.time") },
    { href: "/date", label: t("nav.date") },
    { href: "/calendar/2026", label: t("nav.calendar") },
    { href: "/calculators", label: t("nav.calculators") },
    { href: "/converters", label: t("nav.converters") },
    { href: "/holidays", label: t("nav.holidays") },
    { href: "/astronomy", label: t("nav.astronomy") },
    { href: "/weather", label: t("nav.weather") },
  ];

  const resourceLinks = [
    { href: "/time/world-clock", label: t("time.worldClock") },
    { href: "/time/timezone-converter", label: t("time.timezoneConverter") },
    { href: "/date/duration-calculator", label: t("date.durationCalculator") },
    { href: "/date/age-calculator", label: t("date.ageCalculator") },
    { href: "/converters/unit", label: t("converters.unit") },
    { href: "/converters/currency", label: t("converters.currency") },
  ];

  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2" aria-label="datetimefrom.com home">
              <LogoMark className="h-9 w-9" />
              <LogoWordmark className="text-lg" />
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              {t("footer.description")}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-4">{t("footer.tools")}</h3>
            <ul className="space-y-3">
              {toolLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-4">{t("footer.resources")}</h3>
            <ul className="space-y-3">
              {resourceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {t("siteName")}. {t("footer.rights")}</p>
        </div>
      </div>
    </footer>
  );
}
