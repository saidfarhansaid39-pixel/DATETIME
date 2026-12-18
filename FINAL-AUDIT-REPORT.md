# Internal Linking Structure - Final Audit Report

## 1. Crawl Summary
- Pages crawled: 109
- Total internal edges: 4514
- Avg links per page: 41.4
- Max crawl depth: 2 (from /en)

## 2. Pages Exceeding 150 Links (PageRank dilution risk)
| Page | Link Count |
|---|---|
| http://localhost:3000/en/weather | 196 |
| http://localhost:3000/en/holidays | 227 |
| http://localhost:3000/en/time/world-clock | 197 |

## 3. Orphan Pages (in-degree = 0)
No orphan pages found - all crawled pages have inbound links via nav/footer.

## 4. Matrix Mesh Sub-Scores

- Geographic to Functional: 1.00 (68/68 countries link to tools)
- Functional to Geographic: 0.04 (1/26 tools link to cities)
- Geographic to Geographic: 0.00 (0/68 countries link to other geo pages)
- Canonical tag coverage: 0.00 (0/109 pages have canonical)
- Link count hygiene: 0.97 (3/109 pages exceed 150 links)

## 5. Composite Matrix Density Score

| Sub-metric | Score | Weight | Weighted |
|---|---|---|---|
| Geo to Func | 1.00 | 0.25 | 0.250 |
| Func to Geo | 0.04 | 0.30 | 0.012 |
| Geo to Geo | 0.00 | 0.15 | 0.000 |
| Canonical | 0.00 | 0.20 | 0.000 |
| Hygiene | 0.97 | 0.10 | 0.097 |
| Composite | 0.36 | 1.00 | |
| Verdict | WEAK | | |

## 6. Missing Link Exceptions

### 6a. Tool pages missing geographic back-links
- http://localhost:3000/en/time/timezone-converter
- http://localhost:3000/en/date/duration-calculator
- http://localhost:3000/en/converters/unit
- http://localhost:3000/en/languages/ur
- http://localhost:3000/en/calculators/health
- http://localhost:3000/en/languages/hi
- http://localhost:3000/en/languages/zh
- http://localhost:3000/en/languages/ru
- http://localhost:3000/en/languages/fr
- http://localhost:3000/en/date/age-calculator
- http://localhost:3000/en/converters/temperature
- http://localhost:3000/en/time/meeting-planner
- http://localhost:3000/en/date/business-days
- http://localhost:3000/en/calculators/math
- http://localhost:3000/en/languages/es
- http://localhost:3000/en/calculators/education
- http://localhost:3000/en/languages/ar
- http://localhost:3000/en/languages/de
- http://localhost:3000/en/converters/currency
- http://localhost:3000/en/languages/bn
- http://localhost:3000/en/languages/pt
- http://localhost:3000/en/languages/ja
- http://localhost:3000/en/calculators/finance
- http://localhost:3000/en/languages/en
- http://localhost:3000/en/astronomy/moon-phase

### 6b. Geographic pages missing cross-geo links (country to city, country to weather)
- http://localhost:3000/en/holidays/ag
- http://localhost:3000/en/holidays/ge
- http://localhost:3000/en/holidays/do
- http://localhost:3000/en/holidays/gq
- http://localhost:3000/en/holidays/gh
- http://localhost:3000/en/holidays/ar
- http://localhost:3000/en/holidays/fr
- http://localhost:3000/en/holidays/gt
- http://localhost:3000/en/holidays/bd
- http://localhost:3000/en/holidays/sz
- http://localhost:3000/en/holidays/bg
- http://localhost:3000/en/holidays/dk
- http://localhost:3000/en/holidays/bi
- http://localhost:3000/en/holidays/sv
- http://localhost:3000/en/holidays/de
- http://localhost:3000/en/holidays/cd
- http://localhost:3000/en/holidays/br
- http://localhost:3000/en/holidays/cn
- http://localhost:3000/en/holidays/td
- http://localhost:3000/en/holidays/at
- http://localhost:3000/en/holidays/gd
- http://localhost:3000/en/holidays/bt
- http://localhost:3000/en/holidays/bf
- http://localhost:3000/en/holidays/bn
- http://localhost:3000/en/holidays/km
- http://localhost:3000/en/holidays/hr
- http://localhost:3000/en/holidays/cz
- http://localhost:3000/en/holidays/ao
- http://localhost:3000/en/holidays/er
- http://localhost:3000/en/holidays/bz
- http://localhost:3000/en/holidays/kh
- http://localhost:3000/en/holidays/cl
- http://localhost:3000/en/holidays/cf
- http://localhost:3000/en/holidays/cv
- http://localhost:3000/en/holidays/ga
- http://localhost:3000/en/holidays/cg
- http://localhost:3000/en/holidays/al
- http://localhost:3000/en/holidays/bs
- http://localhost:3000/en/holidays/am
- http://localhost:3000/en/holidays/ec
- http://localhost:3000/en/holidays/ba
- http://localhost:3000/en/holidays/dm
- http://localhost:3000/en/holidays/cy
- http://localhost:3000/en/holidays/cr
- http://localhost:3000/en/holidays/co
- http://localhost:3000/en/holidays/ad
- http://localhost:3000/en/holidays/cu
- http://localhost:3000/en/holidays/gr
- http://localhost:3000/en/holidays/by
- http://localhost:3000/en/holidays/bh
- http://localhost:3000/en/holidays/dz
- http://localhost:3000/en/holidays/cm
- http://localhost:3000/en/holidays/fj
- http://localhost:3000/en/holidays/az
- http://localhost:3000/en/holidays/bb
- http://localhost:3000/en/holidays/bw
- http://localhost:3000/en/holidays/bj
- http://localhost:3000/en/holidays/fi
- http://localhost:3000/en/holidays/au
- http://localhost:3000/en/holidays/bo
- http://localhost:3000/en/holidays/dj
- http://localhost:3000/en/holidays/be
- http://localhost:3000/en/holidays/gm
- http://localhost:3000/en/holidays/ee
- http://localhost:3000/en/holidays/eg
- http://localhost:3000/en/holidays/ca
- http://localhost:3000/en/holidays/et
- http://localhost:3000/en/holidays/af

