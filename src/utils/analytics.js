/**
 * ASHIVAM TECHNOLOGIES — CLIENT TELEMETRY & CONVERSION ANALYTICS
 * Privacy-respecting conversion tracking for project inquiries, CTA clicks, and service interactions.
 * Integrates safely with Google Analytics 4 (gtag) when VITE_GA_ID is configured in environment.
 */

const IS_BROWSER = typeof window !== 'undefined' && typeof document !== 'undefined';
const IS_DEV = import.meta.env?.DEV;

const NON_TRACKED_PREFIXES = [
  '/admin',
  '/employee',
  '/employee-login',
  '/activate-account',
  '/forgot-password',
  '/reset-password',
];

export function isTrackablePublicPath(pathname) {
  if (!pathname || typeof pathname !== 'string') return true;
  return !NON_TRACKED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function isProductionAnalyticsHost(hostname) {
  if (!hostname || typeof hostname !== 'string') return false;
  const clean = hostname.trim().toLowerCase();
  return clean === 'ashivam.com' || clean === 'www.ashivam.com';
}

/**
 * Initializes Google Analytics 4 (gtag.js) script dynamically if VITE_GA_ID is provided
 * on the canonical production host (preventing localhost/CI/preview mirrors from polluting GA4).
 */
export function initAnalytics() {
  if (!IS_BROWSER) return false;
  if (!isProductionAnalyticsHost(window.location?.hostname)) {
    return false;
  }

  const gaId = import.meta.env?.VITE_GA_ID;
  if (!gaId || typeof gaId !== 'string' || !/^G-[A-Za-z0-9]+$/.test(gaId.trim())) {
    return false;
  }

  const cleanId = gaId.trim();

  // Initialize queued gtag function synchronously so early page_view & clicks are captured,
  // while deferring external gtag.js network load until browser idle to keep LCP/TBT optimal.
  if (!window.__ashivamGaInitialized) {
    window.__ashivamGaInitialized = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;

    gtag('js', new Date());
    gtag('config', cleanId, {
      send_page_view: false, // SPA explicitly tracks page views
    });

    const injectGtagScript = () => {
      if (document.getElementById('ga4-gtag-script')) return;
      const script = document.createElement('script');
      script.id = 'ga4-gtag-script';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cleanId)}`;
      document.head.appendChild(script);
    };

    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(injectGtagScript, { timeout: 1500 });
    } else {
      window.setTimeout(injectGtagScript, 1200);
    }
  }

  return true;
}

// Automatically attempt initialization in browser runtime
if (IS_BROWSER) {
  initAnalytics();
}

/**
 * Dispatches an analytics event to GA4 (gtag) and dev console.
 */
export function trackEvent(eventName, properties = {}) {
  if (!IS_BROWSER) return;
  const currentPath = window.location.pathname;
  if (!isTrackablePublicPath(currentPath)) return;

  const payload = {
    ...properties,
    timestamp: new Date().toISOString(),
    path: currentPath,
    transport_type: 'beacon',
  };

  // Google Analytics 4 (gtag) dispatch
  if (typeof window.gtag === 'function') {
    try {
      window.gtag('event', eventName, payload);
    } catch {
      // Ignore dispatch failures
    }
  }

  // Custom dev logging for verification without spamming prod
  if (IS_DEV) {
    console.info(`[Analytics Event] ${eventName}:`, payload);
  }
}

export function trackPageView(path) {
  const targetPath = path || (IS_BROWSER ? window.location.pathname : '/');
  if (!isTrackablePublicPath(targetPath)) return;
  trackEvent('page_view', {
    page_path: targetPath,
    page_location: IS_BROWSER ? window.location.href : undefined,
    page_title: IS_BROWSER ? document.title : undefined,
  });
}

export function trackInquiryStart(formType = 'project_consultation') {
  trackEvent('inquiry_started', { form_type: formType });
}

export function trackInquirySubmit(projectType, budget) {
  const normalizedType = projectType || 'unspecified';
  const normalizedBudget = budget || 'unspecified';
  trackEvent('inquiry_submitted', {
    project_type: normalizedType,
    budget_range: normalizedBudget,
  });
  // Recommended GA4 standard conversion event for native lead acquisition reports
  trackEvent('generate_lead', {
    currency: 'INR',
    project_type: normalizedType,
    budget_range: normalizedBudget,
  });
}

export function trackCtaClick(label, destination) {
  trackEvent('cta_click', {
    cta_label: label,
    destination: destination,
  });
}

export function trackProjectCtaClick(label, destination, context = 'project_section') {
  trackEvent('project_cta_click', {
    cta_label: label,
    destination,
    context,
  });
}

export function trackServiceView(serviceSlug, serviceName) {
  trackEvent('view_service', {
    service_slug: serviceSlug,
    service_name: serviceName,
  });
}

export function trackCaseStudyView(projectSlug, projectName) {
  trackEvent('view_case_study', {
    project_slug: projectSlug,
    project_name: projectName,
  });
}

export function trackContactClick(channel = 'email', source = 'site_link') {
  trackEvent('contact_click', { channel, source });
}

export function trackEmailClick(source = 'site_link') {
  trackEvent('email_click', { source });
  trackContactClick('email', source);
}

export function trackPhoneClick(source = 'site_link') {
  trackEvent('phone_click', { source });
  trackContactClick('phone', source);
}
