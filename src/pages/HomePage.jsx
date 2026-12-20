import { useEffect, lazy, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { useCustomCursor } from '../hooks/useCursor';
import Navbar from '../components/Navbar/Navbar';
import Hero from '../components/Hero/Hero';
import About from '../components/About/About';
import Footer from '../components/Footer/Footer';
import { updatePageMeta } from '../utils/seo';
import { STATIC_PUBLIC_ROUTES } from '../seo/routeCatalog';
import '../App.css';

// Lazy-load all below-the-fold sections so first paint only ships Navbar + Hero + About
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

    const sectionName = location.pathname.replace(/^\//, '').toLowerCase();
    if (sectionName) {
      const el = document.getElementById(sectionName);
      if (el) {
        const timer = setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, [location.pathname]);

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
        </main>
        <Footer />
      </div>
    </>
  );
}
