"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import {
  Clock,
  Calendar,
  Calculator,
  ArrowLeftRight,
  Globe,
  Sun,
  Languages,
  Keyboard,
  Menu,
  X,
  ChevronDown,
  Wrench,
  Timer,
  Code2,
  CloudSun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePathname } from "@/i18n/navigation";
import { useEffect, useRef, useState } from "react";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";
import { SearchCommand } from "./search-command";
import { LogoMark, LogoWordmark } from "./logo";

const primaryItems = [
  { href: "/time", label: "nav.time", icon: Clock },
  { href: "/calendar/2026", label: "nav.calendar", icon: Calendar },
  { href: "/weather", label: "nav.weather", icon: CloudSun },
  { href: "/calculators", label: "nav.calculators", icon: Calculator },
  { href: "/holidays", label: "nav.holidays", icon: Globe },
  { href: "/converters", label: "nav.converters", icon: ArrowLeftRight },
];

const moreItems = [
  { href: "/astronomy", label: "nav.astronomy", icon: Sun },
  { href: "/date", label: "nav.date", icon: Calendar },
  { href: "/timers", label: "nav.timers", icon: Timer },
  { href: "/cities", label: "nav.cities", icon: Globe },
  { href: "/widgets", label: "nav.widgets", icon: Code2 },
  { href: "/languages", label: "nav.languages", icon: Languages },
  { href: "/keyboards", label: "nav.keyboards", icon: Keyboard },
  { href: "/tools", label: "nav.tools", icon: Wrench },
];

export function Navbar() {
  const t = useTranslations("common");
  const pathname = usePathname();
  const [mobileOpenFor, setMobileOpenFor] = useState<string | null>(null);
  const [moreOpenFor, setMoreOpenFor] = useState<string | null>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const mobileOpen = mobileOpenFor === pathname;
  const moreOpen = moreOpenFor === pathname;

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpenFor(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpenFor(null);
        setMobileOpenFor(null);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const moreActive = moreItems.some((item) => pathname.startsWith(item.href));

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-2">
          <div className="flex items-center gap-3 xl:gap-6 min-w-0">
            <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="TimeDate home">
              <LogoMark className="h-9 w-9" />
              <LogoWordmark className="text-lg hidden sm:inline" />
            </Link>

            <nav className="hidden lg:flex items-center gap-0.5">
              {primaryItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href.split("/year")[0]);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={t(item.label)}
                    aria-label={t(item.label)}
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-2 text-sm rounded-lg transition-colors whitespace-nowrap",
                      isActive
                        ? "bg-accent text-accent-foreground font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="hidden xl:inline">{t(item.label)}</span>
                  </Link>
                );
              })}

              <div ref={moreRef} className="relative">
                <button
                  type="button"
                  title={t("nav.more")}
                  aria-label={t("nav.more")}
                  aria-expanded={moreOpen}
                  onClick={() => setMoreOpenFor((v) => (v === pathname ? null : pathname))}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-2 text-sm rounded-lg transition-colors whitespace-nowrap",
                    moreActive || moreOpen
                      ? "bg-accent text-accent-foreground font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  )}
                >
                  <Menu className="h-4 w-4 shrink-0" />
                  <span className="hidden xl:inline">{t("nav.more")}</span>
                  <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 transition-transform", moreOpen && "rotate-180")} />
                </button>

                {moreOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-border bg-background shadow-lg p-1.5 animate-in">
                    {moreItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname.startsWith(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMoreOpenFor(null)}
                          className={cn(
                            "flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors",
                            isActive
                              ? "bg-accent text-accent-foreground font-medium"
                              : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          {t(item.label)}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <SearchCommand />
            <LocaleSwitcher />
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpenFor(mobileOpen ? null : pathname)}
              aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-nav" className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-border bg-background animate-in lg:hidden">
          <nav className="px-4 py-4 space-y-1">
            {[...primaryItems, ...moreItems].map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpenFor(null)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-3 text-sm rounded-xl transition-colors",
                    isActive
                      ? "bg-accent text-accent-foreground font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {t(item.label)}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
