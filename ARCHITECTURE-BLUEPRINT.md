# Matrix Mesh Network — Architecture Blueprint

## Audit Verdict (from crawl)
- **Composite Density: 0.36 / 1.00 — WEAK**
- Geographic→Functional: 1.00 ✅ | Functional→Geographic: 0.04 ❌
- Geographic↔Geographic: 0.00 ❌ | Canonical tags: 0.00 ❌
- 25 tool pages miss geographic back-links | 68 country pages miss cross-geo links

---

## 1. Prisma Schema Update

Add `Tool` entity and junction tables. The existing `Country`, `City`, `Language` models are already in Prisma and only need the reverse relations added.

```prisma
// ── NEW MODEL: Tool ──────────────────────────────────────
model Tool {
  id           String        @id @default(cuid())
  slug         String        @unique          // "world-clock", "currency-converter", etc.
  name         String                          // Display name
  category     String                          // "time", "date", "converters", "calculators", "astronomy", "weather", "languages", "keyboards"
  description  String?
  icon         String?                         // icon identifier
  path         String                          // relative path without locale: "/time/world-clock"
  sortOrder    Int           @default(0)

  cityTools    CityTool[]
  countryTools CountryTool[]
  langTools    LanguageTool[]

  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt
}

// ── NEW MODEL: CityTool (junction) ───────────────────────
model CityTool {
  cityId String
  toolId String
  rank   Int      @default(0)   // priority within city context

  city   City @relation(fields: [cityId], references: [id], onDelete: Cascade)
  tool   Tool @relation(fields: [toolId], references: [id], onDelete: Cascade)

  @@id([cityId, toolId])
  @@index([toolId])
}

// ── NEW MODEL: CountryTool (junction) ────────────────────
model CountryTool {
  countryCode String
  toolId      String
  rank        Int      @default(0)

  country Country @relation(fields: [countryCode], references: [code], onDelete: Cascade)
  tool    Tool    @relation(fields: [toolId], references: [id], onDelete: Cascade)

  @@id([countryCode, toolId])
  @@index([toolId])
}

// ── NEW MODEL: LanguageTool (junction) ───────────────────
model LanguageTool {
  langCode String
  toolId   String
  rank     Int      @default(0)

  language Language @relation(fields: [langCode], references: [code], onDelete: Cascade)
  tool     Tool     @relation(fields: [toolId], references: [id], onDelete: Cascade)

  @@id([langCode, toolId])
  @@index([toolId])
}
```

### Existing models — add reverse relations only

Add to `City`:
```prisma
  tools CityTool[]
```

Add to `Country`:
```prisma
  tools CountryTool[]
```

Add to `Language`:
```prisma
  tools LanguageTool[]
```

### Seed data strategy

Define the 12 primary tools in `prisma/seed.ts`:

| slug | category | path |
|---|---|---|
| world-clock | time | /time/world-clock |
| timezone-converter | time | /time/timezone-converter |
| meeting-planner | time | /time/meeting-planner |
| duration-calculator | date | /date/duration-calculator |
| age-calculator | date | /date/age-calculator |
| business-days | date | /date/business-days |
| unit-converter | converters | /converters/unit |
| currency-converter | converters | /converters/currency |
| temperature-converter | converters | /converters/temperature |
| finance-calculator | calculators | /calculators/finance |
| health-calculator | calculators | /calculators/health |
| math-calculator | calculators | /calculators/math |
| education-calculator | calculators | /calculators/education |
| moon-phase | astronomy | /astronomy/moon-phase |
| weather | weather | /weather |
| keyboards | keyboards | /keyboards |
| languages | languages | /languages |

For each country, link 6–12 tools (the ones that have geographic data). For each major city, link 4–8 tools. Keep it seeded, not user-generated.

---

## 2. Directory Tree (Next.js App Router)

No new route segments are required for the mesh linking — the component renders `<a>` tags within *existing* pages. However, to support future deep-linked routes, here is the target directory layout:

