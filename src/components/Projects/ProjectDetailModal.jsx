import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  ArrowRightIcon,
  CheckIcon,
  XMarkIcon,
  TECH_ICON_MAP,
} from '../icons';

const CLASSIFICATION_STYLES = {
  'Company Platform': { color: '#0B1F3A', bg: 'rgba(212, 175, 55, 0.16)', border: 'rgba(212, 175, 55, 0.4)' },
  'Client Digital Platform': { color: '#047857', bg: 'rgba(16, 185, 129, 0.12)', border: 'rgba(16, 185, 129, 0.35)' },
  'Demonstration Product': { color: '#1B6FA0', bg: 'rgba(27, 111, 160, 0.1)', border: 'rgba(27, 111, 160, 0.28)' },
  'Open-Source Product': { color: '#6d28d9', bg: 'rgba(109, 40, 217, 0.1)', border: 'rgba(109, 40, 217, 0.25)' },
  'Open-Source SaaS': { color: '#6d28d9', bg: 'rgba(109, 40, 217, 0.1)', border: 'rgba(109, 40, 217, 0.25)' },
};

export default function ProjectDetailModal({ project, onClose }) {
  const [activeView, setActiveView] = useState('primary');

  useEffect(() => {
    setActiveView('primary');
  }, [project?.id]);

  useEffect(() => {
    if (!project) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project || typeof document === 'undefined') return null;

  const views = [
    {
      id: 'primary',
      label: project.previewLabel || 'Primary View',
      src: project.previewImage,
      alt: project.previewAlt || `${project.name} desktop preview`,
      isMobile: false,
    },
    project.workflowImage && {
      id: 'workflow',
      label: project.workflowLabel || 'Core Workflow',
      src: project.workflowImage,
      alt: project.workflowAlt || `${project.name} workflow preview`,
      isMobile: false,
    },
    project.mobileImage && {
      id: 'mobile',
      label: project.mobileLabel || 'Mobile View',
      src: project.mobileImage,
      alt: project.mobileAlt || `${project.name} responsive view`,
      isMobile: project.mobileImage.endsWith('mobile.webp'),
    },
  ].filter(Boolean);

  const currentView = views.find((v) => v.id === activeView) || views[0];
  const typeTone = CLASSIFICATION_STYLES[project.productType] || {
    color: '#334155',
    bg: '#F1F5F9',
    border: '#CBD5E1',
  };

  return createPortal(
    <div
      className="project-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="project-modal">
        <div className="project-modal__header">
          <div className="project-modal__header-meta">
            <span
              className="project-modal__classification"
              style={{
                color: typeTone.color,
                background: typeTone.bg,
                borderColor: typeTone.border,
              }}
            >
              {project.productType}
            </span>
            <span className="project-modal__industry">{project.industry}</span>
          </div>
          <button
            type="button"
            className="project-modal__close"
            onClick={onClose}
            aria-label={`Close ${project.name} details`}
          >
            <XMarkIcon size={20} />
          </button>
        </div>

        <div className="project-modal__title-row">
          <div>
            <h2 id="project-modal-title" className="project-modal__title">
              {project.name}
            </h2>
            <p className="project-modal__tagline">{project.tagline}</p>
          </div>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary project-modal__launch-top"
            >
              <span>Launch Live App</span>
              <ArrowRightIcon size={14} />
            </a>
          )}
        </div>

        {/* Interactive Screen Switcher */}
        <div className="project-modal__viewer">
          <div className="project-modal__view-tabs" role="tablist" aria-label="Product screenshots">
            {views.map((view) => (
              <button
                key={view.id}
                type="button"
                role="tab"
                aria-selected={currentView.id === view.id}
                className={`project-modal__view-tab${
                  currentView.id === view.id ? ' project-modal__view-tab--active' : ''
                }`}
                onClick={() => setActiveView(view.id)}
              >
                {view.label}
              </button>
            ))}
          </div>

          <div
            className={`project-modal__canvas${
              currentView.isMobile ? ' project-modal__canvas--mobile' : ''
            }`}
          >
            <div
              className={`project-modal__frame${
                currentView.isMobile ? ' project-modal__frame--mobile' : ''
              }`}
            >
              <div className="project-browser-bar" aria-hidden="true">
                <span className="project-browser-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="project-browser-host">{project.hostLabel}</span>
              </div>
              <img
                src={currentView.src}
                alt={currentView.alt}
                width={currentView.isMobile ? 390 : 1280}
                height={currentView.isMobile ? 780 : 800}
                loading="eager"
                decoding="async"
                className="project-modal__img"
              />
            </div>
          </div>
        </div>

        {/* Architectural Breakdown */}
        <div className="project-modal__body">
          <p className="project-modal__overview">{project.description}</p>

          <div className="project-modal__ps-grid">
            <div className="project-modal__ps-card">
              <h3>Business Challenge</h3>
              <p>{project.problem}</p>
            </div>
            <div className="project-modal__ps-card">
              <h3>Engineered Solution</h3>
              <p>{project.solution}</p>
            </div>
          </div>

          <div className="project-modal__arch-row">
            <div>
              <h3>Verified Capabilities</h3>
              <ul className="project-modal__highlights">
                {project.highlights?.map((item, idx) => (
                  <li key={idx}>
                    <CheckIcon size={14} className="project-modal__check" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3>Architecture &amp; Stack</h3>
              <p className="project-modal__arch-line">{project.architecture}</p>
              <div className="project-card__tags project-modal__tags">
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
            </div>
          </div>
        </div>

        <div className="project-modal__footer">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <span>Visit Live Platform</span>
              <ArrowRightIcon size={14} />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              <span>View Public Repository</span>
            </a>
          )}
          <Link to="/contact" className="btn btn-secondary" onClick={onClose}>
            <span>Inquire About Similar Build</span>
          </Link>
        </div>
      </div>
    </div>,
    document.body
  );
}
