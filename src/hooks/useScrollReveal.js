import { useEffect, useRef } from 'react';

/**
 * Triggers scroll reveal animations using Intersection Observer.
 * Adds 'is-visible' class to elements with 'reveal' class when they enter viewport.
 */
export function useScrollReveal(options = {}) {
  const { threshold = 0.02, rootMargin = '0px 0px 180px 0px' } = options;

  useEffect(() => {
    if (typeof document === 'undefined') return;

    // Enable reveal animation mode
    document.documentElement.classList.add('has-scroll-reveal');

    const updateVisibility = () => {
      const elements = document.querySelectorAll('.reveal:not(.is-visible)');
      if (elements.length === 0) return;

      const windowHeight = window.innerHeight || document.documentElement.clientHeight;
      const toReveal = [];

      // Batch geometry reads before DOM class writes to prevent forced synchronous reflow
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= windowHeight + 120 && rect.bottom >= -50) {
          toReveal.push(el);
        }
      });

      toReveal.forEach((el) => {
        el.classList.add('is-visible');
      });
    };

    let visibilityRaf = 0;
    const scheduleVisibilityCheck = () => {
      if (!visibilityRaf) {
        visibilityRaf = requestAnimationFrame(() => {
          visibilityRaf = 0;
          updateVisibility();
        });
      }
    };

    // Run initial visibility check after the first layout frame to avoid forced synchronous reflow
    scheduleVisibilityCheck();

    if (!('IntersectionObserver' in window)) {
      // Fallback for environments without IntersectionObserver
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin }
    );

    const observePending = () => {
      document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
        observer.observe(el);
      });
    };

    observePending();

    // Safety fallback: ensure no element remains invisible due to delayed render or observer mismatch
    const fallbackTimer = setTimeout(() => {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    }, 220);

    // Watch for dynamically added DOM elements (tab filters, async jobs, etc.)
    const mutationObserver = new MutationObserver(() => {
      observePending();
      scheduleVisibilityCheck();
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('scroll', scheduleVisibilityCheck, { passive: true });
    window.addEventListener('resize', scheduleVisibilityCheck, { passive: true });

    return () => {
      if (visibilityRaf) cancelAnimationFrame(visibilityRaf);
      clearTimeout(fallbackTimer);
      window.removeEventListener('scroll', scheduleVisibilityCheck);
      window.removeEventListener('resize', scheduleVisibilityCheck);
      observer.disconnect();
      mutationObserver.disconnect();
      document.documentElement.classList.remove('has-scroll-reveal');
    };
  }, [threshold, rootMargin]);
}

/**
 * Returns a ref and attaches Intersection Observer to trigger reveal.
 */
export function useRevealRef(options = {}) {
  const ref = useRef(null);
  const { threshold = 0.1, once = true } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible');
          if (once) observer.unobserve(el);
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, once]);

  return ref;
}
