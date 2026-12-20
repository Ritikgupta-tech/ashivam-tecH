import { useEffect, lazy, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useCustomCursor } from '../hooks/useCursor';
import Navbar from '../components/Navbar/Navbar';
import Hero from '../components/Hero/Hero';
import About from '../components/About/About';
import Stats from '../components/Stats/Stats';
import Services from '../components/Services/Services';
import Solutions from '../components/Solutions/Solutions';
import Footer from '../components/Footer/Footer';
import { updatePageMeta } from '../utils/seo';
import { STATIC_PUBLIC_ROUTES } from '../seo/routeCatalog';
import '../App.css';

const FeaturedWork = lazy(() => import('../components/FeaturedWork/FeaturedWork'));
const WhyAshivam = lazy(() => import('../components/WhyAshivam/WhyAshivam'));
const Process = lazy(() => import('../components/Process/Process'));
const CareersTeaser = lazy(() => import('../components/CareersTeaser/CareersTeaser'));
const Contact = lazy(() => import('../components/Contact/Contact'));

export default function HomePage() {
  useScrollReveal();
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
          <Stats />
          <Services />
          <Solutions />
          <Suspense fallback={<div id="projects" style={{ minHeight: '360px' }} aria-hidden="true" />}>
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
