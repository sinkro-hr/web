# Castors & Wheels Website: Technical Spec

Dec 5, 2026 · @Luka

## Overview and goals

We will build one Next.js app with Payload CMS embedded and Postgres behind it. It replaces the current custom-built site (sinkro.hr) for a B2B castors and wheels business, and it can grow into a webshop later without a rebuild.

**Business context**

- B2B sales, no individual customer price lists.
- Roughly 5000 to 7500 products in 5 product types, also grouped by 12 applications.
- Product data sits in the current site's database, with extra data in PDFs and Excel files, and needs cleaning.
- Four languages: Croatian (HR), English (EN), Slovenian (SL), German (DE). There is no native-speaker review, so translations are AI-generated.
- One developer builds and maintains the site. Running costs and subscriptions stay minimal.

**Goals**

1. Customers can browse, filter and search the full catalogue quickly on mobile and desktop.
2. Organic search traffic grows in all four markets, and the existing Croatian rankings survive the migration.
3. LLM assistants (ChatGPT and similar) can read, understand and cite the catalogue and its guides.
4. Editors change the homepage, content pages and products themselves in a CMS.
5. A castor selection wizard helps buyers find the right product by load, floor and use.
6. The data model and stack are ready for a webshop in 1 to 2 years.

## Client requirements

The client's requirements (received 6 December 2026) fit the chosen stack. Three of them change the plan: a sync with the e-računi business software, an AI product assistant, and tracking for Google Ads and visitor behaviour, which brings back a cookie consent banner.

