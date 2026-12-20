import { useState, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../../data/content';
import { ArrowRightIcon, StarIcon, TECH_ICON_MAP } from '../icons';
import '../Projects/Projects.css';
import './FeaturedWork.css';

const ProjectDetailModal = lazy(() => import('../Projects/ProjectDetailModal'));

const SELECTED_SLUGS = ['ashi-hack-2027', 'aurelius-law', 'tripora-reserve'];

export default function FeaturedWork() {
  const [selectedProject, setSelectedProject] = useState(null);

  const featured = SELECTED_SLUGS.map((slug) =>
    PROJECTS.find((p) => p.slug === slug)
  ).filter(Boolean);

  return (
    <section
      className="featured-work section"
      id="projects"
      aria-labelledby="featured-work-heading"
    >
      <div className="container">
        <div className="featured-work__header">
          <div>
            <p className="section-label">Selected Work</p>
            <h2 id="featured-work-heading" className="featured-work__title">
              Shipped Platforms &amp;{' '}
              <span className="gradient-text-gold">Production Craft</span>
            </h2>
          </div>
          <Link to="/solutions#projects" className="btn btn-outline featured-work__all-btn">
            <span>View All {PROJECTS.length} Live Products</span>
            <ArrowRightIcon size={15} />
          </Link>
        </div>

        <p className="featured-work__subtitle">
          A curated look at live web platforms, enterprise workflows, and domain applications engineered across event tech, legal technology, hospitality, media, AI workflows, and healthcare.
        </p>

        <div className="featured-work__grid">
          {featured.map((project, idx) => (
            <article
              key={project.id}
              className={`featured-work__card${idx === 0 ? ' featured-work__card--lead' : ''}`}
            >
              <button
                type="button"
                className="project-card__frame-trigger"
                onClick={() => setSelectedProject(project)}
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
                  <span className="project-card__preview-pill">
                    Inspect Screens &amp; Architecture
                  </span>
                </div>
              </button>

              <div className="featured-work__card-body">
                <div className="project-card__meta-row">
                  <span className="project-spotlight__flagship">
                    <StarIcon size={11} />
                    <span>{project.industry}</span>
                  </span>
                  <span className="project-card__type-chip">{project.productType}</span>
                </div>

                <h3 className="featured-work__card-title">{project.name}</h3>
                <p className="featured-work__card-desc">{project.description}</p>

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
                    onClick={() => setSelectedProject(project)}
                  >
                    <span>Explore Breakdown</span>
                    <ArrowRightIcon size={13} />
                  </button>
                  <Link
                    to={`/projects/${project.slug}`}
                    className="project-card__action-link"
                    aria-label={`Read full case study for ${project.name}`}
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
                </div>
              </div>
            </article>
          ))}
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
