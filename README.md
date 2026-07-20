# Story Voyagers — Marketing Website

Static site (no build step) that matches the app's art style: warm cream `#FFF8EE`,
ink navy `#14213D` outlines, Fredoka headings, cosmic purple / voyager pink / adventure orange —
the same brand system as `constants/theme.ts` and `marketing/README.md` in the app repo.

## Pages

| Page | Purpose |
|---|---|
| `index.html` | Home — hero, the 4-step learning loop, in-app phone mockups, feature grid, learning-card art, FAQ |
| `how-it-works.html` | Full walkthrough — profiles/avatars, story creation, guided reader, learning cards & quizzes, all 15 games (real covers), gems system, parent dashboard |
| `why-it-works.html` | The science — *Readicide* framing + six research principles, each mapped to an app feature |
| `our-story.html` | Founder story — why Story Voyagers exists |
| `waitlist.html` | Waitlist signup (parent email, age band, role, beta interest, consent) |

Assets in `assets/` are copied from the app repo (`icon.png`, `assets/game-covers/*`, selected `assets/learn/*` art).

## Run locally

Just open `index.html` in a browser, or serve the folder:

```
npx serve .
```

In VS Code: open this folder, install the **Live Server** extension, then right-click
`index.html` → *Open with Live Server*.

## App screenshots (home page)

Real app screenshots live in `assets/screens/` (`screen-01.png` … `screen-14.png`):

- **Carousel** ("A peek inside Story Voyagers"): screens 01–07. To add or remove
  a slide, copy/delete a `<figure class="shot-slide">` block in `index.html`.
  Desktop shows 3 at a time, tablet 2, phones 1; arrows rotate one by one and
  wrap around.
- **Learning-cards showcase**: screens 08 (interactive Solar System) and 09
  (Jupiter story card) appear side by side under "Learning cards kids actually
  want to open".
- **Hover peek**: each learning-card tile has a `data-shot="…"` attribute; hovering
  (or tapping, on touch screens) pops up that in-app screenshot. Mapping: Space→09,
  Dinosaurs→10, Ancient Egypt→11, Coral Reef→12, Planet Earth→13, Arctic→14.
  Handled by `js/learn-peek.js`.
- If you *replace* an existing screenshot file, bump its cache-buster in
  `index.html` (e.g. `?v=2` → `?v=3`) so browsers fetch the new version.

## Make the waitlist live (one-time setup)

1. In the Supabase SQL editor (same project the app uses, `ysvgoqcowehbietiuxyw`), run
   **`supabase-waitlist.sql`**. It creates a write-only `waitlist_signups` table
   (anonymous visitors can insert, never read).
2. Open **`js/waitlist.js`** and paste the anon/public key into `SUPABASE_ANON_KEY`
   (same value as `EXPO_PUBLIC_SUPABASE_ANON_KEY` in the app's `.env`; it is safe in client code).
3. Until the key is set, the form shows a fallback message instead of pretending to work.

When the app launches, get the list from the Supabase dashboard (Table Editor →
`waitlist_signups`) and email everyone with `marketing_consent = true`; the
`notified_at` column is there to track who has been sent the launch email.

## Languages (EN / ES / FR / DE)

The nav has a language switcher (abbreviation + flag). The HTML is written in
English; `js/i18n.js` swaps every visible text using the dictionaries in
`lang/es.json`, `lang/fr.json`, `lang/de.json` (exact English string → translation).
The choice is saved in the browser and applies across pages.

**When you edit any English text in the HTML, the dictionary keys must be
updated to match**, or that string will stay English in other languages — the
key is the exact English text. Same when adding new text: add a line to each
of the three JSON files.

## Deploy

Any static host works (Netlify, Vercel, Cloudflare Pages, GitHub Pages): point it at this
folder, no build command needed.
