import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import Contact from '../components/Contact/Contact';
import Footer from '../components/Footer/Footer';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { ArrowRightIcon, ShieldIcon } from '../components/icons';
import { updatePageMeta } from '../utils/seo';
import { SERVICE_PILLARS, STATIC_PUBLIC_ROUTES, buildStaticRouteSchemaGraph } from '../seo/routeCatalog';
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

        <section className="contact-guide" aria-labelledby="contact-guide-heading">
          <div className="container">
            <div className="contact-guide__header">
              <h2 id="contact-guide-heading" className="contact-guide__title">
                What Happens After You Submit an Inquiry
              </h2>
              <p className="contact-guide__intro">
                Every consultation request submitted from this page or sent directly to ashivamtechnologies@gmail.com goes straight to our engineering team in Agra, India for technical feasibility review—never automated sales scripts.
              </p>
            </div>

            <div className="contact-guide__grid">
              <article className="contact-guide__card">
                <h3>1. Scope &amp; Architecture Review</h3>
                <p>
                  We evaluate your goals, target users (web, Android Kotlin mobile, custom ERP, or AI workflows), existing integrations, and deployment constraints so we can recommend practical technologies and realistic delivery milestones.
                </p>
              </article>

              <article className="contact-guide__card">
                <h3>2. Helpful Details to Include</h3>
                <p>
                  Share your primary business workflow, expected user roles (admin, staff, customers), existing systems or databases that need integration, and preferred launch timeframe. Brief summaries work well—detailed documents can follow under NDA.
                </p>
              </article>

              <article className="contact-guide__card">
                <h3>3. Clear Ownership &amp; Support</h3>
                <p>
                  All bespoke client codebases, database schemas, and documentation are delivered with 100% client IP ownership upon agreed milestones under our{' '}
                  <Link to="/terms-of-service">Terms of Service</Link>, backed by automated testing, our{' '}
                  <Link to="/security">Security Architecture</Link>, and strict data handling defined in our{' '}
                  <Link to="/privacy-policy">Privacy Policy</Link>.
                </p>
              </article>
            </div>

            <div className="contact-guide__links" aria-label="Explore core engineering services">
              {SERVICE_PILLARS.map((svc) => (
                <Link key={svc.slug} to={`/services/${svc.slug}`} className="contact-guide__link">
                  {svc.shortName}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
