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

## Architecture

- **`src/payload.config.ts`** is the CMS root: collections (`Pages`, `Posts`, `Media`, `Categories`, `Users`), globals (`Header`, `Footer`), the default Lexical editor (`src/fields/defaultLexical.ts`), and the jobs config. Plugins (redirects, nested-docs for categories, SEO, form-builder, search) are set up in `src/plugins/index.ts`. Collection and field overrides for plugins live there too.
- **Route groups**: `src/app/(payload)` holds the generated admin, REST and GraphQL routes. Do not edit those by hand except `custom.scss`. `src/app/(frontend)` holds the public site: `[slug]` for pages (slug `home` maps to `/`), `posts/[slug]`, paginated `posts/page/[pageNumber]`, `search`, sitemaps, and the `next/preview`, `next/exit-preview` and `next/seed` routes.
- **Blocks** use a paired pattern. Each block in `src/blocks/<Name>/` has a `config.ts` (the Payload schema) and a `Component.tsx` (the React renderer). To add a layout block, register the config in the collection's `layout` blocks field (for example `src/collections/Pages/index.ts`) *and* map its `blockType` slug to its component in `src/blocks/RenderBlocks.tsx`. Then regenerate types. Heroes in `src/heros/` follow the same split (`config.ts` + `RenderHero.tsx`).
- **Data fetching**: frontend pages call the Payload Local API directly (`getPayload({ config })` from `@payload-config`), using `overrideAccess: false` and `draftMode()` to serve drafts. Pages are statically generated via `generateStaticParams`.
- **Revalidation**: frontend pages are cached. Collection and global `afterChange`/`afterDelete` hooks (for example `src/collections/Pages/hooks/revalidatePage.ts`, `src/Header/hooks/revalidateHeader.ts`) call `revalidatePath` / `revalidateTag`. New content types that render on the frontend need equivalent hooks. Hooks skip revalidation when `req.context.disableRevalidate` is set (used by the seed).
- **Drafts and preview**: Pages and Posts have versions with autosave (for live preview) and `schedulePublish` (runs through the jobs queue). Preview URLs come from `src/utilities/generatePreviewPath.ts`.
- **Access control** helpers are in `src/access/` (`anyone`, `authenticated`, `authenticatedOrPublished`).
- **Seed** (`src/endpoints/seed/`) is triggered from the admin dashboard button. It is **destructive**: it wipes the existing data.
- **UI**: Tailwind v4 with shadcn-style primitives in `src/components/ui` (`components.json`). Theme and header-theme providers are in `src/providers`. The `@/` alias maps to `src/`.
- **Windows note**: `next.config.ts` sets `sassOptions.loadPaths` as a workaround for Turbopack Sass resolution on Windows. Keep it.
