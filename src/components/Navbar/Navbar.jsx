import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldIcon, ArrowRightIcon, XMarkIcon } from '../icons';
import './Navbar.css';

const PRIMARY_NAV = [
  { label: 'Services', path: '/services' },
  { label: 'Industries', path: '/industries' },
  { label: 'Solutions', path: '/solutions' },
  { label: 'Careers', path: '/careers' },
];

// Unique ID for aria-controls association
const MOBILE_MENU_ID = 'mobile-nav-drawer';

// Hook: scroll progress (0–100) for the scroll indicator bar
function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let rafId = 0;
    const measure = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0);
    };
    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(measure);
      }
    };
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    scheduleUpdate();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
    };
  }, []);
  return progress;
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef(null);
  const drawerRef = useRef(null);
  const hamburgerRef = useRef(null);
  const location = useLocation();
  const currentPath = location.pathname;

  // Track page scroll for background glassmorphism
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer upon route change
  useEffect(() => {
    setMenuOpen(false);
  }, [currentPath]);

  // Close menu on click outside header and drawer
  useEffect(() => {
    const handleClick = (e) => {
      if (
        menuOpen &&
        navRef.current &&
        !navRef.current.contains(e.target) &&
        drawerRef.current &&
        !drawerRef.current.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

  // Body scroll locking when drawer is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.touchAction = 'none';
    } else {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    };
  }, [menuOpen]);

  // Close menu on Escape key — restores focus to hamburger
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  /**
   * Focus management on menu close:
   * When the menu closes (menuOpen transitions false→true was already handled above),
   * ensure no descendant of the drawer retains document focus before aria-hidden is applied.
   * If a descendant has focus, return focus to the hamburger trigger.
   *
   * This prevents the browser warning:
   * "Blocked aria-hidden on an element because its descendant retained focus."
   */
  useEffect(() => {
    if (!menuOpen && drawerRef.current) {
      if (drawerRef.current.contains(document.activeElement)) {
        hamburgerRef.current?.focus();
      }
    }
  }, [menuOpen]);

  /**
   * When opening the menu, move focus into the drawer so keyboard users can
   * immediately navigate the links without tabbing through the entire page.
   */
  useEffect(() => {
    if (menuOpen && drawerRef.current) {
      // Focus the first focusable element inside the drawer
      const firstFocusable = drawerRef.current.querySelector(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }
  }, [menuOpen]);

  /** Close menu and explicitly return focus to hamburger (used by menu links & close button) */
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    // Returning focus is handled by the menuOpen effect above, which detects
    // that a drawer descendant held focus at the moment of close and moves it
    // to the hamburger button.
  }, []);

  const scrollProgress = useScrollProgress();

  return (
    <>
      <header
        ref={navRef}
        className={`navbar${scrolled ? ' navbar--scrolled' : ''}${menuOpen ? ' navbar--open' : ''}`}
      >
        {/* Scroll progress bar — only shown when scrolled */}
        {scrolled && (
          <div
            className="navbar__progress"
            style={{ width: `${scrollProgress}%` }}
            aria-hidden="true"
          />
        )}
        <div className="navbar__container">
          {/* Logo on Left -> Navigates to Homepage */}
          <Link
            to="/"
            className="navbar__logo"
          >
            <div className="navbar__logo-mark">
              <picture>
                <source srcSet="/logo-symbol.webp" type="image/webp" />
                <img
                  src="/logo-symbol.png"
                  alt=""
                  aria-hidden="true"
                  className="navbar__logo-img"
                  width="44"
                  height="25"
                />
              </picture>
            </div>
            <div className="navbar__logo-text">
              <span className="navbar__logo-name">Ashivam</span>{' '}
              <span className="navbar__logo-sub">Technologies</span>
            </div>
          </Link>

          {/* Primary Navigation: Services, Industries, Solutions, Careers */}
          <nav className="navbar__nav" aria-label="Primary navigation">
            <ul className="navbar__links" role="menubar">
              {PRIMARY_NAV.map((item) => {
                const isActive =
                  currentPath === item.path ||
                  (item.path !== '/' && currentPath.startsWith(item.path));
                return (
                  <li key={item.path} role="none">
                    <Link
                      to={item.path}
                      className={`navbar__link${isActive ? ' navbar__link--active' : ''}`}
                      role="menuitem"
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right Header Actions: Distinct Employee Login Button & Mobile Toggle */}
          <div className="navbar__actions">
            <Link
              to="/employee-login"
              className={`navbar__employee-btn${
                currentPath.startsWith('/employee-login') ? ' navbar__employee-btn--active' : ''
              }`}
              aria-label="Employee Login — Staff & Administrative Gateway"
            >
              <ShieldIcon size={14} className="navbar__employee-icon" />
              <span>Employee Login</span>
            </Link>

            {/* Mobile & Tablet Hamburger Button */}
            <button
              ref={hamburgerRef}
              className={`navbar__hamburger${menuOpen ? ' navbar__hamburger--open' : ''}`}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls={MOBILE_MENU_ID}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span className="navbar__ham-line" />
              <span className="navbar__ham-line" />
              <span className="navbar__ham-line" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer
          inert: when the drawer is closed, the `inert` attribute prevents all
          descendants from being focusable or accessible to assistive technology,
          which guarantees aria-hidden is never applied while a descendant holds focus.
          aria-hidden is kept as a redundant safety net for browsers that do not yet
          support the inert attribute.
      */}
      <div
        id={MOBILE_MENU_ID}
        ref={drawerRef}
        className={`mobile-menu${menuOpen ? ' mobile-menu--open' : ''}`}
        aria-hidden={!menuOpen}
        {...(!menuOpen ? { inert: '' } : {})}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
      >
        <div className="mobile-menu__content">
          {/* Dedicated Drawer Top Bar */}
          <div className="mobile-menu__header">
            <Link
              to="/"
              className="mobile-menu__logo"
              onClick={closeMenu}
              aria-label="Ashivam Technologies — Home"
            >
              <picture>
                <source srcSet="/logo-symbol.webp" type="image/webp" />
                <img
                  src="/logo-symbol.png"
                  alt="Ashivam Technologies"
                  className="mobile-menu__logo-img"
                  width="38"
                  height="22"
                />
              </picture>
              <div className="mobile-menu__logo-text">
                <span className="mobile-menu__logo-name">Ashivam</span>
                <span className="mobile-menu__logo-sub">Technologies</span>
              </div>
            </Link>
            <button
              type="button"
              className="mobile-menu__close-btn"
              onClick={() => {
                closeMenu();
                hamburgerRef.current?.focus();
              }}
              aria-label="Close navigation menu"
            >
              <XMarkIcon size={20} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile navigation links" className="mobile-menu__nav">
            <ul className="mobile-menu__links">
              <li>
                <Link
                  to="/"
                  className={`mobile-menu__link${currentPath === '/' ? ' mobile-menu__link--active' : ''}`}
                  onClick={closeMenu}
                >
                  <span>Home</span>
                  <ArrowRightIcon size={14} className="mobile-menu__link-arrow" />
                </Link>
              </li>
              {PRIMARY_NAV.map((item) => {
                const isActive =
                  currentPath === item.path ||
                  (item.path !== '/' && currentPath.startsWith(item.path));
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={`mobile-menu__link${isActive ? ' mobile-menu__link--active' : ''}`}
                      onClick={closeMenu}
                    >
                      <span>{item.label}</span>
                      <ArrowRightIcon size={14} className="mobile-menu__link-arrow" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Prominent Employee Login Portal Link inside Mobile Drawer */}
          <div className="mobile-menu__footer-actions">
            <Link
              to="/employee-login"
              className="btn btn-primary mobile-menu__employee-btn"
              onClick={closeMenu}
            >
              <ShieldIcon size={16} />
              <span>Employee Login</span>
              <ArrowRightIcon size={14} />
            </Link>
            <p className="mobile-menu__tagline">Ashivam Technologies • Enterprise Engineering</p>
          </div>
        </div>
      </div>

      {/* Mobile Backdrop */}
      <div
        className={`mobile-backdrop${menuOpen ? ' mobile-backdrop--visible' : ''}`}
        onClick={() => {
          closeMenu();
        }}
        aria-hidden="true"
      />
    </>
  );
}
