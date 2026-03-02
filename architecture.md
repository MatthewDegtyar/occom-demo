# OCCOM Frontend Architecture

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **React**: 19.2.0
- **Styling**: Tailwind CSS v4 (via `@tailwindcss/postcss`), OKLch color system
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Charts**: Chart.js + react-chartjs-2
- **Maps**: Leaflet + react-leaflet
- **Icons**: Lucide React, Tabler Icons React
- **Language**: TypeScript 5

## App Router Structure

```
app/
├── page.tsx                              # Landing page (dual search cards + stats)
├── layout.tsx                            # Root layout (fonts, nav, metadata)
├── globals.css                           # Tailwind imports + CSS custom properties
├── api/health/route.tsx                  # Health check endpoint
└── (pages)/                              # Route group (adds top padding + bg gradient)
    ├── layout.tsx                        # Pages layout wrapper (pt-14, min-h-screen)
    ├── colleges/
    │   ├── page.tsx                      # College list (search, state/city filters, pagination, CSV export)
    │   ├── [id]/page.tsx                 # College detail (info, stats, tabbed schools/departments, breadcrumb)
    │   └── [id]/schools/page.tsx         # Stub (9 lines)
    ├── schools/
    │   ├── page.tsx                      # School list (CSV export)
    │   └── [id]/page.tsx                 # School detail
    ├── departments/
    │   ├── page.tsx                      # Department list (CSV export)
    │   └── [id]/page.tsx                 # Department detail
    ├── courses/
    │   ├── page.tsx                      # Course list (CSV export)
    │   └── [id]/page.tsx                 # Course detail (descriptions, matched professors, sections)
    ├── professors/
    │   ├── page.tsx                      # Professor list (CSV export)
    │   ├── [id]/page.tsx                 # Professor detail (breadcrumb, contact section, matched courses with count)
    │   └── search/
    │       ├── page.tsx                  # Professor search form (uses SearchCard component)
    │       └── [query]/page.tsx          # Professor search results (vector search, map, CSV export)
    ├── market/
    │   ├── page.tsx                      # Market search form (uses SearchCard component)
    │   └── search/[query]/page.tsx       # Market search results (vector search, responsive map, publisher chart, CSV export, expandable descriptions/textbooks)
    ├── course/page.tsx                   # Legacy
    ├── course_sections/page.tsx          # Legacy
    ├── instructor/[id]/page.tsx          # Legacy
    └── textbook/page.tsx                 # Legacy
```

## Navigation

Workflow-first navigation with 4 items:
- **OCCOM** — Home link (landing page with dual search)
- **Market Search** — Vector search for courses/textbooks by topic
- **Professor Search** — Vector search for professors by expertise
- **Browse** — Dropdown menu: Colleges, Schools, Departments, Courses, Professors

## Component Inventory

### Custom Components (`components/`)
- `nav.tsx` — Fixed top navigation bar with Browse dropdown
- `map.tsx` — Responsive Leaflet map with circle markers sized by enrollment
- `search-card.tsx` — Shared search form with Broad/Balanced/Precise sensitivity presets
- `match-score-badge.tsx` — Color-coded match percentage badge
- `reliability-badge.tsx` — A-F grade badge
- `gen-context-menu.tsx` — Spawnable right-click context menu

### shadcn/ui Primitives (`components/ui/`)
badge, button, card, checkbox, command, context-menu, dialog, input, navigation-menu, popover, separator, skeleton, spinner, table, tooltip

## Data Flow

All pages use `"use client"` directive. Pattern:
1. `fetch()` from `API_BASE_URL` (defaults to `/backend-dev`)
2. Store in `useState`
3. Render with loading/error/empty states

Vector search endpoints:
- `POST /vector_search/search` — Market search (courses + textbooks), hybrid BM25 + semantic with RRF fusion
- `POST /vector_search/professors` — Professor search by expertise, semantic only

Both endpoints accept `{ q, k, s }` where `s` is the result count (top-N): Broad=300, Balanced=150, Precise=50.

## UI Patterns

- **Sensitivity presets**: Broad (300 results) / Balanced (150) / Precise (50) — controls result count, not score threshold
- **CSV export**: Client-side Blob generation on all list and search result pages
- **Expandable cells**: Description and textbook columns in market search use inline expand/collapse
- **Breadcrumbs**: College detail and professor detail pages
- **Tabbed content**: College detail uses Schools/Departments tabs with clickable stat cards
- **Result counts**: All list pages show "Showing X results"
- **Skeleton loading**: Standardized loading states across pages

## Styling

- Tailwind CSS v4 with `@theme inline` CSS custom properties
- OKLch color space for perceptual consistency
- Dark mode via `.dark` class (CSS variables swap)
- No separate CSS files — all className-based
- shadcn/ui theme via CSS custom properties in globals.css
- Note: `TableCell` has `whitespace-nowrap` baked in — override with `whitespace-normal break-words` for wrapping content

## Deployment

- `basePath` configurable via `NEXT_PUBLIC_BASE_PATH` env var
- Build: `npm run build`
- Process manager: pm2 (`occom-frontend`)
