# WorthTheWeird brand pack

One folder for every reusable brand asset. Metaphor: **misprinted luggage tag on ledger paper**.

## Colors

| Token | Hex | Use |
|-------|-----|-----|
| Paper | `#e4dccb` | Backgrounds, favicon field |
| Tag | `#f7f1e6` | Mark fill |
| Ink | `#1a1511` | Structure, type |
| Violet | `#5b21b6` | Misprint / stamp ink |
| Sticker | `#dff04a` | Rare accent (banner only) |
| Margin | `#c44536` | Ledger rule |

## Files

| File | Use |
|------|-----|
| `mark.svg` / `mark.png` | Primary mark (tag only), 512-ish |
| `icon.svg` / `icon.png` | Favicon source (32) — mirrored to `app/icon.svg` |
| `icon-512.svg` / `icon-512.png` | App stores, PWA, social avatar |
| `apple-touch-icon.png` | iOS home screen (180) |
| `wordmark-lockup.svg` / `.png` | Press / README / decks |
| `banner.svg` / `banner.png` | Social cover, LinkedIn, launch posts (1200×630 artboard) |

## Rules

- Cut corner + punch hole = non-negotiable.
- Violet is a **hard offset** (misregistration), never a glow or gradient.
- No emoji, no people, no money-bag icons, no Inter.
- Yellow sticker appears at most once in a composition.
- Wordmark always reads WorthTheWeird (Weird may tilt / misprint).

## Regenerate PNGs from SVG

```bash
npm run brand:render
```

Requires `@resvg/resvg-js` (devDependency).

## Wired into the app

- Header lockup: `components/BrandMark.tsx` + `components/Wordmark.tsx` (mark + WorthTheWeird)
- Footer: small mark + name
- Favicon: `app/icon.svg` (keep in sync with `brand/icon.svg`)
- Apple touch: `app/apple-icon.tsx` (generated PNG at request time)

Full design system: `docs/DESIGN.md`.
