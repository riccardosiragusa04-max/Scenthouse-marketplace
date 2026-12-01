# Scent House

The site of **Scent House**, the Italian community for niche perfume enthusiasts: magazine, forum, perfume database, events and a C2C marketplace where members buy and sell used or sealed bottles. Scent House guarantees authenticity (specialist verification when the risk is high) and secure payment (escrow). The interface is in Italian; the design follows the brand logo (night blue and silver).

## What's live

| Route | Screen |
| --- | --- |
| `/` | Home: animated raw-materials hero, sections, recent listings, community requests, news, forum, events, newsletter |
| `/marketplace` | Marketplace entry, open to anyone |
| `/cerca` | Search with filters (brand, size, fill level, verification, seller level, price, family, note) |
| `/annunci/:id` | Listing page with the four mandatory photos, condition sheet, seller profile and checkout summary |
| `/vendi` | Sell flow (chapter 5.1); `?stato=revisione` shows the review status screen |
| `/ordini`, `/ordini/:id` | Orders in every state of chapter 5 (verification, to ship, delivered, fake, not conforming, dispute, completed) |
| `/area-personale` | Becoming a seller, level and limits, my listings, wishlist, wardrobe |
| `/richieste` | Community requests for rare or discontinued bottles |
| `/news`, `/forum`, `/profumi`, `/membri/:id`, `/eventi` | Magazine, forum with members' chat, A–Z perfume database, public profiles, events |
| `/schermate` | Index of every screen described in chapter 5, for the thesis screenshots |

Business rules follow the project document (chapters 4.4, 5 and 7): seller commission 8%, buyer protection 5% + 0,70 € service fee, verification 20 € triggered by risk (value, brand, seller level), 48-hour window after delivery, decants excluded.

Data is sample data in `src/lib/fixtures.ts`. Catalogue prices are indicative list prices to be checked.

## Tech

- TanStack Start (React 19, TanStack Router) on Netlify
- Tailwind CSS 4 + shadcn/ui (Radix) components
- Netlify Image CDN for photography and logo
- Planned: Netlify Database (Postgres + Drizzle), Netlify Identity, Netlify Blobs, Stripe Connect, scheduled functions

## Run locally

```bash
pnpm install
pnpm dev        # Vite on :3000
```

On a Mac where the Desktop is synced with iCloud, keep dependencies in `node_modules.nosync` with a `node_modules` symlink, or builds hang on offloaded files.

## Roadmap

See [PLAN.md](PLAN.md).
