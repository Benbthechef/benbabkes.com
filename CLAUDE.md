# BenBabkes.com

Ben's architecture portfolio site: React 19, React Router 8 (every page prerendered to HTML), Vite. No animation library; page changes use the browser's View Transitions.

## Rules
- This repo is public: no phone number, home address, resume source or original design files.
- `public/CNAME` holds the custom domain. Do not delete it.
- Pushing to `main` updates the live site.
- The live site always shows the newest finished version (Ben, 2026-12-16). After each finished change on `build`: build, `npm run check`, scan for private details, commit, publish, check the live site, tell Ben. Never publish half-done or failing work.

## Where things are
- Words and image choices: `app/content/` (`projects.ts`, `resume.ts`, `site.ts`)
- Colors, type, spacing, timing: `app/styles/tokens.css`. Everything else: `site.css`
- The ticket pull: names in `app/components/pull.ts`, motion at the end of `site.css`
- The rail: parts rendered by `python -I scripts/rail.py` (metal, end caps, screws, marbles), assembled in `.rail` in `site.css`. How tickets swing and slide: `app/components/paper.ts`
- About: left out of the built site until every `[prompt]` in `app/content/about.ts` is written. `npm run dev` still shows it
- Images: `python -I scripts/images.py ["../../OneDrive - University Of Oregon/y3/Portfolio/Website/prep-table.jpg"] [ids]` makes them from `y3/Portfolio/Portfolio-v1/links`

- The toys at the bottom of project pages: `app/toys/` (`Toy.tsx` lists them; Walk = Market Hall, Kit = The Table, Slats = Resonance, Cut = Olive St). Each loads only when someone scrolls near it
- The koi on the 404 page: `public/koi.js`, a plain script that `finish.mjs` adds to `404.html`. Test it on the built site, not in dev

## Updating a toy after a model changes
1. Save the model and run its export in `Claude/Brain/Library/Scripts/website-toys` (OneDrive). 2. `python -I scripts/toys.py [market-hall the-table resonance olive-st]`: takes the newest export, or the portfolio drawing if there is none. 3. `npm run build`, look, commit.

## Commands
- `npm run dev` to work, `npm run build` then `npm run preview` to see it the way GitHub serves it
- `npm run check` (preview running) opens every page at eight sizes and reports problems
- `npm run resume` (preview running) reprints the resume PDF from the resume page; build again after

## Publishing
`git push origin build:main`; `.github/workflows/pages.yml` builds it and puts it online (Pages source: GitHub Actions). Then check benbabkes.com. To go back to Coming Soon: restore the five files of commit `5a4a403` on `main`, push, set the Pages source to branch `main`.