```
src/app/[locale]/
├── layout.tsx                              ← Add <link rel="canonical"> here
├── page.tsx                                ← Home
│
├── time/
│   ├── page.tsx
│   ├── world-clock/page.tsx
│   ├── timezone-converter/page.tsx
│   ├── meeting-planner/page.tsx
│   └── city/
│       ├── page.tsx                        ← redirect → /time
│       └── [slug]/page.tsx                 ← City time page; render <MatrixNavigation />
│
├── date/
│   ├── page.tsx
│   ├── duration-calculator/page.tsx
│   ├── age-calculator/page.tsx
│   └── business-days/page.tsx
│
├── converters/
│   ├── page.tsx
│   ├── unit/page.tsx
│   ├── currency/page.tsx
│   └── temperature/page.tsx
│
├── calculators/
│   ├── page.tsx
│   ├── finance/page.tsx
│   ├── health/page.tsx
│   ├── math/page.tsx
│   └── education/page.tsx
│
├── astronomy/
│   ├── page.tsx
│   ├── moon-phase/page.tsx
│   ├── eclipse/page.tsx
│   └── sunrise-sunset/page.tsx
│
├── weather/
│   └── [city]/page.tsx                     ← Render <MatrixNavigation city={slug} />
│
├── holidays/
│   ├── page.tsx
│   └── [country]/
│       ├── page.tsx                        ← Render <MatrixNavigation country={code} />
│       └── [year]/page.tsx
│
├── cities/
│   └── [slug]/page.tsx                     ← Render <MatrixNavigation city={slug} />
│
├── countries/
│   └── [slug]/page.tsx
│
├── languages/
│   ├── page.tsx
│   └── [language]/page.tsx
│
├── keyboards/
│   └── [language]/page.tsx
│
├── calendar/
│   ├── page.tsx
│   └── [year]/page.tsx
│
├── tools/page.tsx
│
├── regions/
│   └── [code]/page.tsx
│
├── timezones/
│   └── [slug]/page.tsx
│
├── privacy/page.tsx
├── terms/page.tsx
└── contact/page.tsx
```

**Key change: no new routes needed.** The mesh is a cross-linking component, not a route restructure. The `MatrixNavigation` component is inserted into existing pages.

For a future deeper mesh (Phase 2), consider adding:
- `src/app/[locale]/[country]/[city]/` — redirects or meta-pages that aggregate tools for that city

---

## 3. Server Component: `MatrixNavigation.tsx`

```
src/
├── components/
│   └── mesh/
│       ├── MatrixNavigation.tsx       ← Main orchestrator (server component)
│       ├── ToolLinks.tsx              ← Renders tool <a> tags for context
│       ├── GeoLinks.tsx               ← Renders city/country <a> tags for tool context
│       ├── MatrixContext.ts           ← Helper to build prisma queries
│       └── matrix-budget.ts          ← Link budget calculator
```

### `MatrixNavigation.tsx` — pseudocode

```tsx
// Server Component — never "use client"
// Props vary based on the page context:
//   city?: string      — city slug (on city pages, weather pages)
//   country?: string   — country code (on holiday country pages)
//   lang?: string      — language code (on keyboard/language pages)
//   tool?: string      — tool slug (on tool pages)
//   currentPath: string — to avoid self-links

import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';
import ToolLinks from './ToolLinks';
import GeoLinks from './GeoLinks';
import { computeLinkBudget } from './matrix-budget';

interface Props {
  locale: string;
  city?: string;
  country?: string;
  lang?: string;
  tool?: string;
  currentPath: string;
}

export default async function MatrixNavigation({
  locale, city, country, lang, tool, currentPath
}: Props) {
  const t = await getTranslations({ locale, namespace: 'matrix' });

  // ── Fetch related tools for this geographic context ──
  let relatedTools: Array<{ slug: string; name: string; path: string }> = [];
  if (city) {
    const cityRec = await prisma.city.findUnique({
      where: { slug: city },
      include: { tools: { include: { tool: true }, orderBy: { rank: 'asc' } } }
    });
    relatedTools = cityRec?.tools.map(ct => ({
      slug: ct.tool.slug,
      name: ct.tool.name,
      path: ct.tool.path
    })) ?? [];
  } else if (country) {
    const countryRec = await prisma.country.findUnique({
      where: { code: country },
      include: { tools: { include: { tool: true }, orderBy: { rank: 'asc' } } }
    });
    relatedTools = countryRec?.tools.map(ct => ({
      slug: ct.tool.slug,
      name: ct.tool.name,
      path: ct.tool.path
    })) ?? [];
  }

  // ── Fetch geographic pages for this tool context ──
  let relatedGeo: Array<{ slug: string; name: string; href: string }> = [];
  if (tool) {
    const toolRec = await prisma.tool.findUnique({
      where: { slug: tool },
      include: {
        cityTools: { include: { city: true }, orderBy: { rank: 'asc' }, take: 10 },
        countryTools: { include: { country: true }, orderBy: { rank: 'asc' }, take: 10 }
      }
    });
    const cities = (toolRec?.cityTools ?? []).map(ct => ({
      slug: ct.city.slug,
      name: ct.city.name,
      href: `/${locale}/time/city/${ct.city.slug}`
    }));
    const ctrs = (toolRec?.countryTools ?? []).map(ct => ({
      slug: ct.country.code,
      name: ct.country.name,
      href: `/${locale}/holidays/${ct.country.code.toLowerCase()}`
    }));
    relatedGeo = [...cities, ...ctrs];
  }

  // ── Compute link budget ──
  const budget = computeLinkBudget(relatedTools.length, relatedGeo.length);
  if (budget.remaining < 0) {
    // Trim to fit within 150-link page limit
    relatedTools = relatedTools.slice(0, budget.maxTools);
    relatedGeo = relatedGeo.slice(0, budget.maxGeo);
  }

  // ── Render only if there are links to show ──
  if (relatedTools.length === 0 && relatedGeo.length === 0) return null;

  return (
    <nav className="matrix-mesh" aria-label={t('label')}>
      {relatedTools.length > 0 && (
        <ToolLinks
          links={relatedTools}
          currentPath={currentPath}
          locale={locale}
          title={t('toolsInRegion')}
        />
      )}
      {relatedGeo.length > 0 && (
        <GeoLinks
          links={relatedGeo}
          currentPath={currentPath}
          locale={locale}
          title={t('regionsUsingTool')}
        />
      )}
    </nav>
  );
}
```

