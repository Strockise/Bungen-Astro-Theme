# Bungen: Strapi CMS

The content backend for the Bungen Astro theme: **Project** and **Blog Post** collections
(Strapi 5, SQLite by default).

## Setup

Requires Node.js 22 or newer.

```sh
npm install
cp .env.example .env     # then replace every "tobemodified" value with a random secret
npm run develop          # admin panel: http://localhost:1337/admin
```

Generate secrets with `node -e "console.log(require('crypto').randomBytes(16).toString('base64'))"`
(`APP_KEYS` takes two or more, comma separated).

On first start, create your administrator in the admin panel. On every start the project gives the
Public role read-only access (`find`, `findOne`) to both collections, so the Astro site can read
published content without a token (see `src/index.ts`).

## Demo content

```sh
# Settings → Administration Panel → Admin Tokens → Create new Admin Token, with access to
# Project, Blog Post and the Media Library, then:
STRAPI_ADMIN_TOKEN=<token> npm run seed
```

`scripts/seed.mjs` loads the theme's demo content from `seed/` (6 projects, 16 blog posts): it
uploads the images to the Media Library, then creates and publishes each entry through the
Strapi MCP server. Entries whose slug already exists are skipped, so it is safe to run again.
Set `STRAPI_URL` if Strapi is not on `http://localhost:<PORT>`.

## Content types

No relations are needed: categories, tags and authors are plain text, as in the original template.

**Project** (`/api/projects`)

| Field | Type | Shown |
| --- | --- | --- |
| `name` | text, required | Card and detail title |
| `slug` | UID from `name` | URL: `/project/<slug>` |
| `category`, `year` | text | Cards and detail info |
| `client`, `location` | text | Detail info |
| `cardImage` | image, required | Home page project stack |
| `thumbnail` | image, required | `/project` list |
| `mainImage` | image, required | Top of the detail page, social image |
| `content` | rich text (blocks) | Detail text above the images |
| `detailImage` | image | First detail image |
| `gallery` | images (several) | Image grid |
| `wideImage` | image | Wide image after the grid |
| `contentAfterImages` | rich text (blocks) | Detail text below the images |
| `metaDescription` | text | Search description (falls back to the start of `content`) |

**Blog Post** (`/api/blog-posts`)

| Field | Type | Shown |
| --- | --- | --- |
| `title` | text, required | Card and post title |
| `slug` | UID from `title` | URL: `/blog-post/<slug>` |
| `thumbnail` | image, required | Blog cards |
| `mainImage` | image, required | Top of the post, social image |
| `publishDate` | date, required | Cards and post info ("October 19, 2025") |
| `author`, `category`, `readTime`, `tags` | text | Post info |
| `content` | rich text (blocks) | Text above the images |
| `contentImages` | images (several) | Images between the two text blocks |
| `contentAfterImages` | rich text (blocks) | Text below the images |
| `metaDescription` | text | Search description (falls back to the start of `content`) |

Both use Draft & Publish: only published entries appear on the site. Both are listed newest entry
first: the home page shows the six newest projects and the four newest posts.

## Strapi MCP server

The [Strapi MCP server](https://docs.strapi.io/cms/features/strapi-mcp-server) is enabled
(`mcp.enabled` in `config/server.ts`, turn it off with `MCP_ENABLED=false`). AI tools can read and
edit the content at `POST /mcp` (Streamable HTTP), authenticated with an Admin token. For Claude Code:

```sh
claude mcp add strapi-mcp --transport http http://localhost:1337/mcp -H "Authorization: Bearer <ADMIN_TOKEN>"
```

The token's permissions decide which tools are available: `list_project`, `get_project`,
`create_project`, `update_project`, `publish_project` (and the same for `blog-post`), plus the
`media_*` tools. `update_*` validates required fields like `create_*` does, so send the entry's
`name`/`title`, `slug` and required images (their Media Library ids, as `get_*` returns them) along
with the fields you change; fields you leave out keep their values. The MCP server cannot upload files or change content types: upload images in the
Media Library (or with the Upload API, as the seed script does) and edit content types in the
Content-Type Builder.

## Deploy

Any Node host works: Strapi Cloud, Railway, Render, a VPS. For production:

- set `NODE_ENV=production`, the secrets from `.env.example`, and `PUBLIC_URL` (the public URL of the server);
- use PostgreSQL or MySQL (`DATABASE_CLIENT` and the `DATABASE_*` variables) and a persistent upload
  provider (S3, Cloudinary…), since most hosts wipe the local disk on redeploy;
- `npm run build` then `npm run start`.

Then set `STRAPI_URL` in the Astro project, and add a webhook (Settings → Webhooks) to your site's
deploy hook so publishing an entry rebuilds the site.
