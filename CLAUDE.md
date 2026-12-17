# BenBabkes.com

Ben's architecture portfolio site: React 19, React Router 8 (every page prerendered to HTML), Vite. No animation library; page changes use the browser's View Transitions.

## Rules
- This repo is public: no phone number, home address, resume source or original design files.
- `public/CNAME` holds the custom domain. Do not delete it.
- Preview changes and show Ben before pushing. Pushing to `main` updates the live site.
- The live site is still the Coming Soon page on `main`. This branch (`build`) replaces it only when Ben says swap.

## Where things are
- Words and image choices: `app/content/` (`projects.ts`, `resume.ts`, `site.ts`)
- Colors, type, spacing, timing: `app/styles/tokens.css`. Everything else: `site.css`
- The ticket pull: names in `app/components/pull.ts`, motion at the end of `site.css`
- The rail: parts rendered by `python -I scripts/rail.py` (metal, end caps, screws, marbles), assembled in `.rail` in `site.css`. How tickets swing and slide: `app/components/paper.ts`
- Images: `python -I scripts/images.py ["../../OneDrive - University Of Oregon/y3/Portfolio/Website/prep-table.jpg"] [ids]` makes them from `y3/Portfolio/Portfolio-v1/links`

## Commands
- `npm run dev` to work, `npm run build` then `npm run preview` to see it the way GitHub serves it
- `npm run check` (preview running) opens every page at five sizes and reports problems
- `npm run resume` (preview running) reprints the resume PDF from the resume page; build again after

## Swapping it in
1. Ben says yes. 2. Repo Settings > Pages > Source: GitHub Actions. 3. Merge `build` into `main` and push; `.github/workflows/pages.yml` does the rest. 4. Check benbabkes.com and that the custom domain and HTTPS are still set.
