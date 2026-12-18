"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { useState, useCallback } from "react";
import { useRouter } from "@/i18n/navigation";
import { cities, countries, languages } from "@/lib/data";

export function SearchBar() {
  const t = useTranslations("common");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ label: string; href: string; type: string }[]>([]);

  const handleSearch = useCallback(
    (value: string) => {
      setQuery(value);
      if (value.length < 2) {
        setResults([]);
        return;
      }
      const q = value.toLowerCase();
      const matched = [
        ...cities
          .filter((c) => c.name.toLowerCase().includes(q))
          .map((c) => ({ label: `${c.name}, ${c.countryName}`, href: `/time/city/${c.slug}`, type: "City" })),
        ...countries
          .filter((c) => c.name.toLowerCase().includes(q))
          .map((c) => ({ label: c.name, href: `/holidays/${c.code.toLowerCase()}`, type: "Country" })),
        ...languages
          .filter((l) => l.name.toLowerCase().includes(q) || l.nativeName.toLowerCase().includes(q))
          .map((l) => ({ label: `${l.name} (${l.nativeName})`, href: `/languages/${l.code}`, type: "Language" })),
      ].slice(0, 8);
      setResults(matched);
    },
    []
  );

  const handleSelect = (href: string) => {
    setQuery("");
    setResults([]);
    router.push(href);
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder={t("search")}
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          className="h-14 pl-12 pr-4 text-base rounded-2xl border-2 border-border bg-card shadow-lg focus-visible:ring-1"
        />
      </div>
      {results.length > 0 && (
        <div className="absolute top-full mt-2 w-full rounded-2xl border border-border bg-card shadow-xl z-50 overflow-hidden">
          {results.map((r, i) => (
            <button
              key={i}
              onClick={() => handleSelect(r.href)}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-accent transition-colors text-left"
            >
              <span className="text-xs font-medium text-muted-foreground uppercase min-w-[60px]">
                {r.type}
              </span>
              <span className="font-medium">{r.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