## 7. Crawl Map (109 URLs)
- http://localhost:3000/en
- http://localhost:3000/en/astronomy
- http://localhost:3000/en/astronomy/moon-phase
- http://localhost:3000/en/calculators
- http://localhost:3000/en/calculators/education
- http://localhost:3000/en/calculators/finance
- http://localhost:3000/en/calculators/health
- http://localhost:3000/en/calculators/math
- http://localhost:3000/en/calendar
- http://localhost:3000/en/calendar/2025
- http://localhost:3000/en/calendar/2026
- http://localhost:3000/en/calendar/2027
- http://localhost:3000/en/converters
- http://localhost:3000/en/converters/currency
- http://localhost:3000/en/converters/temperature
- http://localhost:3000/en/converters/unit
- http://localhost:3000/en/date
- http://localhost:3000/en/date/age-calculator
- http://localhost:3000/en/date/business-days
- http://localhost:3000/en/date/duration-calculator
- http://localhost:3000/en/holidays
- http://localhost:3000/en/holidays/ad
- http://localhost:3000/en/holidays/af
- http://localhost:3000/en/holidays/ag
- http://localhost:3000/en/holidays/al
- http://localhost:3000/en/holidays/am
- http://localhost:3000/en/holidays/ao
- http://localhost:3000/en/holidays/ar
- http://localhost:3000/en/holidays/at
- http://localhost:3000/en/holidays/au
- http://localhost:3000/en/holidays/az
- http://localhost:3000/en/holidays/ba
- http://localhost:3000/en/holidays/bb
- http://localhost:3000/en/holidays/bd
- http://localhost:3000/en/holidays/be
- http://localhost:3000/en/holidays/bf
- http://localhost:3000/en/holidays/bg
- http://localhost:3000/en/holidays/bh
- http://localhost:3000/en/holidays/bi
- http://localhost:3000/en/holidays/bj
- http://localhost:3000/en/holidays/bn
- http://localhost:3000/en/holidays/bo
- http://localhost:3000/en/holidays/br
- http://localhost:3000/en/holidays/bs
- http://localhost:3000/en/holidays/bt
- http://localhost:3000/en/holidays/bw
- http://localhost:3000/en/holidays/by
- http://localhost:3000/en/holidays/bz
- http://localhost:3000/en/holidays/ca
- http://localhost:3000/en/holidays/cd
- http://localhost:3000/en/holidays/cf
- http://localhost:3000/en/holidays/cg
- http://localhost:3000/en/holidays/cl
- http://localhost:3000/en/holidays/cm
- http://localhost:3000/en/holidays/cn
- http://localhost:3000/en/holidays/co
- http://localhost:3000/en/holidays/cr
- http://localhost:3000/en/holidays/cu
- http://localhost:3000/en/holidays/cv
- http://localhost:3000/en/holidays/cy
- http://localhost:3000/en/holidays/cz
- http://localhost:3000/en/holidays/de
- http://localhost:3000/en/holidays/dj
- http://localhost:3000/en/holidays/dk
- http://localhost:3000/en/holidays/dm
- http://localhost:3000/en/holidays/do
- http://localhost:3000/en/holidays/dz
- http://localhost:3000/en/holidays/ec
- http://localhost:3000/en/holidays/ee
- http://localhost:3000/en/holidays/eg
- http://localhost:3000/en/holidays/er
- http://localhost:3000/en/holidays/et
- http://localhost:3000/en/holidays/fi
- http://localhost:3000/en/holidays/fj
- http://localhost:3000/en/holidays/fr
- http://localhost:3000/en/holidays/ga
- http://localhost:3000/en/holidays/gd
- http://localhost:3000/en/holidays/ge
- http://localhost:3000/en/holidays/gh
- http://localhost:3000/en/holidays/gm
- http://localhost:3000/en/holidays/gq
- http://localhost:3000/en/holidays/gr
- http://localhost:3000/en/holidays/gt
- http://localhost:3000/en/holidays/hr
- http://localhost:3000/en/holidays/kh
- http://localhost:3000/en/holidays/km
- http://localhost:3000/en/holidays/sv
- http://localhost:3000/en/holidays/sz
- http://localhost:3000/en/holidays/td
- http://localhost:3000/en/keyboards
- http://localhost:3000/en/languages
- http://localhost:3000/en/languages/ar
- http://localhost:3000/en/languages/bn
- http://localhost:3000/en/languages/de
- http://localhost:3000/en/languages/en
- http://localhost:3000/en/languages/es
- http://localhost:3000/en/languages/fr
- http://localhost:3000/en/languages/hi
- http://localhost:3000/en/languages/ja
- http://localhost:3000/en/languages/pt
- http://localhost:3000/en/languages/ru
- http://localhost:3000/en/languages/ur
- http://localhost:3000/en/languages/zh
- http://localhost:3000/en/time
- http://localhost:3000/en/time/meeting-planner
- http://localhost:3000/en/time/timezone-converter
- http://localhost:3000/en/time/world-clock
- http://localhost:3000/en/tools
- http://localhost:3000/en/weather
