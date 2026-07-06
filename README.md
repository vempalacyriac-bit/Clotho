# Clotho Index

Sustainability product passports for artisan fashion brands. 58 brands scored on a 100-point framework across five dimensions: Materials & Sourcing (25), Techniques & Dyes (25), Production (25), Circularity & Care (10), and Social Impact (15).

## Stack

Vite + vanilla JS modules. No framework, no runtime dependencies — fast loads and a small bundle (~30 KB gzipped JS + ~25 KB data).

## Structure

```
clotho-app/
├── index.html              # App shell (nav, page containers, login modal)
├── src/
│   ├── app.js              # State, router, page renderers, init
│   ├── styles/main.css     # Design system + responsive/a11y rules
│   └── data/
│       ├── brands.js       # Base dataset + exports
│       └── brands-new.js   # Brands added July 2026 (18 researched entries)
├── vite.config.js
├── vercel.json
└── package.json
```

## Develop

```bash
npm install
npm run dev        # local dev server
npm run build      # production build → dist/
npm run preview    # serve the production build locally
```

## Deploy to Vercel

Option A — CLI (fastest):
```bash
npm i -g vercel
cd clotho-app
vercel             # first run links the project; accept defaults
vercel --prod      # production deploy
```

Option B — Git integration (recommended for ongoing work):
1. Push `clotho-app/` to a GitHub repo.
2. In vercel.com → Add New Project → import the repo.
3. Vercel auto-detects Vite (`vercel.json` already sets build command and `dist/` output). Every push to `main` deploys automatically.

## Adding a brand

Append an entry to `src/data/brands-new.js`. Required fields: `id`, `name`, `category`, `country`, `founded`, `tagline`, `score`, `status`, the five subscores (`materials`, `techniques_dyes`, `production`, `circularity`, `social` — must sum to `score`), `description`, `certifications`, the five `*_detail` fields, `img`, `products`, `views`, `verified`, `refs`.

## Notes

- Brand data researched from official sites, Not Just A Label, press coverage and certification records (July 2026).
- Login/admin flows are demo-only (password `demo123`) — no backend.
