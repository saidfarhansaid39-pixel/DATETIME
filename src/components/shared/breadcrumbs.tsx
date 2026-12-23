"use client";

import { Link } from "@/i18n/navigation";
import { ChevronRight, Home } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  homeLabel?: string;
  ariaLabel?: string;
}

export function Breadcrumbs({ items, className, homeLabel, ariaLabel }: BreadcrumbsProps) {
  const t = useTranslations("common");
  const resolvedHome = homeLabel ?? t("home");
  const resolvedAria = ariaLabel ?? t("breadcrumb");
  return (
    <nav aria-label={resolvedAria} className={cn("flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-muted-foreground", className)}>
      <Link
        href="/"
        className="flex shrink-0 items-center gap-1 hover:text-foreground transition-colors"
      >
        <Home className="h-4 w-4" />
        <span className="sr-only">{resolvedHome}</span>
      </Link>
      {items.map((item, i) => (
        <div key={i} className="flex min-w-0 items-center gap-1">
          <ChevronRight className="h-4 w-4 shrink-0" />
          {item.href ? (
            <Link
              href={item.href}
              className="max-w-[70vw] truncate hover:text-foreground transition-colors sm:max-w-none"
            >
              {item.label}
            </Link>
          ) : (
            <span className="max-w-[70vw] truncate font-medium text-foreground sm:max-w-none">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
}
