import { useState, useMemo, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../../data/content';
import { StarIcon, ArrowRightIcon, CheckIcon, TECH_ICON_MAP } from '../icons';
import './Projects.css';

const ProjectDetailModal = lazy(() => import('./ProjectDetailModal'));

const FILTER_CATEGORIES = [
  'All',
  'Enterprise',
  'SaaS',
  'Web Platforms',
  'AI & Data',
  'Healthcare & Hospitality',
];

const STATUS_CONFIG = {
  Live: { label: 'Verified Live', color: '#047857', bg: 'rgba(16, 185, 129, 0.12)' },
  Active: { label: 'Active', color: '#0369a1', bg: 'rgba(14, 165, 233, 0.12)' },
};

function matchesFilter(project, filter) {
  if (filter === 'All') return true;
  if (Array.isArray(project.categories)) {
    return project.categories.includes(filter);
  }
  return project.category?.toLowerCase() === filter.toLowerCase();
}

function FlagshipSpotlight({ project, onInspect }) {
  return (
    <article
      className="project-spotlight reveal is-visible"
      aria-labelledby={`spotlight-${project.id}-name`}
    >
      <div className="project-spotlight__media">
        <button
          type="button"
          className="project-spotlight__frame-btn"
          onClick={() => onInspect(project)}
          aria-label={`Inspect detailed case study for ${project.name}`}
        >
          <div className="project-browser-frame">
            <div className="project-browser-bar" aria-hidden="true">
              <span className="project-browser-dots">
                <i />
                <i />
                <i />
              </span>
              <span className="project-browser-host">{project.hostLabel}</span>
            </div>
            <img
              src={project.previewImage}
              alt={project.previewAlt}
              width="1280"
              height="800"
              className="project-spotlight__img"
              loading="eager"
            />
          </div>
          {project.workflowImage && (
            <div className="project-spotlight__pip" aria-hidden="true">
              <img
                src={project.workflowImage}
                alt=""
                width="1280"
                height="800"
                loading="eager"
                decoding="async"
              />
            </div>
          )}
        </button>
      </div>

      <div className="project-spotlight__content">
        <div className="project-spotlight__badges">
          <span className="project-spotlight__flagship">
            <StarIcon size={12} />
            <span>Flagship Platform</span>
          </span>
          <span className="project-card__type-chip">{project.productType}</span>
        </div>

        <h3 id={`spotlight-${project.id}-name`} className="project-spotlight__title">
          {project.name}
        </h3>
        <p className="project-spotlight__tagline">{project.tagline}</p>
        <p className="project-spotlight__desc">{project.description}</p>

        <ul className="project-spotlight__highlights">
          {project.highlights?.slice(0, 3).map((item, idx) => (
            <li key={idx}>
              <CheckIcon size={14} className="project-spotlight__check" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="project-card__tags" aria-label="Technologies used">
          {project.tags.map((t) => {
            const TagIcon = TECH_ICON_MAP[t];
            return (
              <span key={t} className="project-card__tag">
                {TagIcon && <TagIcon size={12} className="project-card__tag-icon" />}
                <span>{t}</span>
              </span>
            );
          })}
        </div>

        <div className="project-spotlight__actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onInspect(project)}
          >
            <span>Inspect Product &amp; Screens</span>
            <ArrowRightIcon size={14} />
          </button>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
              aria-label={`Visit live site for ${project.name}`}
            >
              <span>Visit Live Site</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function ProjectCard({ project, onInspect }) {
  const statusInfo = STATUS_CONFIG[project.status] || STATUS_CONFIG.Live;

  return (
    <article
      className="project-card reveal is-visible"
      aria-labelledby={`project-${project.id}-name`}
    >
      <div className="project-card__visual">
        <button
          type="button"
          className="project-card__frame-trigger"
          onClick={() => onInspect(project)}
          aria-label={`Open full preview and architecture breakdown for ${project.name}`}
        >
          <div className="project-browser-bar" aria-hidden="true">
            <span className="project-browser-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="project-browser-host">{project.hostLabel}</span>
          </div>
          <div className="project-card__shot-wrap">
            <img
              src={project.previewImage.replace('/hero.webp', '/hero-400.webp')}
              srcSet={`${project.previewImage.replace('/hero.webp', '/hero-400.webp')} 400w, ${project.previewImage.replace('/hero.webp', '/hero-640.webp')} 640w, ${project.previewImage} 1280w`}
              sizes="(max-width: 768px) 340px, 370px"
              alt={project.previewAlt}
              width="400"
              height="250"
              loading="eager"
              decoding="async"
              className="project-card__shot"
            />
            <span className="project-card__preview-pill" aria-hidden="true">
              View Screens &amp; Architecture
            </span>
          </div>
        </button>

        {project.featured && (
          <span className="project-card__featured">
            <StarIcon size={11} />
            <span>Featured</span>
          </span>
        )}
      </div>

      <div className="project-card__body">
        <div className="project-card__meta-row">
          <span
            className="project-card__status"
            style={{ '--status-color': statusInfo.color, '--status-bg': statusInfo.bg }}
          >
            <span className="project-card__status-dot" aria-hidden="true" />
            <span>{statusInfo.label}</span>
          </span>
          <span className="project-card__type-chip">{project.productType}</span>
        </div>

        <p className="project-card__industry">{project.industry}</p>
        <h3 id={`project-${project.id}-name`} className="project-card__name">
          {project.name}
        </h3>
        <p className="project-card__desc">{project.description}</p>

        <div className="project-card__tags" aria-label="Technologies used">
          {project.tags.map((t) => {
            const TagIcon = TECH_ICON_MAP[t];
            return (
              <span key={t} className="project-card__tag">
                {TagIcon && <TagIcon size={12} className="project-card__tag-icon" />}
                <span>{t}</span>
              </span>
            );
          })}
        </div>

        <div className="project-card__actions">
          <button
            type="button"
            className="project-card__action-link project-card__action-link--primary"
            onClick={() => onInspect(project)}
          >
            <span>Explore Details</span>
            <ArrowRightIcon size={13} />
          </button>
          <Link
            to={`/projects/${project.slug}`}
            className="project-card__action-link"
            aria-label={`Read case study for ${project.name}`}
          >
            <span>Case Study</span>
          </Link>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-card__action-link"
              aria-label={`Visit live site for ${project.name}`}
            >
              <span>Live Site</span>
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-card__action-link"
              aria-label={`Inspect source code for ${project.name}`}
            >
              <span>Source Code</span>
            </a>
          )}
          <Link to="/contact" className="project-card__action-link" aria-label={`Inquire about ${project.name}`}>
            <span>Inquire</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);

  const activeCategories = useMemo(
    () =>
      FILTER_CATEGORIES.map((cat) => ({
        name: cat,
        count: PROJECTS.filter((p) => matchesFilter(p, cat)).length,
      })).filter((c) => c.count > 0),
    []
  );

  const filtered = useMemo(
    () => PROJECTS.filter((p) => matchesFilter(p, activeFilter)),
    [activeFilter]
  );

  const flagship = activeFilter === 'All' ? filtered.find((p) => p.isFlagship) : null;
  const gridItems = flagship ? filtered.filter((p) => p.id !== flagship.id) : filtered;

  return (
    <section className="projects section" id="projects" aria-labelledby="projects-heading">
      <div className="container">
        <div className="projects__header">
          <p className="section-label">Selected Work &amp; Verified Products</p>
          <h2 id="projects-heading">
            Engineering Digital Products That{' '}
            <span className="gradient-text-gold">Move Businesses Forward</span>
          </h2>
          <p className="projects__subtitle">
            Every product showcased below has been audited across live deployments, application security headers, real workflows, and responsive mobile views.
          </p>
        </div>

        {/* Category Filters */}
        <div className="projects__filters" role="group" aria-label="Project category filters">
          {activeCategories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className={`projects__filter-btn${
                activeFilter === cat.name ? ' projects__filter-btn--active' : ''
              }`}
              onClick={() => setActiveFilter(cat.name)}
              aria-pressed={activeFilter === cat.name}
            >
              <span>{cat.name}</span>
              <span className="projects__filter-count">{cat.count}</span>
            </button>
          ))}
        </div>

        {/* Flagship Lead Product (when All is active, keeping remaining 6 cards symmetric 3x2) */}
        {flagship && (
          <FlagshipSpotlight project={flagship} onInspect={setSelectedProject} />
        )}

        {/* Symmetric Grid */}
        <div
          className={`projects__grid${
            gridItems.length === 2 || gridItems.length === 4 ? ' projects__grid--two' : ''
          }`}
          aria-live="polite"
          aria-label="Filtered projects"
        >
          {gridItems.map((p) => (
            <ProjectCard key={p.id} project={p} onInspect={setSelectedProject} />
          ))}
          {filtered.length === 0 && (
            <p className="projects__empty">No verified products found in this category.</p>
          )}
        </div>
      </div>

      {selectedProject && (
        <Suspense fallback={null}>
          <ProjectDetailModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        </Suspense>
      )}
    </section>
  );
}
