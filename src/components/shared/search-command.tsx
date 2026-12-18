"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Search, Loader2, History, X } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { useRouter, Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

interface SearchResult {
  id: string;
  entityType: "city" | "country" | "timezone" | "calculator" | "holiday";
  name: string;
  context?: string;
  rank: number;
}

export function SearchCommand() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentQueries, setRecentQueries] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 150);
  const router = useRouter();
  const t = useTranslations("common");

  const getSessionId = useCallback(() => {
    let sid = localStorage.getItem("search_session_id");
    if (!sid) {
      sid = crypto.randomUUID();
      localStorage.setItem("search_session_id", sid);
    }
    return sid;
  }, []);

  useEffect(() => {
    const cb = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setOpen((o) => !o); }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", cb);
    return () => window.removeEventListener("keydown", cb);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      if (!query) {
        const sid = getSessionId();
        fetch(`/api/search/recent?sessionId=${encodeURIComponent(sid)}`)
          .then((r) => r.json())
          .then((data) => setRecentQueries(data.queries || []))
          .catch(() => setRecentQueries([]));
      }
    }
  }, [open, query, getSessionId]);

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      const id = window.setTimeout(() => setResults([]), 0);
      return () => window.clearTimeout(id);
    }

    const controller = new AbortController();
    const { signal } = controller;

    const id = window.setTimeout(() => setLoading(true), 0);
    fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}&limit=8`, { signal })
      .then((r) => r.json())
      .then((data) => { if (!signal.aborted) { setResults(data.results || []); setSelectedIndex(0); } })
      .catch(() => { if (!signal.aborted) setResults([]); })
      .finally(() => { if (!signal.aborted) setLoading(false); });

    return () => {
      window.clearTimeout(id);
      controller.abort();
    };
  }, [debouncedQuery]);

  const getHref = (r: SearchResult): string => {
    switch (r.entityType) {
      case "city": return `/time/city/${r.id}`;
      case "country": return `/countries/${r.id}`;
      case "timezone": return `/timezones/${r.id}`;
      case "holiday": return `/holidays/${r.id}`;
      default: return `/tools`;
    }
  };

  const trackAndNavigate = useCallback((href: string) => {
    const sid = getSessionId();
    fetch("/api/search/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: sid, query: debouncedQuery }),
    }).catch(() => {});
    setOpen(false);
    router.push(href);
  }, [debouncedQuery, getSessionId, router]);

  const navigate = useCallback((idx: number) => {
    const r = results[idx];
    if (r) trackAndNavigate(getHref(r));
  }, [results, trackAndNavigate]);

  const handleRecentClick = (q: string) => {
    setQuery(q);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSelectedIndex((i) => Math.min(i + 1, results.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSelectedIndex((i) => Math.max(i - 1, 0)); }
    if (e.key === "Enter") { e.preventDefault(); navigate(selectedIndex); }
  };

  const highlight = (text: string, q: string) => {
    if (!q) return text;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return <>{text.slice(0, idx)}<strong className="text-primary">{text.slice(idx, idx + q.length)}</strong>{text.slice(idx + q.length)}</>;
  };

  const badge = (type: string) => {
    const colors: Record<string, string> = {
      city: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      country: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      timezone: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
      holiday: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
      calculator: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
    };
    return `px-2 py-0.5 rounded-full text-xs font-medium ${colors[type] || colors.calculator}`;
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-muted transition-colors sm:h-10 sm:w-10"
        aria-label={t("search")}
        title={t("search")}
      >
        <Search className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-3 pt-[8vh] sm:px-4 sm:pt-[15vh]" onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label={t("search")}>
      <div className="flex max-h-[84dvh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border bg-background shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 p-4 border-b border-border">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKey}
            placeholder={t("search")}
            aria-label={t("search")}
            className="flex-1 bg-transparent border-none outline-none text-base placeholder:text-muted-foreground"
          />
          {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          <kbd className="hidden sm:inline-flex px-2 py-0.5 rounded border border-border text-xs text-muted-foreground">ESC</kbd>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t("close")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground sm:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {!debouncedQuery && recentQueries.length > 0 && (
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            <p className="px-3 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("searchRecent")}</p>
            {recentQueries.map((q, i) => (
              <button
                key={i}
                onClick={() => handleRecentClick(q)}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg transition-colors hover:bg-muted/50 text-left"
              >
                <History className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm">{q}</span>
              </button>
            ))}
          </div>
        )}
        {results.length > 0 && (
          <div className="min-h-0 flex-1 overflow-y-auto p-2" role="listbox">
            {results.map((r, i) => {
              const href = getHref(r);
              return (
                <Link
                  key={r.id}
                  href={href}
                  role="option"
                  aria-selected={i === selectedIndex}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${i === selectedIndex ? "bg-muted" : "hover:bg-muted/50"}`}
                  onMouseEnter={() => setSelectedIndex(i)}
                  onClick={(e) => { e.preventDefault(); trackAndNavigate(href); }}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{highlight(r.name, debouncedQuery)}</p>
                    {r.context && <p className="text-xs text-muted-foreground truncate">{highlight(r.context, debouncedQuery)}</p>}
                  </div>
                  <span className={badge(r.entityType)}>{r.entityType}</span>
                </Link>
              );
            })}
          </div>
        )}
        {debouncedQuery.length >= 2 && !loading && results.length === 0 && (
          <p className="p-6 text-center text-sm text-muted-foreground">{t("searchNoResults", { query: debouncedQuery })}</p>
        )}
      </div>
    </div>
  );
}