### `matrix-budget.ts`

```ts
// Each page has a ~150-link budget. The global nav uses ~12, footer ~19.
// That leaves ~119 for contextual mesh links.
const NAV_LINKS = 12;
const FOOTER_LINKS = 19;
const CONTEXTUAL_BUDGET = 119;

export function computeLinkCounts(
  toolCount: number,
  geoCount: number,
  extraLinks: number = 0
): { maxTools: number; maxGeo: number; remaining: number; total: number } {
  const total = toolCount + geoCount + extraLinks;
  const remaining = CONTEXTUAL_BUDGET - total;
  const maxTools = Math.min(toolCount, Math.floor(CONTEXTUAL_BUDGET * 0.6));
  const maxGeo = Math.min(geoCount, CONTEXTUAL_BUDGET - maxTools);
  return { maxTools, maxGeo, remaining, total };
}
```

### `ToolLinks.tsx`

```tsx
interface Props {
  links: Array<{ slug: string; name: string; path: string }>;
  currentPath: string;
  locale: string;
  title: string;
}

export default function ToolLinks({ links, currentPath, locale, title }: Props) {
  return (
    <section className="mesh-section">
      <h3 className="mesh-heading">{title}</h3>
      <ul className="mesh-list">
        {links.map(l => {
          const href = `/${locale}${l.path}`;
          if (href === currentPath) return null; // no self-link
          return (
            <li key={l.slug}>
              <a href={href} className="mesh-link">{l.name}</a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
```

### `GeoLinks.tsx`

```tsx
interface Props {
  links: Array<{ slug: string; name: string; href: string }>;
  currentPath: string;
  locale: string;
  title: string;
}

export default function GeoLinks({ links, currentPath, locale, title }: Props) {
  return (
    <section className="mesh-section">
      <h3 className="mesh-heading">{title}</h3>
      <ul className="mesh-list">
        {links.map(l => {
          if (l.href === currentPath) return null;
          return (
            <li key={l.slug}>
              <a href={l.href} className="mesh-link">{l.name}</a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
```

---

## 4. Integration Plan (by page type)

| Page type | Where to render `<MatrixNavigation>` | Props |
|---|---|---|
| `/time/city/[slug]` | Sidebar or below main content | `city={slug}` |
| `/cities/[slug]` | Sidebar | `city={slug}` |
| `/holidays/[country]` | Below holiday table | `country={code}` |
| `/weather/[city]` | Below weather forecast | `city={slug}` |
| All tool pages | Below tool UI | `tool={slug}`, `city={...}`, `country={...}` |

Each page already has a server component. The `<MatrixNavigation>` is a pure server component that renders `<a>` tags — no `"use client"`, no JS hydration needed. Search engines see the links in raw HTML immediately.

---

## 5. Canonical Tag Fix (Priority 0)

Add to `src/app/[locale]/layout.tsx`:

```tsx
// In the generateMetadata or <head>:
const canonicalUrl = `https://timeanddate.com/${locale}${pathname.replace(`/${locale}`, '')}`;
// ...
return {
  alternates: {
    canonical: canonicalUrl,
    languages: { ... }
  }
};
```

Or in the root layout directly:
```tsx
<link rel="canonical" href={`https://timeanddate.com${pathname}`} />
```

---

## 6. Expected Impact After Implementation

| Metric | Before | After (target) |
|---|---|---|
| Geographic→Functional | 1.00 | 1.00 (already max) |
| Functional→Geographic | 0.04 | **0.80+** (every tool links to cities) |
| Geographic↔Geographic | 0.00 | **0.50+** (countries link to cities, cities link to weather) |
| Canonical tag coverage | 0.00 | **1.00** |
| Link count hygiene | 0.97 | 0.97 (unaffected) |
| **Composite Density** | **0.36** | **0.82+** (STRONG) |
