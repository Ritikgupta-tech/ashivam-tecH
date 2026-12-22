import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';
import NotFoundPage from './NotFoundPage';
import { PROJECTS } from '../data/content';
import { ArrowRightIcon, CheckIcon } from '../components/icons';
import {
  PROJECT_SEO_ITEMS,
  SERVICE_PILLARS,
  SITE_URL,
  buildProjectSchemaGraph,
} from '../seo/routeCatalog';
import { updatePageMeta } from '../utils/seo';
import { trackProjectCtaClick, trackCaseStudyView } from '../utils/analytics';
import './SeoLandingPages.css';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const project = PROJECTS.find((p) => p.slug === slug);
  const seoMeta = PROJECT_SEO_ITEMS.find((p) => p.slug === slug);
  const trackedProjectSlug = useRef('');

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!project || !seoMeta) return;
    updatePageMeta({
      title: seoMeta.title,
      description: seoMeta.description,
      canonical: `${SITE_URL}/projects/${project.slug}`,
      ogImage: seoMeta.previewImage,
      robots: 'index, follow',
      schema: buildProjectSchemaGraph(seoMeta),
    });
    if (trackedProjectSlug.current !== project.slug) {
      trackedProjectSlug.current = project.slug;
      trackCaseStudyView(project.slug, project.name);
    }
  }, [project, seoMeta]);

  if (!project || !seoMeta) {
    return <NotFoundPage />;
  }

  const relatedService = SERVICE_PILLARS.find((s) => s.slug === seoMeta.serviceSlug);
  const screenshots = [
    { src: project.previewImage, alt: project.previewAlt, label: project.previewLabel || 'Primary View' },
    project.workflowImage && {
      src: project.workflowImage,
      alt: project.workflowAlt || `${project.name} workflow`,
      label: project.workflowLabel || 'Core Workflow',
    },
    project.mobileImage && {
      src: project.mobileImage,
      alt: project.mobileAlt || `${project.name} mobile layout`,
      label: project.mobileLabel || 'Mobile Experience',
    },
  ].filter(Boolean);

  return (
    <div className="seo-page">
      <Navbar />

      <main className="seo-page__main" id="main-content">
        <section className="seo-hero" aria-labelledby="project-detail-heading">
          <div className="container">
            <nav className="seo-breadcrumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/solutions">Solutions</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{project.name}</span>
            </nav>

            <span className="seo-hero__eyebrow">
              {project.industry} • {project.productType}
            </span>
            <h1 id="project-detail-heading" className="seo-hero__title">
              {project.name}: {project.tagline}
            </h1>
            <p className="seo-hero__intro">{project.description}</p>

            <div className="seo-hero__actions">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  onClick={() => trackProjectCtaClick(`Project Live Site: ${project.slug}`, project.liveUrl, 'case_study_hero')}
                >
                  <span>Visit Live {project.name}</span>
                  <ArrowRightIcon size={16} />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  <span>Inspect Open-Source Code</span>
                </a>
              )}
              <Link
                to="/contact"
                className="btn btn-secondary"
                onClick={() => trackProjectCtaClick(`Build Similar: ${project.slug}`, '/contact', 'case_study_hero')}
              >
                <span>Build a Similar Platform</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="seo-section" aria-labelledby="project-screens-heading">
          <div className="container">
            <h2 id="project-screens-heading" className="seo-section__title">
              Verified Product Screens
            </h2>
            <p className="seo-section__subtitle">
              Production screenshots captured directly from {project.hostLabel}.
            </p>
            <div className="seo-shot-grid">
              {screenshots.map((shot) => (
                <figure key={shot.src} className="seo-shot-card" style={{ margin: 0 }}>
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    width="1280"
                    height="800"
                    loading="eager"
                    decoding="async"
                  />
                  <figcaption className="seo-shot-card__caption">{shot.label}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="seo-section seo-section--soft">
          <div className="container">
            <div className="seo-grid-2">
              <article className="seo-card">
                <h2 className="seo-card__title">Operational Problem Addressed</h2>
                <p className="seo-card__desc">{project.problem}</p>
                <h3 className="seo-card__title" style={{ marginTop: '0.5rem' }}>
                  Solution Delivered
                </h3>
                <p className="seo-card__desc">{project.solution}</p>
              </article>

              <article className="seo-card">
                <h2 className="seo-card__title">Architecture &amp; Key Highlights</h2>
                <p className="seo-card__desc" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem' }}>
                  {project.architecture}
                </p>
                <ul className="seo-list">
                  {project.highlights?.map((item) => (
                    <li key={item} className="seo-list__item">
                      <CheckIcon size={15} className="seo-list__icon" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="seo-chips" aria-label="Core stack">
                  {project.tags?.map((tag) => (
                    <span key={tag} className="seo-chip">{tag}</span>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </section>

        {relatedService && (
          <section className="seo-section">
            <div className="container">
              <div className="seo-cta-banner">
                <div>
                  <h2>Need {relatedService.shortName} for Your Business?</h2>
                  <p>{relatedService.intro}</p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <Link to={`/services/${relatedService.slug}`} className="btn btn-primary">
                    <span>Explore {relatedService.shortName}</span>
                    <ArrowRightIcon size={16} />
                  </Link>
                  <Link to="/contact" className="btn btn-outline">
                    <span>Start a Project</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
