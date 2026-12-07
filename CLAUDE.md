# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

This project uses the Payload CMS skill at `.claude/skills/payload/`.
Start with `.claude/skills/payload/SKILL.md` for a quick reference, then see `.claude/skills/payload/reference/` for detailed docs.

## Overview

A Next.js 16 + Payload CMS 3 app based on the official Payload **website template**, using **Postgres** (`@payloadcms/db-postgres`). Payload's admin panel and API run inside the same Next.js app as the public website.

## Commands

Scripts are written for pnpm (several call `pnpm` internally), although the repo currently has a `package-lock.json` rather than `pnpm-lock.yaml`.

- `pnpm dev`: dev server at http://localhost:3000 (admin at `/admin`)
- `pnpm build` / `pnpm start`: production build (runs `next-sitemap` as `postbuild`)
- `pnpm lint` / `pnpm lint:fix`: ESLint
- `pnpm generate:types`: regenerate `src/payload-types.ts`. Run after any collection, global, field or block change.
- `pnpm generate:importmap`: regenerate `src/app/(payload)/admin/importMap.js`. Run after adding or changing custom admin components referenced by path string.
- `pnpm test:int`: Vitest integration tests (`tests/int/**/*.int.spec.ts`, jsdom). They boot a real Payload instance from `.env`, so a reachable database is required.
- `pnpm test:e2e`: Playwright (`tests/e2e`). Starts or reuses `pnpm dev` on port 3000.
- Single test: `pnpm exec vitest run --config ./vitest.config.mts tests/int/api.int.spec.ts -t "fetches users"` or `pnpm exec playwright test tests/e2e/frontend.e2e.spec.ts`
- Migrations: `pnpm payload migrate:create`, then `pnpm payload migrate` on deploy. In development the Postgres adapter uses `push` mode to sync the schema automatically. Do not run push mode against a production database.

## Environment

