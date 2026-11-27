import { BRAND } from './brand';

const SITE_NAME = BRAND.name;

const DEFAULT_META = {
  title: `${SITE_NAME} | Trading Education & Software`,
  description:
    `${SITE_NAME} (${BRAND.legalName}) offers online trading education and TradingView software. Based in Gurugram, India.`,
};

// Public pages. Add a route here to give it its own title and description.
const PUBLIC_META = {
  '/': DEFAULT_META,
  '/courses': {
    title: `Courses | ${SITE_NAME}`,
    description: 'Online trading and market education courses from Digi Wealth. Learn at your own pace.',
  },
  '/software': {
    title: `Trading Software | ${SITE_NAME}`,
    description: 'TradingView indicator software from Digi Wealth, with plans and setup support.',
  },
  '/blog': {
    title: `Blog | ${SITE_NAME}`,
    description: 'Educational articles on market structure, technical analysis and risk management from Digi Wealth.',
  },
  '/about': {
    title: `About Us | ${SITE_NAME}`,
    description: `About ${SITE_NAME}, the education and software business of ${BRAND.legalName}.`,
  },
  '/contact': {
    title: `Contact | ${SITE_NAME}`,
    description: `Contact ${SITE_NAME} by email, WhatsApp or Telegram. Office in Gurugram, India.`,
  },
  '/faq': {
    title: `FAQ | ${SITE_NAME}`,
    description: 'Answers to common questions about Digi Wealth courses, software, access and payments.',
  },
  '/privacy-policy': { title: `Privacy Policy | ${SITE_NAME}`, description: `Privacy policy for ${SITE_NAME}.` },
  '/terms-of-service': { title: `Terms of Service | ${SITE_NAME}`, description: `Terms of service for ${SITE_NAME}.` },
  '/refund-policy': { title: `Purchase & Access Policy | ${SITE_NAME}`, description: `Purchase, access and refund policy for ${SITE_NAME}.` },
};

// Pages that must not appear in search results
const NOINDEX_PREFIXES = [
  '/admin',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/my-courses',
  '/checkout',
  '/thank-you',
  '/software/activate',
];

const KNOWN_DYNAMIC_PREFIXES = ['/blog/', '/course/', '/software/'];

function isKnownRoute(pathname) {
  return Boolean(PUBLIC_META[pathname]) || KNOWN_DYNAMIC_PREFIXES.some((p) => pathname.startsWith(p));
}

/** Private pages and unknown URLs stay out of search results. */
function isNoindex(pathname) {
  if (NOINDEX_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return true;
  return !isKnownRoute(pathname);
}

function metaFor(pathname) {
  if (PUBLIC_META[pathname]) return PUBLIC_META[pathname];
  if (pathname.startsWith('/blog/')) {
    return { title: `Article | ${SITE_NAME}`, description: 'Educational article from Digi Wealth.' };
  }
  if (pathname.startsWith('/course/')) {
    return { title: `Course | ${SITE_NAME}`, description: 'Course details, syllabus and enrollment from Digi Wealth.' };
  }
  if (pathname.startsWith('/software/')) {
    return { title: `Software | ${SITE_NAME}`, description: 'TradingView software plans from Digi Wealth.' };
  }
  return DEFAULT_META;
}

function setMeta(selector, create, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(el.tagName === 'LINK' ? 'href' : 'content', content);
}

/** Apply title, description, canonical and robots for the current route. */
export function applyPageMeta(pathname) {
  if (typeof document === 'undefined') return;

  const { title, description } = metaFor(pathname);
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  const canonical = `${BRAND.website}${path}`;

  document.title = title;
  setMeta('meta[name="description"]', () => {
    const m = document.createElement('meta');
    m.setAttribute('name', 'description');
    return m;
  }, description);
  setMeta('meta[property="og:title"]', () => {
    const m = document.createElement('meta');
    m.setAttribute('property', 'og:title');
    return m;
  }, title);
  setMeta('meta[property="og:description"]', () => {
    const m = document.createElement('meta');
    m.setAttribute('property', 'og:description');
    return m;
  }, description);
  setMeta('meta[property="og:url"]', () => {
    const m = document.createElement('meta');
    m.setAttribute('property', 'og:url');
    return m;
  }, canonical);
  setMeta('link[rel="canonical"]', () => {
    const l = document.createElement('link');
    l.setAttribute('rel', 'canonical');
    return l;
  }, canonical);

  const robots = isNoindex(pathname) ? 'noindex, nofollow' : 'index, follow';
  setMeta('meta[name="robots"]', () => {
    const m = document.createElement('meta');
    m.setAttribute('name', 'robots');
    return m;
  }, robots);
}

export { isNoindex };
