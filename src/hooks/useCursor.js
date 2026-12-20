import { useEffect, useRef } from 'react';

/**
 * Custom cursor hook — creates a dot + ring cursor for desktop.
 * Automatically disabled on touch devices.
 */
export function useCustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const posRef = useRef({ x: 0, y: 0 });
  const ringPosRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef(null);

  useEffect(() => {
    // Only on non-touch desktop with standard motion preferences
    if (window.matchMedia('(hover: none) or (prefers-reduced-motion: reduce)').matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let hasMoved = false;
    dot.style.display = 'block';
    ring.style.display = 'block';
    dot.style.opacity = '0';
    ring.style.opacity = '0';

    const onMove = (e) => {
      if (!hasMoved) {
        hasMoved = true;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
        ringPosRef.current = { x: e.clientX, y: e.clientY };
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(animate);
      }
      posRef.current = { x: e.clientX, y: e.clientY };
    };

    const onLeave = () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    };

    const onEnter = () => {
      if (hasMoved) {
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }
    };

    const lerp = (a, b, t) => a + (b - a) * t;

    const animate = () => {
      if (hasMoved) {
        // Dot follows instantly
        dot.style.transform = `translate(${posRef.current.x - 4}px, ${posRef.current.y - 4}px)`;

        // Ring lags behind
        ringPosRef.current.x = lerp(ringPosRef.current.x, posRef.current.x, 0.12);
        ringPosRef.current.y = lerp(ringPosRef.current.y, posRef.current.y, 0.12);
        ring.style.transform = `translate(${ringPosRef.current.x - 20}px, ${ringPosRef.current.y - 20}px)`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    const handleOver = (e) => {
      const target = e.target;
      if (target.closest('a, button, input, select, textarea, [role="button"], [data-cursor], .service-card, .solution-card, .project-card, .career-item, .contact-info-card')) {
        ring.classList.add('cursor-ring--active');
      } else {
        ring.classList.remove('cursor-ring--active');
      }
    };

    window.addEventListener('mouseover', handleOver);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
      window.removeEventListener('mouseover', handleOver);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { dotRef, ringRef };
}