Copy `.env.example` to `.env`. Required: `DATABASE_URL` (must be a `postgresql://` URL; the example's default Mongo URL and the Mongo service in `docker-compose.yml` are template leftovers that do not match the Postgres adapter), `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `CRON_SECRET` (authorizes jobs queue runs without a logged-in user), and `PREVIEW_SECRET`.

## Rules

- **No Vercel-only APIs.** The app must run on any Node host (see `Dockerfile`), so do not add code or dependencies that only work on Vercel. That includes `@vercel/*` packages (`@vercel/blob`, `@vercel/kv`, `@vercel/postgres`, `@vercel/functions`, `@vercel/edge-config`), Vercel-specific Payload adapters (`@payloadcms/db-vercel-postgres`, `@payloadcms/storage-vercel-blob`), and `vercel.json` features such as Vercel Cron. Use portable equivalents instead: `@payloadcms/db-postgres`, an S3-compatible storage adapter, and the Payload jobs queue authorized with `CRON_SECRET`. The existing `VERCEL_PROJECT_PRODUCTION_URL` reads are template leftovers that fall back to `NEXT_PUBLIC_SERVER_URL`. Do not add new reads of `VERCEL_*` env vars.

## Building frontend pages

- **Editor-controlled content lives in Payload, never in route files.** A new homepage or content-page section is a block: `src/blocks/<Name>/config.ts` + `Component.tsx`, registered in the collection's `layout` field *and* in `RenderBlocks.tsx`, then `pnpm generate:types`. Route files only fetch and compose.
- **Every public route that renders Payload data must:**
  - fetch with the Local API, `overrideAccess: false`, and `draft` from `draftMode()`
  - render `<LivePreviewListener />` when draft mode is on, if the collection has live preview
  - get its metadata from `generateMeta`
  - be revalidated by an `afterChange`/`afterDelete` hook on its collection (see `src/collections/Pages/hooks/revalidatePage.ts`)
- **Type from `src/payload-types.ts`, and treat optional fields as `T | null | undefined`.** Payload returns `null`, not `undefined`, and relationships can be an ID or an object depending on `depth`: check `typeof x === 'object'` before reading them.
- **Reuse the existing renderers:** `RichText` for Lexical fields, `Media` for uploads, `CMSLink` for link fields. Don't render these by hand.
- **Schema changes:** run `pnpm generate:types` after any collection, field or block change, and `pnpm payload migrate:create` before deploying, because production doesn't use push mode.
- **Admin vs site:** custom admin components (under `admin.components`) use `@payloadcms/ui` and SCSS, never Mantine. After adding one, run `pnpm generate:importmap`.
- **Text that editors or translators touch is a field, not a string literal.** Mark it `localized: true` once localization is on.

## Architecture

- **`src/payload.config.ts`** is the CMS root: collections (`Pages`, `Posts`, `Media`, `Categories`, `Users`), globals (`Header`, `Footer`), the default Lexical editor (`src/fields/defaultLexical.ts`), and the jobs config. Plugins (redirects, nested-docs for categories, SEO, form-builder, search) are set up in `src/plugins/index.ts`. Collection and field overrides for plugins live there too.
- **Route groups**: `src/app/(payload)` holds the generated admin, REST and GraphQL routes. Do not edit those by hand except `custom.scss`. `src/app/(frontend)` holds the public site: `[slug]` for pages (slug `home` maps to `/`), the pages sitemap, and the `next/preview`, `next/exit-preview` and `next/seed` routes. The template's posts and search pages were removed; the `Posts` and `Categories` collections and the search plugin still exist until the catalogue data model replaces them.
- **Blocks** use a paired pattern. Each block in `src/blocks/<Name>/` has a `config.ts` (the Payload schema) and a `Component.tsx` (the React renderer). To add a layout block, register the config in the collection's `layout` blocks field (for example `src/collections/Pages/index.ts`) *and* map its `blockType` slug to its component in `src/blocks/RenderBlocks.tsx`. Then regenerate types. Heroes in `src/heros/` follow the same split (`config.ts` + `RenderHero.tsx`).
- **Data fetching**: frontend pages call the Payload Local API directly (`getPayload({ config })` from `@payload-config`), using `overrideAccess: false` and `draftMode()` to serve drafts. Pages are statically generated via `generateStaticParams`.
- **Revalidation**: frontend pages are cached. Collection and global `afterChange`/`afterDelete` hooks (for example `src/collections/Pages/hooks/revalidatePage.ts`, `src/Header/hooks/revalidateHeader.ts`) call `revalidatePath` / `revalidateTag`. New content types that render on the frontend need equivalent hooks. Hooks skip revalidation when `req.context.disableRevalidate` is set (used by the seed).
- **Drafts and preview**: Pages and Posts have versions with autosave (for live preview) and `schedulePublish` (runs through the jobs queue). Preview URLs come from `src/utilities/generatePreviewPath.ts`.
- **Access control** helpers are in `src/access/` (`anyone`, `authenticated`, `authenticatedOrPublished`).
- **Seed** (`src/endpoints/seed/`) is triggered from the admin dashboard button. It is **destructive**: it wipes the existing data.
- **UI**: Mantine 9 (`@mantine/core`, pinned) with CSS modules (`*.module.css` beside each component). No Tailwind. The `@/` alias maps to `src/`.
  - `src/theme/`: `tokens.json` is a verbatim copy of the Sinkro design system's tokens (claude.ai artifact `2d325bd4-5429-4fdd-aae7-073382367699`, `project/tokens.json`). Never edit it here: change the design system, then copy the file over again. `theme.ts` builds the Mantine theme from it (colours `sinkro`, `steel`, `signal`; fonts; type scale; spacing; shadows). Component looks stay at Mantine's defaults until the design system's components are final. `cssVariablesResolver.ts` exposes every token as `--sinkro-*` CSS variables (`--sinkro-color-ink`, `--sinkro-space-5`, `--sinkro-type-h1-size`, …) for our own components.
  - Fonts (Montserrat, IBM Plex Sans, IBM Plex Mono) are self-hosted from `src/theme/fonts/` via `next/font/local` in `src/theme/fonts.ts`, one font per latin/latin-ext subset with its unicode-range. Keep `adjustFontFallback: false`, or a metric fallback covers č ć đ š ž before the latin-ext file loads.
  - Mantine CSS is imported per component in `src/theme/styles.ts`. Add a component's stylesheet there when you first use it. Import it only from the `(frontend)` layout, never from `(payload)`: it would restyle the admin.
  - `MantineProvider` lives in `src/providers/index.tsx` (a client component, because the theme contains functions) and forces the light colour scheme.
  - Mantine components can render inside server components, but props must be serializable: polymorphic `component={Link}` and dot-notation sub-components (`Card.Section`) only work in client components. See `src/components/Link`.
- **Windows note**: `next.config.ts` sets `sassOptions.loadPaths` as a workaround for Turbopack Sass resolution on Windows. Keep it.