| Requirement (client's words, translated) | How we meet it | Phase |
| --- | --- | --- |
| API link to the business software "e-računi" | e-računi has a JSON/XML API with stock queries per product and warehouse. A scheduled job pulls stock into Postgres (the API allows about 1 request per second, so no live calls on page views). Quotes and orders can be pushed back later | Stock sync: 2. Orders and invoices: 4 |
| Webshop possible | Already planned: checkout and payments added on top of the quote cart | 4 |
| Edit everything himself: hide unavailable products, add new ones | Payload admin: an "available" switch per product, plus add and edit products. Optionally driven by e-računi stock | 1 |
| Filtering, basic and advanced | Basic: type, application, diameter, load. Advanced: all spec fields, ranges, brand, in a "more filters" panel | Basic: 1. Advanced: 2 |
| AI "agent": type what you need, get the exact product or the nearest alternative (e.g. "a 150 mm high wheel that carries 2 tonnes") | An LLM turns the request into filters, our own database finds matches, and a ranking picks the closest alternatives. It answers only from the catalogue. See AI product assistant | 3 (nearest-match search: 2) |
| If nothing fits, clearly invite a form and promise a quick search | Every empty search, filter result and assistant answer shows "Can't find it? We'll find a solution", with the request pre-filled | 2 |
| Short "About us" | CMS page with company facts (since 1993, exclusive Kama representative, stock, location) | 1 |
| Delivery terms | CMS page, linked from product pages and the cart | 1 |
| Move images from the old site | Part of the import pipeline, matched to products by code | 1 |
| Structure suited to Google Ads | Landing pages per product type and application, clean URLs, fast pages, conversion tracking on quote and contact forms | 2 |
| Cart: add e.g. 10 of a castor and request a quote | Quote cart with quantities, sent as one quote request (emailed and saved in Payload). The same cart becomes the webshop cart | 2 |
| See how users move around the site | Microsoft Clarity (free) for heatmaps and session recordings, after cookie consent | 2 |
| Customer accounts with their own list of regularly bought products (like Swede-Wheel's "My lists") | Payload supports customer accounts. Keep the data model ready, build it with the webshop | 4 |
| Protect email from spam | Cloudflare Turnstile and a honeypot on all forms, rate limiting, no plain email address in the page HTML, SPF/DKIM/DMARC on the sending domain | 2 |

**AI product assistant (phase 3)**

1. The visitor types a request in plain language, in any of the 4 languages.
2. An LLM (via API) extracts structured needs: dimensions, load, castor type, mounting, floor, environment. If something is ambiguous, it asks one short question. For example, "150 mm" could be wheel diameter or overall height, and "2 tonnes" could be per castor or in total.
3. Our own database query finds exact matches. If there are none, a scoring function ranks the nearest alternatives and explains the difference ("160 mm instead of 150 mm").
4. Results link to product pages and the quote cart. If nothing is close, the assistant offers the "we'll find a solution" form with the conversation attached.

Guardrails: the LLM never invents products or specs; it can only return what the database query returns. Usage is protected with Turnstile and rate limits. API cost is pay-per-use, typically small at this traffic, but it is a new running cost.

**Decision changed: analytics and consent.** Google Ads conversion tracking and Clarity session recordings both need cookie consent in the EU. The site therefore gets a consent banner (Google Consent Mode v2), with Umami kept for basic, cookieless statistics.

## Current site: sinkro.hr

The current site is a custom Bootstrap-based site, not WordPress, and its products already sit in a structured database. That makes the import far easier than extracting from PDFs. Findings below are from a review on 5 December 2026.

**Company facts** (useful for the About page and schema.org `Organization`)

- Sinkro d.o.o., Pešćanska 131, Zagreb. Operating since 1993. Open Mon–Fri 8:00–16:00.
- Exclusive Croatian representative of Kama, an industrial wheel manufacturer from Istanbul. Partner logos also show Rollyx, Orko and LAG.
- Claims over 100,000 units in stock, assembly to customer specification, delivery and consulting.

**Catalogue**

| Aspect | Current state | Implication |
| --- | --- | --- |
| Size | About 747 listing pages of 10, product ids up to 7465 | More than the assumed 5000. Confirm the real active count |
| Product URLs | `/proizvod/{id}/{code}`, e.g. `/proizvod/8/1204-MMB-075` | Redirects can be generated by id or code, no manual mapping |
| Product names | Supplier codes only ("1204 MMB 075") | Generate readable names per language from attributes, keep the code as SKU |
| Specs | Diameter, width, height, load capacity, hole diameter, stem diameter, stem length, manufacturer, product type | These become the shared typed fields almost one-to-one |
| Product types | 5: small-, medium- and heavy-load kits, hard wheels, soft wheels | Far fewer than 30. Confirm where the 30 categories come from |
| Applications | 12 (furniture, food, healthcare, logistics, ...) | A ready-made input for the wizard and for landing pages |
| Filters | Application, type, diameter, load, plus search | Keep these, and make them faster and shareable |
| Data quality | Some broken characters in names ("?" for Č), mismatched image file names | Needs an encoding fix and image re-matching during import |

**SEO state**

- No meta descriptions, no structured data, Croatian only.
- `robots.txt` points to `http://sinkro.hr/sitemap.xml`, which doesn't load.
- Product titles are codes. Sinkro didn't appear in two test web searches for its own name or for industrial wheels in Croatia, while marketplaces and competitors did.
- Conclusion: there is little ranking to lose, so migration risk is low and the upside is large.

**Contact form and delivery**

- The contact form has 10 fields, 8 required (including company OIB and company address) plus an optional attachment. This works as a quote request, but it's heavy for a simple question.
- Delivery: parcels only, up to 30 kg each, no pallets, nothing larger than 40×30×30 cm, 3–4 working days in Croatia. This keeps webshop shipping rules simple later.

**Questions for the client**

- [x] Who built the current site, and can we get a database export (products, specs, applications, images)?

  Answer: we can get access to the current site and its database.
- [ ] Does Kama (or the other brands) provide a product data file or price list with specs and images?
- [ ] How many products are actually active? Are any product families missing from the current 5 types?
- [x] Should the new site have two forms, a short contact form and a full quote request?

  Decided: a short contact form plus a detailed quote request form.

## Design references

The best models for Sinkro combine a guided finder, several ways into the same catalogue, and fast, plain product pages. Blickle and Colson are the closest in industry, and Vitra sets the bar for how a finder can look. Reviewed 6 December 2026.

| Site | Why it's a reference | What we take |
| --- | --- | --- |
| [Blickle product finder](https://www.blickle.co.uk/productfinder) | Castor maker. The finder starts from product type, series or application conditions, then side filters and a load calculator | Three entry points into one finder, and the load calculator in the wizard |
| [Colson Group](https://www.colsongroup.com/about-us/brands/colson/) | Castor maker. Browse by capacity, by series and by industry, with Info / CAD / Quote on each series and a quote cart | Browse by load class, the quote list, and an FAQ on identifying a caster to find a replacement |
| [TENTE](https://tente.com/en-us) | Castor maker, recently redesigned. Clear category pages with FAQs, product families plus applications, all variants on one product page | Category intros with FAQs, and showing all variants of a model together |
| [Vitra chair finders](https://buildinamsterdam.com/article/creating-the-perfect-product-finder) | Furniture. Finders that ask a few right questions and turn complex specs into plain choices | The visual standard for our wizard: few questions, plain words, results you can compare |
| [igus product finders](https://www.igus.co.uk/info/company-productfinder-tools) | Components. Finders that narrow a huge range to a handful of matches, some in two questions | Keep the wizard to 3–4 questions with a short result list |
| [Elesa+Ganter](https://www.elesa-ganter.com) | Industrial components in many languages. Datasheets, CAD and quote requests from a personal area | Multilingual structure, and a wish list that becomes the quote list |
| [Häfele](https://hafele.ca) | Hardware. Product pages with photos, dimensional drawings, technical data and installation instructions | Dimension drawings on product pages, generated from our spec fields |
| [Schöck](https://www.schoeck.com/en-gb/news/schoeck-turns-over-a-new-page) | Building products. A step-by-step finder, with direct navigation to products always available | Never force the wizard: the catalogue stays one click away |
| [FILOform](https://creativepool.com/think-design-manchester-ltd/projects/a-multilingual-website-overhaul-for-filoform/who-liked) | Small manufacturer. A multilingual enquiry site with an enquiry basket, built to grow into ecommerce later | Closest to our business case: enquiry basket now, webshop later |
| [Digitec filters](https://www.digitec.ch/en/page/feature-friday-our-filters-have-been-revamped-13703) | Electronics retailer. Rebuilt desktop and mobile filters, faster, with search across filter options | Mobile filter sheet, and searchable filter options for long lists like diameter |
| [Steelcase](https://www.steelcase.com/eu-de/produkte/apps/) | Office furniture. Compare up to 4 products from any listing | The compare feature in phase 2 or 3 |
| [McMaster-Carr](https://www.mcmaster.com) | Industrial supply, 400,000+ products. Server-rendered, minimal JavaScript, very fast | Speed, instant filters, SKU search, help text inside listings. Not its density |

**Also noted: [Swede-Wheel](https://www.swedewheel.com/en)** (Swedish castor maker, founded 1942, the client's reference for customer lists). It runs in English, Swedish, German and a Bosnian/Croatian/Serbian version, so it also competes in Sinkro's region. Worth borrowing: descriptive product names ("Braked castor 125 mm, total stop brake, PU-tyre") with the article number underneath, the "Wikiwheelia" knowledge section on castor types and materials, and "My lists" for logged-in customers. Weak spots to beat: listings have no filters and no stock information, and there's no public quote cart.

**Principles drawn from these sites**

1. Several routes into one catalogue: product type, application, load class, the wizard and SKU search.
2. The wizard helps but never blocks, and its results are a normal filtered listing.
3. Product pages put specs, a dimension drawing, all variants and the quote button above the fold on mobile.
4. Short expert help sits next to products: which tread for which floor, and how to calculate load.
5. Calm, plain design with real product photography. Speed matters more than animation.

## Design system

The site follows the [Sinkro design system](https://claude.ai/artifact/6ahmFE8WjHCTpdddXH7FDz), which covers the whole company: website and webshop, documents, vans, signage and labels. Its brand idea is *Precizno. Na zalihi. Odmah.* (Precise. In stock. Today.), and the look is an engineering datasheet.

**What it fixes for the website**

- **Colour:** steel-grey neutrals carry about 80% of each screen, with Sinkro blue `#3597d3` as one accent. The blue is a fill, never text: text on it is near-black `on-blue`, and links use `blue-strong`. Safety yellow `signal` is only for sale flags and caution notes.
- **Stock status:** `success`, `warning` and `danger` map to Na zalihi / Po narudžbi / Nema na zalihi, always with a word or dot. This matches the e-računi stock sync.
- **Type:** Montserrat 700–800 for headlines, IBM Plex Sans for body, UI and prices, IBM Plex Mono for specs and SKUs. All three are free, cover č ć đ š ž, and are self-hosted from the system's font files.
- **Numbers:** Croatian formatting with a space before the unit (`24,90 €`, `100.000`, `Ø 125 mm`, `150 kg`).
- **Layout:** 4px grid, 12 columns, 1280px max width, square corners, hairline borders before shadows, and a 4px blue accent bar as the signature.
- **Voice:** formal *Vi*, facts and numbers before adjectives, verb-first buttons (*Dodaj u košaricu*, *Pošalji upit*), no exclamation marks or emoji.

**How it gets into the app**

- `tokens.json` becomes the CSS custom properties for Next.js and the Mantine theme, so the site and the design system share one source.
- **Component library: Mantine** (decided 7 December 2026), styled with CSS modules and `postcss-preset-mantine`. Tailwind, shadcn/Radix and Geist from the Payload template are removed. Rules:
  - Mantine is used for interactive parts only: filters, drawers and the mobile filter sheet, search, forms, the quantity stepper. Product cards, spec tables, listings and header markup stay plain server components styled with the token CSS variables, to keep client JavaScript low.
  - Mantine is loaded only in the `(frontend)` layout, never in `(payload)`, so the admin keeps its own styles. Import per-component stylesheets, not the full bundle.
  - The theme applies the design system's foundations only: brand colours (Sinkro blue as the primary colour), Montserrat, Plex Sans and Plex Mono, the type scale, spacing and shadows. Fonts load with `next/font/local` from the design system's files. Every token is also available as a `--sinkro-*` CSS variable.
  - Mantine's component looks (radius, variants, white text on filled buttons) stay at their defaults while the design system's components are not final. Open point: white text on Sinkro blue is 3.2:1 and fails WCAG AA for normal text; the design system's `on-blue` (near-black) fixes it with one theme setting once decided.
- The design system's components (Button, Icon, Badge, TextField, QuantityStepper, SpecList, ProductCard, FeatureTile, Notice, SiteHeader) are references, not loaded from the `window.Sinkro` bundle. Once they are final, Button, TextField, Badge, QuantityStepper and Notice become Mantine theme variants, and SpecList, ProductCard, FeatureTile and SiteHeader become the app's own server components.
- Still to build from the same tokens: footer, mega-menu, product page gallery, cart drawer, checkout steps, filters and tables. Filters and tables are needed in phase 1, the cart drawer in phase 2.

## Scope and phases

Work happens in four phases. Phase 1 sets up the architecture and rebuilds the current site on it with no new features, and each later phase builds on the same data model.

| Phase | Delivers | Done when |
| --- | --- | --- |
| 1. Architecture and rebuild | The architecture: one Next.js app with Payload CMS inside, Postgres on Neon, images on R2, the data model, and the product and image import from the old database. On top of it, the current site rebuilt with no new features: a basic landing page, the simple catalogue as it works today (product types, applications, product pages, the current filters and search), and About, Delivery and Contact pages (contact details only, no form). Croatian only. Hosted on Vercel's free Hobby plan at a vercel.app address, with Neon's free tier | Every active product from the old site is in the new catalogue, and editors can change the landing page, pages and products themselves |
| 2. Catalogue launch | Move to sinkro.hr, 4 languages, SEO groundwork, redirects from the old site, advanced filters, contact form, quote cart, "can't find it" form, e-računi stock sync, consent banner with Google Ads and Clarity tracking | Every product is published in 4 languages, every old URL redirects, and editors can work without the developer |
| 3. Wizard and content | AI product assistant, castor selection wizard, buying guides, PDF datasheets | The wizard covers the main categories, and at least one guide is live per key use case |
| 4. Webshop and sync | Checkout and payments, customer accounts with saved product lists, orders and invoices through e-računi | Decided closer to the time (1 to 2 years out) |

Out of scope for phase 1: anything the current site doesn't do, including translations, all forms, the quote cart, e-računi, tracking, redirects and the move to sinkro.hr. Out of scope for phase 2: customer accounts, online payments, pushing orders to e-računi and per-customer pricing.

**Hosting in phase 1:** Vercel Hobby, the free vercel.app address and Neon's free tier cost nothing, and sinkro.hr keeps running untouched. Vercel's [fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines) limit Hobby to personal, non-commercial use, and Vercel's own staff treat a company website as commercial ([community answer](https://community.vercel.com/t/fair-use-of-the-hobby-plan/2725)). Hobby is fine while the rebuild is a preview, but the project moves to Vercel Pro (route B) before customers are sent to it or the domain points at it.

## Architecture

&#91;embedded content: System architecture · both hosting routes\]

All traffic passes through Cloudflare to a single Next.js app with Payload embedded. Payload is the only component that talks to Postgres and R2. Only the host of the app and of Postgres changes between the two hosting routes.

## Hosting options (decision pending)

The application code is identical on both routes. Self-hosting costs about €10 to €20 a month and needs some ops time. Managed hosting costs about $35 to $50 a month and needs almost none. Cloudflare's free plan (DNS, CDN, TLS) and Cloudflare R2 for images apply to both.

|  | A. Self-hosted VPS | B. Managed (Vercel + Neon) |
| --- | --- | --- |
| Components | One VPS (Hetzner CAX, 8 GB RAM recommended) running Docker Compose: Next.js/Payload, Postgres, Caddy for TLS. Optional Coolify for push-to-deploy | Vercel Pro for the Next.js/Payload app, Neon Launch for Postgres |
| Monthly cost | VPS from €5.99 (CAX11, 4 GB) plus a few euros for backups and storage | Vercel Pro $20 plus Neon usage (typically about $15) plus storage. Usage beyond the included credit is billed extra |
| Ops work | Developer owns OS updates, backups, monitoring and restores | Close to none. Provider handles scaling, TLS and database backups |
| Deploys | Git push to Coolify, or a CI job that builds and restarts the containers | Git push, with preview deployments per branch |
| Media uploads | Payload storage adapter to R2, or the local disk with backups | Payload storage adapter to R2 or Vercel Blob (no writable disk) |
| Main risk | A neglected server, or untested backups | Surprise usage bills, for example image optimisation or function time |
| Lock-in | None | Low. The app can move to a VPS later |

Prices as of December 2026. Hetzner raised cloud prices twice in 2026, and its cheapest CX plans are currently unavailable to order.

**Decision (6 December 2026): route B, managed hosting (Vercel + Neon).** The developer builds and maintains the site for free, so near-zero server work matters more than the lowest monthly bill. Route A stays documented as a fallback, and the app keeps running on both.

- **Ownership:** Vercel, Neon, Cloudflare and the transactional email accounts are created under Sinkro's company email and payment card. The developer gets team access. Sinkro owns the bills, the data and the domain.
- **Cost control:** set a spend limit and usage alerts in Vercel. Serve images from Cloudflare R2 rather than Vercel's metered image optimisation.
- **Remaining upkeep:** dependency updates a few times a year and app fixes. No server, OS or database administration.

**Current host: cyber\_Folks (cyberfolks.hr).** Checked 6 December 2026. Only their root VPS can run this stack, and it costs several times more than route A.

| cyber\_Folks product | Can it run Next.js + Payload + Postgres? | Price per month, excl. VAT |
| --- | --- | --- |
| Shared hosting (cyber\_IN! to cyber\_FLY!) | No. PHP hosting, no Node.js or Postgres mentioned | €3.59 to €11.99 promo, €5.99 to €21.59 renewal |
| Managed VPS | No. LAMP stack with cPanel, Node.js and Docker not mentioned | €36.98 to €103.98 promo |
| Root VPS | Yes. Full root access, data centre in Zagreb, 100 Mbps uplink | 2 vCPU / 4 GB: €34.99 promo, €47.99 renewal. 4 vCPU / 8 GB: €39.99 promo, €83.99 renewal. Daily backup +€1.99 |

Recommendation: move the website off cyber\_Folks to route B (managed), and keep email there for now. Their root VPS is a valid route C only if the client values a Croatian host and local support enough to pay roughly €40 to €70 a month more than a Hetzner server of similar size.

**Email and domain during the move**

- Email can stay at cyber\_Folks. Only the website's DNS records change, and the MX records keep pointing to cyber\_Folks.
- Check which plan the email belongs to. If it's part of the current hosting package, cancelling the package would delete the mailboxes. Downgrade to the smallest plan that keeps email (cyber\_IN! includes unlimited mailboxes) instead of cancelling.
- If DNS moves to Cloudflare, copy every existing record first (MX, SPF, DKIM, autodiscover) and test mail before switching nameservers.
- Add the transactional email provider (for example Brevo) to SPF and DKIM, and add a DMARC record, so form emails don't land in spam.
- Domain registration (.hr) can stay where it is.

**DNS today (checked 6 December 2026):** cyber\_Folks runs the DNS for sinkro.hr (nameservers dns1.cdn.hr and dns2.cdn.hr). The website and email share one server: the A record points to 185.58.73.32, the MX record points to sinkro.hr itself, and SPF allows 185.58.73.32 and 185.58.73.27.

**Launch trap:** because MX points to the bare domain, changing the domain's A record to the new web server would also send email to the new server, and mail would stop arriving. Before launch: create `mail.sinkro.hr` pointing to 185.58.73.32, change the MX record to `mail.sinkro.hr`, confirm mail still works, and only then move the website's A record. Check the same for `autodiscover`, IMAP/SMTP hostnames in staff mail clients, and any hostnames printers or scanners use.

**Option: move email too.** cyber\_UP! costs €10.79 a month (excl. VAT, renewal) for unlimited mailboxes. Moving pays off only for a handful of mailboxes; with many mailboxes cyber\_UP! is competitive. Prices checked 6 December 2026, excl. VAT.

| Provider | Pricing model | Storage | Cost for 3 mailboxes | Notes |
| --- | --- | --- | --- | --- |
| [Zoho Mail Lite](https://www.zoho.com/mail/pricing) | €1 per user per month, annual billing | 5 GB per user (10 GB tier available) | about €3 | Cheapest per mailbox. EU data centre selectable |
| [mailbox.org](https://mailbox.org/en/business-mail) | Per user: Light €1, Standard €3 to €4 | 2 GB (Light), about 20 GB (Standard) | about €9 to €12 (Standard) | German, privacy-focused. Check Light allows a custom domain |
| [Migadu](https://migadu.com/pricing/) | Per account, unlimited mailboxes | Mini: 30 GB shared | $9 (Mini) | Micro ($19/year) allows only 20 sent emails per day, too few for a business |
| [Microsoft 365 Business Basic](https://www.microsoft.com/en-ie/microsoft-365/business/microsoft-365-business-basic) | About €6 per user per month | 50 GB+ per user, plus Teams and web Office | about €18 | Only worth it if they want Office and Teams too |
| cyber\_UP! (current) | Flat, unlimited mailboxes | 10 GB shared | €10.79 | No migration needed |

If email moves: migrate mailboxes over IMAP, do it separately from the website launch, and lower DNS TTLs a day before switching MX records.

Sources: [Hetzner 2026 pricing (Bitdoze)](https://www.bitdoze.com/hetzner-cloud-cost-optimized-plans/), [Vercel Pro plan](https://vercel.com/docs/plans/pro-plan), [Neon pricing](https://neon.com/pricing)

## Data model

Products use fixed, typed spec fields. The current catalogue has 5 product types that share one consistent spec set, so a generic per-category attribute system isn't needed. That keeps the model, the filters and the admin simple.

**Collections (Payload)**

| Collection | Key fields | Localized |
| --- | --- | --- |
| Products | SKU (supplier code, unique), name, slug, product type, applications (many), brand, spec fields (below), extra specs, images, datasheets, related products, status (draft / needs review / published), source reference, hidden price fields | Name, slug, description, SEO title and meta |
| Product types | Name, slug, parent (optional, for future nesting), description, image, sort order. Starts with the current 5 | Name, slug, description |
| Applications | Name, slug, description, image, suggested product types. Starts with the current 12 | Name, slug, description |
| Brands | Name, logo, description, website (Kama, Rollyx, Orko, LAG) | Description |
| Pages | Block-based layout (hero, text, product grid, type grid, application grid, CTA, FAQ) | All content |
| Guides | Title, slug, body, linked types, applications and products | All content |
| Media | File, alt text, focal point | Alt text |
| Redirects | From, to, type (301) | No |
| Forms and submissions | Form builder plugin (contact, quote request) | Labels |
| Globals | Header, footer, contact details, company info | Labels |

**Spec fields on every product** (real columns, used by filters, the wizard and schema.org)

- From the current site: diameter (mm), width (mm), overall height (mm), load capacity (kg), hole diameter (mm), stem diameter (mm), stem length (mm), manufacturer.
- To add, from Kama data or by decoding the product codes: castor type (swivel / fixed / swivel with brake), mounting (top plate / bolt hole / threaded stem), wheel and tread material, bearing type, temperature range.
- Extra specs: an optional list of label, value and unit for anything rare. It's shown on the product page but not filterable.

The product codes (for example MMB, MTB and HCB in "1204 MMB 050") very likely encode wheel and tread type. Decoding them with Kama's catalogue could fill several fields automatically, so this is worth checking first.

**Generated names:** each product gets a readable name per language, built from its fields (for example "Swivel castor with threaded stem, 75 mm, 30 kg"), with the code kept as the SKU. Editors can override any name.

**Upgrade path:** if a future product family needs its own filterable specs, add typed fields for it, or introduce attribute definitions per product type then. Not before.

## Data import and cleaning pipeline

The import pipeline is the largest single piece of phase 1 work. It is a standalone script (TypeScript, run locally) that writes to Payload through its Local API, so the future ERP sync can reuse it.

1. **Collect:** gather every source into one folder: the current site's database export (or a scrape of its product pages), PDFs and Excel files. The database export is the primary source.
2. **Extract:** map database columns directly; for PDFs and Excel files, an LLM outputs JSON matching the product schema, including SKU, values, units and a source reference (file and page).
3. **Normalise:** convert units, map synonyms to enum values ("PU", "poliuretan" and "polyurethane" become one value), and trim text.
4. **Validate:** check ranges and plausibility (for example, a 100 mm wheel rated for 50,000 kg is flagged), required fields and SKU format.
5. **Deduplicate:** merge records by SKU across sources. Conflicting values are kept side by side for review.
6. **Import:** create or update products as drafts with status "needs review". Re-running the import is safe: it matches on SKU.
7. **Review:** editors approve products in batches in the Payload admin. A filtered list view shows flagged products and conflicts.
8. **Assets:** extract product images and datasheets from PDFs where possible, and log the products that have no image.

**Start with one product type end to end** before importing the rest. It shows how clean the database export really is and confirms the spec fields.

The pipeline also produces the first translations (see Multilingual), so each product enters Payload in all four languages.

## Catalogue browsing, filtering and search

Filters and search run on Postgres in phase 1. At 5000 products, facet counts and full-text search are fast enough without a separate search engine. Meilisearch is the upgrade path if search quality becomes a complaint.

**Browsing**

- Two ways in: by product type or by application, then a listing, then a product page.
- Every listing filters on the same spec fields (diameter, load, castor type, mounting, material, ...), plus type, application and brand.
- An "all products" listing with the same filters replaces today's single offer page.
- Mobile: filters open in a bottom sheet with a live result count. Desktop: filters sit in a sidebar.
- Compare up to 4 products side by side (phase 2 if time allows, otherwise phase 3).

**Filter behaviour**

- Filter state lives in the URL (for example `?load_min=200&tread=polyurethane`), so links are shareable and the back button works.
- Facet counts update as filters change. Options with zero results are greyed out.
- Numeric fields (load, diameter) use range inputs. Enums use checkboxes.
- Filtered URLs are `noindex`. Only category pages and selected landing pages (for example "heavy-duty castors") are indexed.

**Search**

- Postgres full-text search with a configuration per language, plus `unaccent` (so "kotac" finds "kotač") and `pg_trgm` for typo tolerance.
- An exact SKU match always ranks first.
- Instant results appear in a dropdown as the user types, with a full results page behind it.

**Product page**

- Images, a spec table (shared fields and category attributes with translated labels and units), datasheet downloads, related products and a "request a quote" button.
- Server-rendered, with all specs in the HTML (see SEO and LLM visibility).

## Castor selection wizard (phase 3)

The wizard asks a few plain questions and turns the answers into filters on the shared fields. It has no logic of its own beyond that mapping, so it stays correct as the catalogue changes.

1. **What are you moving?** Total weight and number of castors. Required load per castor = total ÷ (castors − 1), a common safety rule for uneven floors. The rule must be confirmed with the client.
2. **What floor?** Concrete, tiles, epoxy, outdoor or asphalt, carpet. This maps to suitable tread materials.
3. **Environment?** Indoor or outdoor, temperature, wet or chemical exposure. This maps to temperature range and materials.
4. **Mounting?** Top plate, bolt hole or stem, plus whether a brake is needed.
5. **Results:** a filtered listing, with the answers shown as editable filter chips.

The floor-to-material and environment-to-material mappings are stored in Payload, so the client can tune them without code.

Each wizard result URL is a normal filtered listing, and popular combinations can be turned into indexed landing pages.

## Multilingual

All four languages live on one domain in subfolders, with translated slugs. Translation is done by AI under fixed guardrails.

**URLs and routing**

| Language | Prefix | Example |
| --- | --- | --- |
| Croatian | `/hr/` | `/hr/kotaci/...` |
| English | `/en/` | `/en/castors/...` |
| Slovenian | `/sl/` | `/sl/kolesa/...` |
| German | `/de/` | `/de/lenkrollen/...` |

- Every page carries `hreflang` links to its other language versions, plus `x-default`.
- The root `/` redirects by browser language, falling back to `/hr/`. Crawlers always get a plain 30x to one language, never a page that changes by IP.
- A language switcher keeps the user on the same product or page.
- Payload field-level localization stores all four languages in one record. Croatian is the fallback when a translation is missing.

**AI translation guardrails**

1. **One source language:** decide whether this is HR or EN, depending on which language the client's material is mostly in. Always translate from that source, never from another translation.
2. **Glossary:** a fixed list of technical terms per language (swivel castor, fixed castor, total lock, tread, bearing types, ...) is stored in Payload and injected into every translation prompt.
3. **Specs as data:** attribute labels, units and enum values are translated once, in the attribute definitions. Product pages therefore need very little free-text translation.
4. **Keyword check:** before writing category and landing-page titles, check which terms people actually search for in each market, not only the literal translation.
5. **Review flag:** each translated field has a "needs review" status. Editors can re-run translation per document from the admin.
6. **Spot-check:** if possible, a German or Slovenian customer or distributor skims the homepage and two category pages once.

## SEO and LLM visibility

The site makes every product and guide easy for search engines and LLMs to read. Recommendations from ChatGPT and similar tools also depend on how often the business is mentioned elsewhere, and no one can guarantee them.

**On-site (built in)**

- Server-rendered HTML for every page. Specs sit in real HTML tables, not images or scripts.
- schema.org JSON-LD: `Product` (SKU, brand, specs as `additionalProperty`, image), `Organization`, `BreadcrumbList`, and `FAQPage` where relevant. No `Offer` with prices until the webshop exists.
- One XML sitemap per language, plus an image sitemap. `robots.txt` allows the major AI crawlers (GPTBot, ClaudeBot, PerplexityBot and similar), unless the client objects.
- An `llms.txt` file listing categories, guides and company facts, generated from Payload.
- A unique title and meta description per page in each language, generated from templates and editable in Payload.
- Canonical URLs. Filtered and sorted listings are `noindex` with a canonical tag back to the category.
- Core Web Vitals: optimised images (AVIF/WebP, sized), minimal client JavaScript, and caching through the CDN.

**Content (phase 3, ongoing)**

- Buying guides that answer real questions, such as how to choose a castor for a given load, which tread suits which floor, and swivel vs fixed castors.
- Category pages with a short expert introduction, not only a product grid.
- A clear "About" page with company facts (location, years in business, brands, markets served). LLMs lean on these facts.

**Off-site (client's responsibility, advised)**

- Google Business Profile, industry directories, distributor and partner listings, and reviews.
- Consistent company name, address and description across all of them.

## Migration from the current site and redirects

Every URL on sinkro.hr gets a 301 redirect to its new `/hr/` equivalent. The site is Croatian only, has a handful of content pages and about 7,465 product URLs that follow one pattern, so most redirects can be generated rather than mapped by hand.

1. **Inventory:** crawl the site (`/ponuda?page=1` to `747` lists every product URL) and check Search Console for any other URLs with traffic or links.
2. **Get the data:** ask for a database export of the current site. Fallback: scrape the product pages (specs, type, manufacturer, images).
3. **Map:** content pages map by hand (`/onama`, `/dostava`, `/kontakt`, `/ponuda`). Products map by code: `/proizvod/{id}/{code}` goes to the new product with that SKU. Products dropped from the range go to their category, never to the homepage.
4. **Store:** load the mapping into the Payload Redirects collection, which Next.js middleware reads. Editors can manage redirects after launch.
5. **Launch checks:** a script requests every old URL and confirms a single-hop 301 to a live 200 page. Fix the sitemap reference in `robots.txt` and submit the new sitemaps in Search Console.
6. **After launch:** watch Search Console for 404s and coverage drops for 4 to 8 weeks, and add redirects as they show up.

Keep the old site's database and images archived until the migration is confirmed stable.

## Hosting migration and launch runbook

The move happens in four stages, and only one DNS change touches the live site. Email is separated from the website first, the new site runs on a staging address until it's approved, and the old hosting stays as a fallback for 30 days.

This runbook applies at the start of phase 2. Phase 1 runs on a vercel.app address and changes no DNS records.

**Stage 1: Prepare (any time before launch)**

1. Collect access: cyber\_Folks control panel (hosting, DNS, domain), the old site's database, e-računi API account.
2. Separate email from the website: create `mail.sinkro.hr` pointing to 185.58.73.32, change MX to `mail.sinkro.hr`, update staff mail apps, send test emails both ways. Wait a few days to be sure.
3. Tidy SPF: replace `+a +mx` with explicit IP addresses, and add the transactional email provider. Add DKIM and DMARC records.
4. Optional: move DNS to Cloudflare. Recreate every record there first, compare them line by line, then switch the nameservers at cyber\_Folks. Do this weeks before launch, as its own change.

**Stage 2: Build the new server**

| Step | Route A: self-hosted VPS | Route B: managed (Vercel + Neon) |
| --- | --- | --- |
| Server | Create the VPS (Ubuntu LTS). SSH keys only, firewall open on 22, 80 and 443, automatic security updates | Create the Vercel project and the Neon database. Nothing to harden |
| App | Docker Compose: Next.js/Payload, Postgres, Caddy (automatic HTTPS). Deploy from Git, by CI or Coolify | Connect the Git repo. Every push deploys, every branch gets a preview URL |
| Storage and backups | Media on R2. Nightly Postgres dump to R2, one test restore | Media on R2. Neon backups plus a weekly dump to R2 |
| Staging address | `novi.sinkro.hr` pointing to the VPS, password-protected and `noindex` | Vercel preview URL or `novi.sinkro.hr`, password-protected and `noindex` |

**Stage 3: Fill and approve on staging**

1. Run the import (products, images, translations) and the redirect map.
2. Editors check content and approve product batches. The client signs off the site.
3. Run the redirect test script against staging, and check page speed on mobile.

**Stage 4: Launch (about 1 hour, on a quiet weekday morning)**

1. The day before: confirm the DNS records for the site have a short TTL (they're 300 seconds today).
2. Run a final data sync, then freeze edits on the old site.
3. Change the A record of `sinkro.hr` (and `www`) to the new server. On route B, use the records Vercel gives you.
4. Wait for the certificate to be issued (Caddy or Vercel do it automatically), then test: homepage, a product, a quote request, the contact form, 20 old URLs.
5. Verify the domain in Google Search Console, submit the new sitemaps, and check Google Ads landing pages.
6. Send a test email to and from a Sinkro mailbox to confirm mail wasn't touched.

**Rollback:** point the A record back to 185.58.73.32. With a 300-second TTL, the old site is back within about 5 minutes.

**After launch:** keep the cyber\_Folks plan unchanged for 30 days. Then downgrade it to email only, or move email in a separate step (see Hosting options).

## CMS and editing workflow

Editors work in the Payload admin at `/admin`, inside the same app. The client's staff can find their way around with AI help, so the admin stays standard Payload with clear labels and descriptions, without custom UI.

- **Roles:** Admin (developer, everything), Editor (content, products, redirects), Reviewer (approves imported products and translations).
- **Homepage and pages:** built from reusable blocks (hero, text, product grid, category grid, CTA, FAQ). Editors reorder and fill blocks, but can't break the layout.
- **Products:** edited in a form with the shared fields, plus an extra specs list for rare values.
- **Drafts and preview:** every change can be saved as a draft and previewed on the real site before publishing. Version history allows rollback.
- **Localization:** a language switcher in the admin. Missing translations are flagged in list views.
- **Bulk work:** list views filtered by status ("needs review", "missing image", "missing translation"), with bulk publish.
- **Cache:** publishing a document triggers on-demand revalidation of the affected pages, so changes go live within seconds.
- **Handover:** a short written guide for editors covering the common tasks: edit the homepage, add a product, fix a translation, add a redirect.

## Forms and email

The contact form and the newsletter don't change the stack. Both run in phase 2, and each needs one outside service, for sending email and for managing the mailing list.

**Contact form (and later the quote request)**

- Built with Payload's official form builder plugin. Editors can change fields and labels in each language, and every submission is saved in Payload.
- On submit, Payload emails the business and sends a confirmation to the customer through a transactional email provider (for example Brevo, Resend or Postmark, all with free tiers). Sending email directly from the VPS is not an option, because it lands in spam.
- Spam protection: Cloudflare Turnstile (free, no cookie banner needed) plus a honeypot field and rate limiting.
- GDPR: a consent checkbox linking to the privacy policy, and old submissions deleted after a set period.

**Newsletter**

- Don't build it. Use an EU-friendly service with a free tier, such as Brevo or MailerLite, which handle double opt-in, unsubscribes and campaign editing.
- The site form posts to the provider's API through a small Next.js route handler, so the form matches the site's design and language. Each subscriber is tagged with their language, so campaigns can go out per language.
- Self-hosted alternative if subscriptions must be zero: Listmonk on the same VPS, but it still needs an SMTP provider for sending, and it adds ops work.
- Using one provider (Brevo) for both transactional email and the newsletter keeps it to a single account.

## Webshop readiness

Phases 1 and 2 make no webshop decisions, but they keep four doors open so phase 4 adds features instead of rewriting.

- **SKU is the product key** everywhere: URLs stay slug-based, but imports, quotes and future orders reference the SKU.
- **Price fields exist but stay hidden:** an optional list price, currency and price unit on Products. Hidden in the UI and in schema.org until the client decides to show prices.
- **The quote cart ships in phase 2, with quantities. The same cart becomes the webshop** cart later.
- **No per-customer pricing** keeps checkout simple: one price list, B2B accounts with company details and VAT ID.

Options for phase 4, to decide then: Payload's own ecommerce features with Stripe, or Medusa as a separate commerce backend that reads products by SKU. ERP sync, if the client wants it, reuses the import pipeline.

**Webshop groundwork built in phase 2 (added 6 December 2026)**

The goal is that the webshop becomes a few weeks of work on top of phase 2, not a rebuild. The quote cart is built as an order flow from day one, and the website never issues invoices: e-računi does, as Croatian law requires for B2B (Fiskalizacija 2.0, mandatory B2B eRačun since 1 January 2026).

1. **Commerce model:** use Payload's official ecommerce plugin (products, carts, orders, transactions, customer addresses, Stripe adapter) for the cart from phase 2, with payments switched off. A quote request is an order with status "quote requested". The plugin is still marked beta, so pin its version and test upgrades.
2. **Customers:** a Customers collection from phase 2 with company name, OIB / VAT ID, billing and delivery addresses. Login stays optional at first; quote requests are linked to a customer record. This also prepares "My lists".
3. **Product commerce fields now, hidden until needed:** e-računi product code (the sync key), net price, VAT rate, currency (EUR), sales unit, pack size, minimum order quantity, weight (kg) and package dimensions (cm). Weight and dimensions also drive shipping rules (parcels up to 30 kg and 40×30×30 cm today).
4. **Prices and stock from e-računi:** extend the stock sync to prices, with a "last synced" timestamp. A setting controls whether prices are hidden, shown to logged-in customers only, or public.
5. **Orders to e-računi:** design the order-to-e-računi mapping now (customer, lines, delivery). On checkout, the order is sent to e-računi, which issues the pro-forma (predračun) or invoice and handles fiscalisation. Confirm the exact API methods for this.
6. **Payment, first version:** order and pay by bank transfer against a pro-forma, which is normal for Croatian B2B and needs no payment provider. Card payments come later through Stripe or a local provider (for example CorvusPay or Monri).
7. **EU customers (SL, DE):** validate VAT IDs through VIES and apply reverse charge for B2B sales to other EU countries. Get the client's accountant to confirm the rules.
8. **Legal pages:** terms of sale, delivery and returns, privacy policy. Drafted in phase 2, extended for online ordering.

**Customer-specific prices and discounts (option, decided before the webshop)**

The client said there are no individual price lists today, so this is groundwork only. One price-resolver function decides every price the site shows or stores, so customer pricing can be added later without touching pages, cart or checkout.

- **Source of truth:** e-računi, if the client already keeps partner discounts there. Sync the rules into Payload rather than asking e-računi live, because its API allows about 1 request per second.
- **Rule types:** a price list per customer group (for example Standard, Distributor), a general discount per customer, discounts per brand, product type or product, and quantity tiers (for example 5% off from 10 pieces). Each rule can have start and end dates.
- **Precedence:** a product-specific rule beats a product-type rule, which beats a brand rule, which beats the customer's general discount. The client confirms whether rules stack or only the best one applies.
- **Server-side only:** prices are calculated on the server for every cart change, and each order line stores the price it was sold at.
- **Caching and SEO:** product pages stay the same for everyone and fast to load. A logged-in customer's own price loads as a small personalised element on top, and schema.org shows only the public list price.
- **Phase 2 groundwork:** a "customer group" field on Customers, and the price resolver in place, returning the list price for everyone.

With this in place, the webshop's first version (cart, order, pro-forma by email, e-računi sync) can follow right after phase 2 instead of waiting for phase 4.

## Operations: backups, updates, monitoring, security

Ops needs differ by hosting route. On route B the provider covers most of this table.

| Area | A. Self-hosted | B. Managed |
| --- | --- | --- |
| Database backups | Nightly `pg_dump` to R2, 30-day retention, restore tested once before launch and then quarterly | Neon point-in-time restore, plus a weekly `pg_dump` to R2 as an independent copy |
| Media backups | R2 with versioning (or a nightly sync if stored on disk) | R2 with versioning |
| OS and runtime updates | Unattended security upgrades, monthly Docker image and dependency updates | Dependency updates only |
| Monitoring | Free uptime monitor (for example Uptime Kuma or UptimeRobot), disk and memory alerts, error tracking (Sentry free tier) | Vercel dashboards, uptime monitor, Sentry free tier |
| Security | SSH keys only, firewall open on 80/443 only, Cloudflare in front, Payload admin rate-limited | Cloudflare or Vercel firewall, Payload admin rate-limited |

On both routes:

- Secrets live in environment variables, never in Git.
- A staging environment (a second Compose stack, or Vercel preview deployments) is used to test before production.
- GDPR: a privacy policy, cookie consent only if analytics need it (or cookieless analytics such as Plausible or Umami, self-hosted), and quote form data stored in the EU.

## Open questions and decisions

- [x] Hosting: route A (self-hosted VPS) or route B (Vercel + Neon)? Decided 6 December: route B (Vercel + Neon), accounts owned by Sinkro.
- [x] Source language for translations: HR or EN?

  Decided: Croatian.
- [ ] Spec fields: confirm the list after importing the first product type.
- [ ] Which product type goes first through the import pipeline?
- [ ] Wizard load rule: confirm the safety factor the client uses (total ÷ (castors − 1), or another rule).
- [x] Brand names: does the client sell their own brand, resellers' brands, or both? This affects schema.org and SEO.

  Decided: only other brands (Kama as the main brand, plus Rollyx, Orko, LAG). Sinkro is the seller and exclusive Kama representative in schema.org.
- [x] Analytics: self-hosted cookieless (Umami or Plausible), or Google Analytics with cookie consent?

  Revised 6 December: Umami for cookieless basic stats, plus Google Ads conversion tracking and Microsoft Clarity behind a cookie consent banner (client wants Google Ads and visitor behaviour data).
- [x] Quote requests: email only, or also stored in Payload for follow-up?

  Decided: emailed and saved in Payload.
- [x] Domain: keep the current domain? (Assumed yes, required for the redirects.)

  Decided: keep sinkro.hr.
- [x] Should AI crawlers be allowed in `robots.txt`? (Recommended yes.)

  Decided: allow them.

**New questions from the client requirements**

- [ ] e-računi: which data should come from it (stock only, or also products and prices)? Confirm the available API methods in its test console with the client's account.
- [ ] Out-of-stock products: hide them completely, or keep the page with "currently unavailable, ask for an alternative"? Keeping the page protects Google rankings and Ads landing pages.
- [x] Which Swedish site did the client mean for customer accounts with product lists? Get the link as a reference.

  Answer: Swede-Wheel (swedewheel.com). Its "My lists" sits behind a customer login, so the exact features aren't visible publicly. Ask the client what they've seen it do.
- [ ] Hidrometal: get the link to the page whose quote cart the client likes. Their homepage shows no cart.
- [ ] AI assistant: is a small pay-per-use API cost acceptable?
- [ ] cyber\_Folks: plan is cyber\_UP! (10 GB, unlimited mailboxes). DNS is at cyber\_Folks too. Still to check: current mailbox storage use, and who holds the cyber\_Folks and domain logins. If mail uses well under 2 GB, downgrade to cyber\_IN! after launch; otherwise keep cyber\_UP! for email only.
- [ ] Email: how many mailboxes and aliases does Sinkro use, how much storage, and does the team use Outlook or other Microsoft tools?
- [ ] Webshop: does the client want online ordering soon after launch? Which payment methods (bank transfer on pro-forma only, or cards too)? Does e-računi's API allow creating pro-formas or sales orders?
- [ ] Pricing: does Sinkro give some customers discounts today (per customer, per brand, quantity discounts)? Are they stored in e-računi?
