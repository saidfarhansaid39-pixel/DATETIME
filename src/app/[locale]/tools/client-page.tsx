"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Search, Star, LayoutGrid } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ToolCard } from "@/components/shared/tool-card";
import type { ToolCardData } from "@/lib/types";
import { cn } from "@/lib/utils";

const FAV_KEY = "uh_favorite_tools";
const ALL = "__all";
const FAV = "__fav";

export function ToolsHub({ tools }: { tools: ToolCardData[] }) {
  const t = useTranslations("tools");
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<string>(ALL);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(FAV_KEY);
        if (raw) setFavorites(JSON.parse(raw));
      } catch {}
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const toggleFavorite = (href: string) => {
    setFavorites((prev) => {
      const next = prev.includes(href) ? prev.filter((h) => h !== href) : [...prev, href];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tool of tools) {
      counts.set(tool.category, (counts.get(tool.category) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [tools]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((tool) => {
      if (activeCat === FAV) {
        if (!favorites.includes(tool.href)) return false;
      } else if (activeCat !== ALL && tool.category !== activeCat) {
        return false;
      }
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
      );
    });
  }, [tools, query, activeCat, favorites]);

  const tabs = [
    { key: ALL, label: t("allTools"), count: tools.length, icon: LayoutGrid },
    ...categories.map((c) => ({ key: c.name, label: c.name, count: c.count, icon: null })),
    ...(mounted && favorites.length > 0
      ? [{ key: FAV, label: t("favorites"), count: favorites.length, icon: Star }]
      : []),
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="ps-9"
            aria-label={t("searchPlaceholder")}
          />
        </div>
        <p className="text-sm text-muted-foreground self-center sm:ms-auto">
          {filtered.length} / {tools.length}
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 -mx-1 px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeCat === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveCat(tab.key)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                active
                  ? "bg-primary text-primary-foreground border-primary font-medium"
                  : "border-border text-muted-foreground hover:text-foreground hover:bg-accent/50"
              )}
            >
              {Icon && <Icon className={cn("h-3.5 w-3.5", tab.key === FAV && "fill-current")} />}
              {tab.label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs tabular-nums",
                  active ? "bg-primary-foreground/20" : "bg-muted"
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">{t("noResults")}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              isFavorite={mounted && favorites.includes(tool.href)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
