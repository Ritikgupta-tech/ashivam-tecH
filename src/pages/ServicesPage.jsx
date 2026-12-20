import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';
import { ArrowRightIcon, CheckIcon } from '../components/icons';
import { SERVICE_PILLARS, STATIC_PUBLIC_ROUTES, buildStaticRouteSchemaGraph, COMPANY_EMAIL } from '../seo/routeCatalog';
import { updatePageMeta } from '../utils/seo';
import { trackCtaClick, trackEmailClick } from '../utils/analytics';
import './SeoLandingPages.css';

export default function ServicesPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
    const meta = STATIC_PUBLIC_ROUTES.find((r) => r.path === '/services');
    if (meta) {
      updatePageMeta({
        title: meta.title,
        description: meta.description,
        canonical: meta.canonical,
        robots: 'index, follow',
        schema: buildStaticRouteSchemaGraph(meta),
      });
    }
  }, []);

  return (
    <div className="seo-page">
      <Navbar />

      <main className="seo-page__main" id="main-content">
        <section className="seo-hero" aria-labelledby="services-hub-heading">
          <div className="container">
            <nav className="seo-breadcrumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Services</span>
            </nav>

            <span className="seo-hero__eyebrow">Engineering Services • Agra &amp; India</span>
            <h1 id="services-hub-heading" className="seo-hero__title">
              Custom Software, Web, Android &amp;{' '}
              <span className="gradient-text-gold">AI Engineering Services</span>
            </h1>
            <p className="seo-hero__intro">
              Headquartered in Agra, Uttar Pradesh, Ashivam Technologies partners with growing businesses,
              institutions, and founders across India to design and ship dependable websites, Android apps,
              ERP portals, backend APIs, and AI-enabled workflows.
            </p>

            <div className="seo-hero__actions">
              <Link
                to="/contact"
                className="btn btn-primary"
                onClick={() => trackCtaClick('Services Hub Consultation', '/contact')}
              >
                <span>Start a Project Consultation</span>
                <ArrowRightIcon size={16} />
              </Link>
              <Link to="/solutions" className="btn btn-outline">
                <span>View Live Portfolio &amp; Stack</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="seo-section" aria-labelledby="services-pillars-heading">
          <div className="container">
            <h2 id="services-pillars-heading" className="seo-section__title">
              Core Engineering Disciplines
            </h2>
            <p className="seo-section__subtitle">
              Each capability below links directly to its technical scope, real-world use cases, verified portfolio platforms, and common customer questions.
            </p>

            <div className="seo-grid-3">
              {SERVICE_PILLARS.map((svc) => (
                <article key={svc.slug} className="seo-card">
                  <span className="seo-hero__eyebrow" style={{ alignSelf: 'flex-start', marginBottom: 0 }}>
                    {svc.eyebrow}
                  </span>
                  <h3 className="seo-card__title">{svc.name}</h3>
                  <p className="seo-card__desc">{svc.intro}</p>
                  <ul className="seo-list">
                    {svc.whatItProvides.slice(0, 2).map((point) => (
                      <li key={point} className="seo-list__item">
                        <CheckIcon size={14} className="seo-list__icon" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="seo-chips" aria-label={`${svc.shortName} technologies`}>
                    {svc.technologies.slice(0, 4).map((tech) => (
                      <span key={tech} className="seo-chip">{tech}</span>
                    ))}
                  </div>
                  <div style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
                    <Link
                      to={`/services/${svc.slug}`}
                      className="btn btn-secondary"
                      onClick={() => trackCtaClick(`Explore ${svc.shortName}`, `/services/${svc.slug}`)}
                    >
                      <span>Explore {svc.shortName}</span>
                      <ArrowRightIcon size={14} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="seo-section seo-section--soft">
          <div className="container">
            <div className="seo-cta-banner">
              <div>
                <h2>Planning a Custom Build in India or Agra?</h2>
                <p>
                  Share your architecture goals or workflow bottlenecks directly via{' '}
                  <a
                    href={`mailto:${COMPANY_EMAIL}`}
                    className="seo-cta-mail"
                    onClick={() => trackEmailClick('services_hub_banner')}
                  >
                    {COMPANY_EMAIL}
                  </a>{' '}
                  or request a scoped technical consultation.
                </p>
              </div>
              <Link to="/contact" className="btn btn-primary">
                <span>Request Technical Scope</span>
                <ArrowRightIcon size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
