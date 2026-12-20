import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import Contact from '../components/Contact/Contact';
import Footer from '../components/Footer/Footer';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { ArrowRightIcon, ShieldIcon } from '../components/icons';
import { updatePageMeta } from '../utils/seo';
import { STATIC_PUBLIC_ROUTES, buildStaticRouteSchemaGraph } from '../seo/routeCatalog';
import { trackEmailClick } from '../utils/analytics';
import './ContactPage.css';

export default function ContactPage() {
  useScrollReveal();

  useEffect(() => {
    window.scrollTo(0, 0);
    const meta = STATIC_PUBLIC_ROUTES.find((r) => r.path === '/contact');
    updatePageMeta({
      title: meta?.title || 'Contact Ashivam Technologies | Software Project Consultation',
      description:
        meta?.description ||
        'Discuss custom software engineering, web platforms, ERP systems, mobile apps, or AI workflows directly with the Ashivam Technologies engineering team.',
      canonical: 'https://ashivam.com/contact',
      robots: 'index, follow',
      schema: buildStaticRouteSchemaGraph(meta),
    });
  }, []);

  return (
    <div className="contact-page">
      <Navbar />

      <main className="contact-page__main" id="main-content">
        <section className="contact-page__hero" aria-labelledby="contact-page-heading">
          <div className="container">
            <div className="contact-page__hero-inner">
              <span className="contact-page__eyebrow">
                <ShieldIcon size={13} />
                <span>Engineering Consultation</span>
              </span>
              <h1 id="contact-page-heading" className="contact-page__title">
                Have a Complex Idea?{' '}
                <span className="gradient-text-gold">Let&apos;s Engineer It</span>
              </h1>
              <p className="contact-page__subtitle">
                Share your product goals, architecture requirements, or legacy modernization scope. Our engineering team responds directly via{' '}
                <a
                  href="mailto:ashivamtechnologies@gmail.com"
                  className="contact-page__inline-mail"
                  onClick={() => trackEmailClick('contact_hero')}
                >
                  ashivamtechnologies@gmail.com
                </a>.
              </p>
              <div className="contact-page__quick-links">
                <Link to="/solutions#projects" className="btn btn-outline">
                  <span>Inspect Verified Portfolio</span>
                  <ArrowRightIcon size={14} />
                </Link>
                <Link to="/industries" className="btn btn-secondary">
                  <span>Browse Industry Domains</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <Contact compact={true} />
      </main>

      <Footer />
    </div>
  );
}
