/**
 * ASHIVAM TECHNOLOGIES — DYNAMIC CLIENT-SIDE SEO & METADATA MANAGER
 * Updates <title>, <meta name="description">, canonical <link>, and Open Graph tags per route.
 */

const resolveDefaultOgImage = () => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/logo-symbol.png`;
  }
  return 'https://ashivam.com/logo-symbol.png';
};

export function updatePageMeta({
  title,
  description,
  canonical,
  ogImage = resolveDefaultOgImage(),
  ogType = 'website',
  robots,
  schema = null,
}) {
  if (typeof document === 'undefined') return;

  // Title
  if (title) {
    document.title = title;
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', title);
  }

  // Description
  if (description) {
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', description);
  }

  // Canonical URL & OG URL
  if (canonical === null) {
    const existingCan = document.querySelector('link[rel="canonical"]');
    if (existingCan) existingCan.remove();
  } else if (canonical) {
    let linkCan = document.querySelector('link[rel="canonical"]');
    if (!linkCan) {
      linkCan = document.createElement('link');
      linkCan.rel = 'canonical';
      document.head.appendChild(linkCan);
    }
    linkCan.setAttribute('href', canonical);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', canonical);
  }

  // Robots directive
  if (robots) {
    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.name = 'robots';
      document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute('content', robots);
  }

  // Image
  if (ogImage) {
    const ogImg = document.querySelector('meta[property="og:image"]');
    if (ogImg) ogImg.setAttribute('content', ogImage);
    const twImg = document.querySelector('meta[name="twitter:image"]');
    if (twImg) twImg.setAttribute('content', ogImage);
  }

  // Type
  if (ogType) {
    const ogTp = document.querySelector('meta[property="og:type"]');
    if (ogTp) ogTp.setAttribute('content', ogType);
  }

  // Route-specific JSON-LD schema
  const existingRouteSchema = document.getElementById('ashivam-route-schema');
  if (schema) {
    const scriptEl = existingRouteSchema || document.createElement('script');
    scriptEl.id = 'ashivam-route-schema';
    scriptEl.type = 'application/ld+json';
    scriptEl.textContent = JSON.stringify(schema);
    if (!existingRouteSchema) {
      document.head.appendChild(scriptEl);
    }
  } else if (existingRouteSchema) {
    existingRouteSchema.remove();
  }
}
