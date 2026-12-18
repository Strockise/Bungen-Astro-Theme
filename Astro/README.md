# Bungen: Creative Agency Astro Theme

**Live demo:** https://bungen-astro-theme.vercel.app · **Repository:** https://github.com/Strockise/Bungen-Astro-Theme

A theme for marketing, branding, design and development agencies, built with [Astro](https://astro.build).
Projects and blog posts are managed in [Strapi](https://strapi.io).

## Pages

| Route | Page |
| --- | --- |
| `/` | Home |
| `/about` | About |
| `/service` | Services |
| `/project`, `/project/[slug]` | Projects and project details (CMS) |
| `/pricing` | Pricing |
| `/blog`, `/blog-post/[slug]` | Blog and blog posts (CMS) |
| `/contact` | Contact form |
| `/faqs` | FAQs |
| `/early-access` | Early access sign-up |
| `/privacy-policy`, `/terms-conditions` | Legal pages |
| `/style-guide`, `/licenses`, `/changelog` | Template pages |
| `/401`, `404` | Password page, not found |

## Quick start

Requires Node.js 22.12 or newer.

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serve dist/
```

The theme builds without a CMS: it reads the snapshot in `src/data/cms/` (media in `public/cms/`).
Connect Strapi when you want to edit the content.

## Content with Strapi

The companion Strapi project (`../Strapi`) has two collection types:

| Collection | Used on |
| --- | --- |
| **Project** | Home project stack (six newest), `/project`, `/project/[slug]` |
| **Blog Post** | Home (four newest), `/blog`, `/blog-post/[slug]` and its "more posts" list (four newest, without the current post) |

Both are listed newest entry first. Only published entries appear on the site. Fields are listed in
`../Strapi/README.md`.

### Connect

1. Start Strapi (see `../Strapi/README.md`) and load the demo content with `npm run seed` there.
2. Copy `.env.example` to `.env` and set `STRAPI_URL` (for example `http://localhost:1337`).
3. `npm run dev` or `npm run build`: the content is read from Strapi once per build, and once per
   dev-server start (restart `npm run dev` to see new edits).

The Strapi project gives the Public role read-only access to both collections, so no token is
needed. If you lock that down, create a read-only API token and set `STRAPI_API_TOKEN`.

### Snapshot

`npm run sync` saves the current Strapi content to `src/data/cms/*.json` and its images (with the
responsive sizes Strapi generates) to `public/cms/`. With `STRAPI_URL` unset, builds use that
snapshot, so you can deploy the site without a public Strapi server.

### Rebuild on publish

The site is static: content changes appear after the next build. In production, add a Strapi
webhook (Settings → Webhooks, events *Entry publish / unpublish / delete*) that calls your host's
deploy hook (on Vercel: Project → Settings → Git → Deploy Hooks).

## Customise

- **Site name and SEO defaults**: `src/config/site.ts`
- **Pages**: `src/pages/`, built from sections in `src/components/sections/<page>/`
  (sections used on several pages are in `src/components/sections/shared/`)
- **Header and footer**: `src/components/Navbar.astro`, `src/components/Footer.astro`
- **CMS cards**: `src/components/cms/`
- **Layout** (head, SEO tags, scripts): `src/layouts/BaseLayout.astro`
- **Styles**: `src/styles/` (`bungen.css` holds the theme's design tokens and components)
- **Animations and widgets** (navigation menu, FAQ accordions, testimonial slider, scroll and hover
  animations): `public/js/site.js`. Each page passes its `pageId` to the layout, which selects that
  page's animations; elements are matched by their `data-w-id` attribute.
- **Images and videos**: `public/images/`, `public/videos/`

### Forms

The contact and early access forms are handled by `src/scripts/forms.ts`. Without an `action` they
show the success message (demo mode). To receive submissions, set the form's `action` attribute to
your form endpoint (Formspree, Basin, your own API) in
`src/components/sections/contact/Contact.astro` and `src/components/sections/early-access/Authentication.astro`.

The `/401` page is a design for a password-protected area. A static site cannot check passwords: use
your host's protection (for example Vercel Password Protection) for real private pages.

## Deploy

### Vercel

1. Import the repository. If it also contains the Strapi project, set **Root Directory** to `Astro`.
2. Framework preset: Astro (build `npm run build`, output `dist`).
3. Optional environment variables: `STRAPI_URL`, `STRAPI_API_TOKEN`, `SITE_URL`.

Any static host works the same way: run `npm run build` and serve `dist/`.

## Scripts

| Command | Action |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the build |
| `npm run sync` | Save Strapi content and media as the local snapshot |
| `npm run check:fingerprints` | After a build: check the output is detected as Astro only |

## Credits

Fonts (Inter Tight, Droid Serif) load from Google Fonts. Icons from Hugeicons, images from Lummi and
the hero video from Pexels: see `/licenses`. Images are for demo use only: replace them with your own
before publishing.
