import { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { useCustomCursor } from '../hooks/useCursor';
import Navbar from '../components/Navbar/Navbar';
import Hero from '../components/Hero/Hero';
import About from '../components/About/About';
import Footer from '../components/Footer/Footer';
import { updatePageMeta } from '../utils/seo';
import { STATIC_PUBLIC_ROUTES } from '../seo/routeCatalog';
import '../App.css';

// Lazy-load all below-the-fold sections and defer mounting until user approaches them
// to keep initial JS execution and mobile TBT minimal.
const Stats = lazy(() => import('../components/Stats/Stats'));
const Services = lazy(() => import('../components/Services/Services'));
const Solutions = lazy(() => import('../components/Solutions/Solutions'));
const FeaturedWork = lazy(() => import('../components/FeaturedWork/FeaturedWork'));
const WhyAshivam = lazy(() => import('../components/WhyAshivam/WhyAshivam'));
const Process = lazy(() => import('../components/Process/Process'));
const CareersTeaser = lazy(() => import('../components/CareersTeaser/CareersTeaser'));
const Contact = lazy(() => import('../components/Contact/Contact'));

export default function HomePage() {
  const { dotRef, ringRef } = useCustomCursor();
  const location = useLocation();
  const sentinelRef = useRef(null);
  const sectionTarget = location.pathname.replace(/^\//, '').toLowerCase() || location.hash.replace(/^#/, '').toLowerCase();
  const [belowFoldReady, setBelowFoldReady] = useState(Boolean(sectionTarget));

  useEffect(() => {
    const homeMeta = STATIC_PUBLIC_ROUTES.find((r) => r.path === '/');
    updatePageMeta({
      title: homeMeta?.title || 'Ashivam Technologies | Software, Web & App Development India',
      description:
        homeMeta?.description ||
        'Ashivam Technologies is a software development company in Agra, India building custom web applications, Android mobile apps, ERP systems, and AI solutions.',
      canonical: 'https://ashivam.com/',
      robots: 'index, follow',
      schema: null,
    });
  }, []);

  useEffect(() => {
    if (belowFoldReady) return undefined;

    const reveal = () => setBelowFoldReady(true);
    window.addEventListener('ashivam:reveal-home', reveal, { once: true });
    window.addEventListener('hashchange', reveal, { once: true });

    let observer;
    if (typeof IntersectionObserver !== 'undefined' && sentinelRef.current) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            reveal();
            observer.disconnect();
          }
        },
        { rootMargin: '420px 0px' }
      );
      observer.observe(sentinelRef.current);
    } else {
      reveal();
    }

    return () => {
      window.removeEventListener('ashivam:reveal-home', reveal);
      window.removeEventListener('hashchange', reveal);
      observer?.disconnect();
    };
  }, [belowFoldReady]);

  useEffect(() => {
    if (!sectionTarget) return undefined;
    setBelowFoldReady(true);
    const timer = setTimeout(() => {
      const el = document.getElementById(sectionTarget);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 180);
    return () => clearTimeout(timer);
  }, [sectionTarget]);

  return (
    <>
      {/* Custom Cursor (desktop only) */}
      <div className="cursor-dot" ref={dotRef} aria-hidden="true" />
      <div className="cursor-ring" ref={ringRef} aria-hidden="true" />

      {/* Persistent background */}
      <div className="page-bg" aria-hidden="true" />

      {/* App */}
      <div className="app">
        <Navbar />
        <main id="main-content">
          <Hero />
          <About />
          <div ref={sentinelRef}>
            {belowFoldReady ? (
              <Suspense fallback={<div id="projects" style={{ minHeight: '420px' }} aria-hidden="true" />}>
                <Stats />
                <Services />
                <Solutions />
                <FeaturedWork />
                <WhyAshivam />
                <Process />
                <CareersTeaser />
                <Contact />
              </Suspense>
            ) : (
              <div id="projects" style={{ minHeight: '360px' }} aria-hidden="true" />
            )}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}
