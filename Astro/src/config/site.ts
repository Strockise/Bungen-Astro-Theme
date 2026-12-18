/** Site-wide settings: name and SEO defaults. */
export const site = {
  name: 'Bungen',
  /** Title of the home page. Other pages use "<Page> || Bungen Astro Theme". */
  title: 'Bungen - Creative Agency Astro Theme',
  /** Suffix of every other page title. */
  titleSuffix: 'Bungen Astro Theme',
  description:
    'Bungen is a modern Astro agency theme built for marketing strategy, branding, design, and development agencies to present services and attract clients.',
  /** Default social share image (1200x630), served from /public. */
  ogImage: '/images/open-graph-image-1200x630-5.png',
  lang: 'en',
};

/** "About" -> "About || Bungen Astro Theme" */
export const pageTitle = (name: string) => `${name} || ${site.titleSuffix}`;
