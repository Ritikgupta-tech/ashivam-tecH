import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';
import NotFoundPage from './NotFoundPage';
import { PROJECTS } from '../data/content';
import { ArrowRightIcon, CheckIcon } from '../components/icons';
import {
  SERVICE_PILLARS,
  SITE_URL,
  COMPANY_EMAIL,
  buildServiceSchemaGraph,
} from '../seo/routeCatalog';
import { updatePageMeta } from '../utils/seo';
import { trackProjectCtaClick, trackEmailClick, trackServiceView } from '../utils/analytics';
import './SeoLandingPages.css';

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const service = SERVICE_PILLARS.find((item) => item.slug === slug);
  const trackedServiceSlug = useRef('');

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!service) return;
    updatePageMeta({
      title: service.title,
      description: service.description,
      canonical: `${SITE_URL}/services/${service.slug}`,
      robots: 'index, follow',
      schema: buildServiceSchemaGraph(service),
    });
    if (trackedServiceSlug.current !== service.slug) {
      trackedServiceSlug.current = service.slug;
      trackServiceView(service.slug, service.shortName);
    }
  }, [service]);

  if (!service) {
    return <NotFoundPage />;
  }

  const relatedProjects = (service.relatedProjectSlugs || [])
    .map((projSlug) => PROJECTS.find((p) => p.slug === projSlug))
    .filter(Boolean);

  return (
    <div className="seo-page">
      <Navbar />

      <main className="seo-page__main" id="main-content">
        <section className="seo-hero" aria-labelledby="service-detail-heading">
          <div className="container">
            <nav className="seo-breadcrumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/services">Services</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{service.shortName}</span>
            </nav>

            <span className="seo-hero__eyebrow">{service.eyebrow}</span>
            <h1 id="service-detail-heading" className="seo-hero__title">
              {service.h1}
            </h1>
            <p className="seo-hero__intro">{service.intro}</p>

            <div className="seo-hero__actions">
              <Link
                to="/contact"
                className="btn btn-primary"
                onClick={() => trackProjectCtaClick(`Service CTA: ${service.slug}`, '/contact', 'service_hero')}
              >
                <span>Discuss Your Project</span>
                <ArrowRightIcon size={16} />
              </Link>
              <Link to="/solutions#projects" className="btn btn-outline">
                <span>Inspect All Live Products</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="seo-section">
          <div className="container">
            <div className="seo-grid-2">
              <article className="seo-card">
                <h2 className="seo-card__title">What We Deliver</h2>
                <ul className="seo-list">
                  {service.whatItProvides.map((item) => (
                    <li key={item} className="seo-list__item">
                      <CheckIcon size={15} className="seo-list__icon" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="seo-card">
                <h2 className="seo-card__title">Business Problems Addressed</h2>
                <ul className="seo-list">
                  {service.problemsAddressed.map((item) => (
                    <li key={item} className="seo-list__item">
                      <CheckIcon size={15} className="seo-list__icon" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="seo-section seo-section--soft">
          <div className="container">
            <div className="seo-grid-2">
              <article className="seo-card">
                <h2 className="seo-card__title">Engineering Approach</h2>
                <ul className="seo-list">
                  {service.approach.map((step, i) => (
                    <li key={step} className="seo-list__item">
                      <strong style={{ color: 'var(--clr-navy)', minWidth: '1.5rem' }}>0{i + 1}.</strong>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="seo-card">
                <h2 className="seo-card__title">Verified Use Cases &amp; Stack</h2>
                <ul className="seo-list">
                  {service.useCases.map((uc) => (
                    <li key={uc} className="seo-list__item">
                      <CheckIcon size={15} className="seo-list__icon" />
                      <span>{uc}</span>
                    </li>
                  ))}
                </ul>
                <div className="seo-chips" aria-label="Relevant technologies">
                  {service.technologies.map((tech) => (
                    <span key={tech} className="seo-chip">{tech}</span>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </section>

        {relatedProjects.length > 0 && (
          <section className="seo-section" aria-labelledby="related-projects-heading">
            <div className="container">
              <h2 id="related-projects-heading" className="seo-section__title">
                Verified Portfolio Examples
              </h2>
              <p className="seo-section__subtitle">
                Live applications and open-source platforms engineered by Ashivam Technologies demonstrating these capabilities.
              </p>

              <div className="seo-grid-3">
                {relatedProjects.map((project) => (
                  <article key={project.slug} className="seo-card">
                    <Link to={`/projects/${project.slug}`} aria-label={`Inspect case study for ${project.name}`}>
                      <img
                        src={project.previewImage.replace('/hero.webp', '/hero-400.webp')}
                        srcSet={`${project.previewImage.replace('/hero.webp', '/hero-400.webp')} 400w, ${project.previewImage.replace('/hero.webp', '/hero-640.webp')} 640w, ${project.previewImage} 1280w`}
                        sizes="(max-width: 768px) 340px, 370px"
                        alt={project.previewAlt}
                        width="400"
                        height="250"
                        loading="lazy"
                        decoding="async"
                        style={{ width: '100%', height: 'auto', borderRadius: '10px', aspectRatio: '16 / 10', objectFit: 'cover', objectPosition: 'top center' }}
                      />
                    </Link>
                    <span className="seo-hero__eyebrow" style={{ alignSelf: 'flex-start', marginBottom: 0 }}>
                      {project.industry}
                    </span>
                    <h3 className="seo-card__title">{project.name}</h3>
                    <p className="seo-card__desc">{project.tagline}</p>
                    <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                      <Link to={`/projects/${project.slug}`} className="btn btn-secondary">
                        <span>Read Case Study</span>
                        <ArrowRightIcon size={14} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="seo-section seo-section--soft" aria-labelledby="service-faq-heading">
          <div className="container">
            <h2 id="service-faq-heading" className="seo-section__title">
              Frequently Asked Questions
            </h2>
            <p className="seo-section__subtitle">
              Practical answers about architecture, delivery workflow, security, and support.
            </p>

            <div className="seo-faq-list">
              {service.faqs.map((faq) => (
                <article key={faq.q} className="seo-faq-item">
                  <h3 className="seo-faq-item__q">{faq.q}</h3>
                  <p className="seo-faq-item__a">{faq.a}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="seo-section">
          <div className="container">
            <div className="seo-cta-banner">
              <div>
                <h2>Ready to Engineer Your {service.shortName} Project?</h2>
                <p>
                  Reach our team in Agra, India via{' '}
                  <a
                    href={`mailto:${COMPANY_EMAIL}`}
                    className="seo-cta-mail"
                    onClick={() => trackEmailClick(`service_${service.slug}`)}
                  >
                    {COMPANY_EMAIL}
                  </a>{' '}
                  or submit a consultation brief.
                </p>
              </div>
              <Link to="/contact" className="btn btn-primary">
                <span>Start Consultation</span>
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
