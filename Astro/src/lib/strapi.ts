/**
 * Strapi data layer for the two CMS collections: Project and Blog Post.
 *
 * - With `STRAPI_URL` set, every build reads published entries from the Strapi REST API.
 * - Without it, the build uses the snapshot in `src/data/cms/` (written by `npm run sync`),
 *   so the theme builds and deploys anywhere, even when no Strapi server is reachable.
 *
 * Both collections are listed newest entry first, the order the original template used.
 */
import blogSnapshot from '../data/cms/blog-posts.json';
import projectSnapshot from '../data/cms/projects.json';
import type { BlockNode } from './blocks';

export interface StrapiImageFormat {
  url: string;
  width: number;
  height: number;
}

export interface StrapiImage {
  url: string;
  alternativeText?: string | null;
  width?: number | null;
  height?: number | null;
  formats?: Partial<Record<'thumbnail' | 'small' | 'medium' | 'large', StrapiImageFormat | null>> | null;
}

interface Entry {
  documentId: string;
  slug: string;
  createdAt?: string;
  metaDescription?: string | null;
}

export interface Project extends Entry {
  name: string;
  category?: string | null;
  year?: string | null;
  client?: string | null;
  location?: string | null;
  /** Small image used in the home page project stack. */
  cardImage?: StrapiImage | null;
  /** Image used on the /project list. */
  thumbnail?: StrapiImage | null;
  /** Large image at the top of the detail page. */
  mainImage?: StrapiImage | null;
  content?: BlockNode[] | null;
  detailImage?: StrapiImage | null;
  gallery?: StrapiImage[] | null;
  wideImage?: StrapiImage | null;
  contentAfterImages?: BlockNode[] | null;
}

export interface BlogPost extends Entry {
  title: string;
  thumbnail?: StrapiImage | null;
  mainImage?: StrapiImage | null;
  publishDate: string;
  author?: string | null;
  category?: string | null;
  readTime?: string | null;
  tags?: string | null;
  content?: BlockNode[] | null;
  contentImages?: StrapiImage[] | null;
  contentAfterImages?: BlockNode[] | null;
}

const STRAPI_URL = (import.meta.env.STRAPI_URL ?? '').replace(/\/+$/, '');
const STRAPI_API_TOKEN = import.meta.env.STRAPI_API_TOKEN ?? '';
const PAGE_SIZE = 100;

/** Media fields to populate per collection (Strapi 5 populates nothing by default). */
export const MEDIA_FIELDS: Record<string, string[]> = {
  projects: ['cardImage', 'thumbnail', 'mainImage', 'detailImage', 'gallery', 'wideImage'],
  'blog-posts': ['thumbnail', 'mainImage', 'contentImages'],
};

/** Strapi's local upload provider returns site-relative URLs; make them absolute. */
function absoluteMedia(image: StrapiImage | null | undefined): StrapiImage | null {
  if (!image?.url) return null;
  const abs = (url: string) => (url.startsWith('/') ? `${STRAPI_URL}${url}` : url);
  const formats = image.formats
    ? Object.fromEntries(Object.entries(image.formats).map(([key, f]) => [key, f && { ...f, url: abs(f.url) }]))
    : null;
  return { ...image, url: abs(image.url), formats };
}

async function fetchCollection<T extends Entry>(collection: string): Promise<T[]> {
  const entries: T[] = [];
  let page = 1;
  let pageCount = 1;
  do {
    const url = new URL(`/api/${collection}`, STRAPI_URL);
    for (const field of MEDIA_FIELDS[collection]) url.searchParams.set(`populate[${field}]`, 'true');
    url.searchParams.set('sort[0]', 'createdAt:desc');
    url.searchParams.set('pagination[page]', String(page));
    url.searchParams.set('pagination[pageSize]', String(PAGE_SIZE));
    const response = await fetch(url, {
      headers: STRAPI_API_TOKEN ? { Authorization: `Bearer ${STRAPI_API_TOKEN}` } : {},
    });
    if (!response.ok) {
      throw new Error(
        `Strapi request failed (${response.status} ${response.statusText}) for ${url.pathname}. Check STRAPI_URL and STRAPI_API_TOKEN.`,
      );
    }
    const body = (await response.json()) as { data: T[]; meta: { pagination: { pageCount: number } } };
    entries.push(...body.data);
    pageCount = body.meta.pagination.pageCount;
    page += 1;
  } while (page <= pageCount);

  return entries.map((entry) => {
    const copy: Record<string, unknown> = { ...entry };
    for (const field of MEDIA_FIELDS[collection]) {
      const value = copy[field];
      copy[field] = Array.isArray(value)
        ? value.map((image) => absoluteMedia(image)).filter(Boolean)
        : absoluteMedia(value as StrapiImage | null);
    }
    return copy as unknown as T;
  });
}

const time = (value?: string | null) => (value ? Date.parse(value) : 0);
const newestFirst = (a: Entry, b: Entry) => time(b.createdAt) - time(a.createdAt);

const cache = new Map<string, Promise<unknown[]>>();

function load<T extends Entry>(collection: string, snapshot: unknown): Promise<T[]> {
  if (!cache.has(collection)) {
    const source = STRAPI_URL ? fetchCollection<T>(collection) : Promise.resolve([...(snapshot as T[])]);
    cache.set(collection, source.then((entries) => entries.sort(newestFirst)));
  }
  return cache.get(collection) as Promise<T[]>;
}

export const getProjects = () => load<Project>('projects', projectSnapshot);
export const getBlogPosts = () => load<BlogPost>('blog-posts', blogSnapshot);

/** "October 19, 2025", the date format the template uses. */
export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

/** `srcset` from the responsive formats Strapi generates (empty when there are none). */
export function srcset(image: StrapiImage | null | undefined): string | undefined {
  if (!image?.formats) return undefined;
  const sizes = Object.values(image.formats)
    .filter((f): f is StrapiImageFormat => Boolean(f?.url && f.width))
    .sort((a, b) => a.width - b.width)
    .map((f) => `${f.url} ${f.width}w`);
  if (!sizes.length) return undefined;
  if (image.width) sizes.push(`${image.url} ${image.width}w`);
  return sizes.join(', ');
}

export const projectUrl = (project: Pick<Project, 'slug'>) => `/project/${project.slug}`;
export const blogPostUrl = (post: Pick<BlogPost, 'slug'>) => `/blog-post/${post.slug}`;
