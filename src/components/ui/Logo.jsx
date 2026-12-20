import { useState } from 'react';
import './Logo.css';

/**
 * Official Ashivam Technologies Logo Component
 * Uses the authentic brand identity:
 * - Pure gold infinity emblem
 * - Crisp white Ashivam wordmark
 * - Luminous gold TECHNOLOGIES subline
 * 
 * Supports horizontal lockup, stacked lockup, and mark-only mode.
 */
export default function Logo({
  size = 38,
  variant = 'horizontal', // 'horizontal' | 'stacked' | 'symbol'
  showText = true,
  theme = 'transparent',  // 'transparent' | 'badge'
  className = '',
  alt = 'Ashivam Technologies',
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const isSymbolOnly = !showText || variant === 'symbol';
  // Native logo-symbol.png intrinsic dimensions are 329 x 188 (1.75:1)
  const symbolWidth = Math.round((size * 329) / 188);

  return (
    <span
      className={`ashivam-logo ashivam-logo--${variant} ashivam-logo--theme-${theme} ${className}`}
      style={{
        '--logo-height': `${size}px`,
      }}
    >
      {imgFailed ? (
        <svg
          width={symbolWidth}
          height={size}
          viewBox="0 0 64 36"
          fill="none"
          aria-label={alt || undefined}
          aria-hidden={!alt || undefined}
          className="ashivam-logo__symbol"
        >
          <path
            d="M17 7C9.5 7 5 11.8 5 18C5 24.2 9.5 29 17 29C24 29 28.5 23.2 32 18C35.5 12.8 40 7 47 7C54.5 7 59 11.8 59 18C59 24.2 54.5 29 47 29C40 29 35.5 23.2 32 18C28.5 12.8 24 7 17 7Z"
            stroke="#D4AF37"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <picture>
          <source srcSet="/logo-symbol.webp" type="image/webp" />
          <img
            src="/logo-symbol.png"
            alt={alt}
            width={symbolWidth}
            height={size}
            className="ashivam-logo__symbol"
            loading="eager"
            decoding="async"
            onError={() => setImgFailed(true)}
          />
        </picture>
      )}
      {!isSymbolOnly && (
        <span className="ashivam-logo__text">
          <span className="ashivam-logo__name">Ashivam</span>
          <span className="ashivam-logo__sub">Technologies</span>
        </span>
      )}
    </span>
  );
}
