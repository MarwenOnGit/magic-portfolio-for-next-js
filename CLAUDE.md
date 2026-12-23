# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A personal portfolio/blog built on the Once UI "Magic Portfolio" template (Next.js App Router), repurposed by the owner as a cybersecurity writeup site — HackTheBox machine walkthroughs live under the "Writeups" (blog) section and HTB Academy module notes live under the "Notes" (work) section.

## Commands

- `npm run dev` — start the dev server (Next.js)
- `npm run build` — production build
- `npm run start` — run the production build
- `npm run new:writeup "Machine name"` / `npm run new:note "Title"` — start a post from `templates/`
- `npm run check` — asserts for the logic behind the posts (what shows up as typed, mistakes in the frontmatter, tables, headings, title and picture sizes, the two commands above)
- `npm run biome-write` — format the codebase with Biome (`npx @biomejs/biome format --write .`)

There is no other test suite.

## Architecture

**Where things are set**: words are in `src/resources/content.tsx` (person, home page, about page, section intros), the look in `src/resources/theme.config.ts` (colours by day and night, difficulties and how much blood each gets), behaviour in `src/resources/once-ui.config.ts` (routes, protected routes, fonts, default theme, `baseURL`). All re-exported through `src/resources/index.ts`; types in `src/types`.

**Two parallel MDX collections**, read by `getWriteups()` and `getNotes()` in `src/utils/posts.ts` (newest first; frontmatter is parsed and checked in `src/utils/utils.ts`):
- `src/app/blog/posts/*.mdx` → `/blog/<slug>`, called "Writeups" — HTB and THM machines.
- `src/app/work/projects/*.mdx` → `/work/<slug>`, called "Notes" — HTB Academy notes and tool write-ups.

Dropping in a new `.mdx` file is enough: the slide in the box, lists, header, contents, share card, sitemap and RSS all follow from its frontmatter. The fields are explained in `templates/*.mdx`, the steps in `templates/README.md`. A new field has to be added to `readPost()` in `utils.ts` first: lines the site doesn't know are treated as typos. Notes with `tool:` and `toolLine:` also appear under "Tools I built" on the home page.

**From MDX to page**: both `[slug]` pages only collect facts and hand them to `src/components/PostPage.tsx`. `renderPost()` in `src/components/mdx.tsx` compiles the text. In `src/utils/mdxPlugins.ts`, `plainMarkdown()` first escapes everything MDX would run or choke on (posts are full of `<target-ip>` and `{{7*7}}`), except a few layout tags and the Once UI components listed in `mdx.tsx`; the plugins add pipe tables, shift headings to start at h2, give them unique ids and collect the contents list. Code is highlighted at build time with Prism (`src/components/CodeBlock.tsx`). Posts are plain Markdown, so `src/components/Article.module.scss` styles plain tags.

**Mistakes stop the build**: a wrong line in the frontmatter (`getPosts()`) or a picture that is missing or unreadable (`getImageSize()`) throws with the name of the file, so a broken post never replaces the live site. Keep it that way when adding fields or components. Only a missing `badge:` is fine, a letter stands in.

**The slide theme**: `src/components/slides/` holds the box on the home page (`SlideBox`), one upright slide (`Slide`), the header of posts and the about page (`BigSlide`) and the round picture (`Badge`). `src/utils/badge.ts` turns any `badge:` picture into pixel art at build time; without one a letter stands in. Notes use the drawings in `public/images/logos/` (SVG, 84×84, hard edges), and `new:note` picks one that no note has yet. The rest of the art in `public/images/slides/` is drawn by `scripts/art/make_art.py`; 1 art pixel is 3 CSS pixels everywhere (2 for blood on small screens). `src/utils/titles.ts` knows the letter widths of the pixel font, so titles fit their slide.

**Share cards**: `src/app/og/[...path]/route.tsx` draws one per page and post at build time (`/og/blog/<slug>.png`).

**Route gating**: `src/components/RouteGuard.tsx` (client-side, wraps `children` in `layout.tsx`) checks two independent things per pathname against `src/resources/once-ui.config.ts`:
- `routes` — whether a top-level route is enabled at all (404s via `NotFound` if not); dynamic `/blog/*` and `/work/*` paths inherit their parent's flag.
- `protectedRoutes` — whether a specific path requires a password, verified via `GET /api/check-auth` (reads the `authToken` cookie) and submitted via `POST /api/authenticate` (`src/app/api/authenticate/route.ts`), which checks against `process.env.PAGE_ACCESS_PASSWORD` and sets an httpOnly `authToken` cookie. Set `PAGE_ACCESS_PASSWORD` in `.env` (see `.env.example`) to use this.

**Root-level clutter**: `convert-*.js` scripts and the loose `*_Writeup`/`*Writeup` folders at the repo root (e.g. `Hercules_Writeup`, `Puppet writeup`, `Overwatch`) are one-off migration scripts/raw notes used to produce the MDX under `src/app/blog/posts/` and `src/app/work/projects/`. They are not part of the running app.

**Styling**: `src/app/layout.tsx` writes the colours from `theme.config.ts` into the page as CSS variables (`--bg`, `--ink`, `--red`, `--blood`...) and picks day or night before the first paint. Shared rules (`.page`, `.pixel`, `.art`, `.btn`) are in `src/resources/custom.css`, the rest in `.module.scss` files next to their component. Once UI (`@once-ui-system/core`) still provides the theme switch, toasts, form fields, metadata helpers and the components available inside MDX; its global `a:not(.button)` rule is why some link classes are doubled (`.row.row`).

**Path alias**: `@/*` maps to `src/*` (see `tsconfig.json`).
