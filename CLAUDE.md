# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A personal portfolio/blog built on the Once UI "Magic Portfolio" template (Next.js App Router), repurposed by the owner as a cybersecurity writeup site — HackTheBox machine walkthroughs live under the "Writeups" (blog) section and HTB Academy module notes live under the "Notes" (work) section.

## Commands

- `npm run dev` — start the dev server (Next.js)
- `npm run build` — production build
- `npm run start` — run the production build
- `npm run lint` — Next.js lint
- `npm run biome-write` — format the codebase with Biome (`npx @biomejs/biome format --write .`)

There is no test suite configured in this repo.

## Architecture

**Content model**: All site copy/config (person info, social links, section titles/descriptions, gallery images) lives in `src/resources/content.tsx` as typed objects (`Person`, `Blog`, `Work`, `Gallery`, etc. from `src/types`). Site-wide styling/behavior config (routes, protected routes, fonts, theme/effects, `baseURL`) lives in `src/resources/once-ui.config.ts`. Both are re-exported through `src/resources/index.ts`.

**Two parallel MDX collections**, each with the same read pattern via `getPosts()` in `src/utils/utils.ts` (reads a directory, parses frontmatter with `gray-matter`):
- `src/app/blog/posts/*.mdx` → rendered by `src/app/blog/[slug]/page.tsx` at `/blog/<slug>` — HTB machine writeups.
- `src/app/work/projects/*.mdx` → rendered by `src/app/work/[slug]/page.tsx` at `/work/<slug>` — HTB Academy notes.

Adding a new writeup/note is just dropping a new `.mdx` file with frontmatter (`title`, `publishedAt`, `summary`, `image`, etc.) into the relevant directory — no registration elsewhere needed, `generateStaticParams` picks it up automatically. MDX content is rendered through `src/components/mdx.tsx`, which maps markdown elements to Once UI components (`CodeBlock`, `Heading`, `Table`, `Accordion`, etc.).

**Route gating**: `src/components/RouteGuard.tsx` (client-side, wraps `children` in `layout.tsx`) checks two independent things per pathname against `src/resources/once-ui.config.ts`:
- `routes` — whether a top-level route is enabled at all (404s via `NotFound` if not); dynamic `/blog/*` and `/work/*` paths inherit their parent's flag.
- `protectedRoutes` — whether a specific path requires a password, verified via `GET /api/check-auth` (reads the `authToken` cookie) and submitted via `POST /api/authenticate` (`src/app/api/authenticate/route.ts`), which checks against `process.env.PAGE_ACCESS_PASSWORD` and sets an httpOnly `authToken` cookie. Set `PAGE_ACCESS_PASSWORD` in `.env` (see `.env.example`) to use this.

**Root-level clutter**: `convert-*.js` scripts and the loose `*_Writeup`/`*Writeup` folders at the repo root (e.g. `Hercules_Writeup`, `Puppet writeup`, `Overwatch`) are one-off migration scripts/raw notes used to produce the MDX under `src/app/blog/posts/` and `src/app/work/projects/`. They are not part of the running app.

**Styling**: Once UI design system (`@once-ui-system/core`) provides both components and CSS tokens (imported in `src/app/layout.tsx`); per-component styling overrides use co-located `.module.scss` files; global overrides in `src/resources/custom.css`. Theme (light/dark/system) and style tokens are initialized via an inline script in `layout.tsx` and persisted to `localStorage`.

**Path alias**: `@/*` maps to `src/*` (see `tsconfig.json`).
