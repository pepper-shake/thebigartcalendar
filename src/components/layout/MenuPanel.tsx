'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Minus } from 'lucide-react';
import { JOIN_LINK, NAV_LINKS } from './navLinks';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

// The drawer lists the same links as the desktop bar (navLinks.ts), in full
// ("This weekend", not "Weekend"), then the bar's blush Join button.
const linkStyle = {
  fontFamily: 'var(--font-serif)',
  fontWeight: 300,
  fontSize: 32,
  lineHeight: '32px',
  letterSpacing: '-0.64px',
} as const;

export default function MenuPanel({ isOpen, onClose }: Props) {
  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <>
      {/* Backdrop — covers the rest of the screen, click to close */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-40 transition-opacity duration-300"
        style={{ opacity: isOpen ? 1 : 0, pointerEvents: isOpen ? 'auto' : 'none' }}
      />

    <nav
      aria-label="Site navigation"
      aria-hidden={!isOpen}
      className={[
        'fixed top-0 right-0 h-screen bg-page z-50',
        'w-full md:w-[348px]',
        'flex flex-col items-end',
        'pl-8 pr-4 py-4',
        // visibility flips after the slide, so the closed drawer can't be
        // panned into view or tabbed into.
        'transition-[transform,visibility] duration-300 ease-in-out',
        // Drawers are the one surface that gets a shadow (Style Reference 1 §8).
        isOpen ? 'visible translate-x-0 shadow-[0_4px_20px_rgb(56_52_48/0.15)]' : 'invisible translate-x-full',
      ].join(' ')}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        aria-label="Close menu"
        className="flex items-center justify-center size-[54px] text-ink hover:opacity-60 transition-opacity shrink-0"
      >
        <Minus className="size-8" strokeWidth={1.25} />
      </button>

      {/* Nav links */}
      <div
        className="flex flex-col items-end mt-8 w-full flex-1 min-h-0 overflow-y-auto"
        style={{ gap: 17 }}
      >
        {NAV_LINKS.map(({ label, href }) => (
          <Link
            key={label}
            href={href}
            onClick={onClose}
            tabIndex={isOpen ? undefined : -1}
            className="text-ink hover:opacity-50 transition-opacity"
            style={linkStyle}
          >
            {label}
          </Link>
        ))}
        <Link
          href={JOIN_LINK.href}
          onClick={onClose}
          tabIndex={isOpen ? undefined : -1}
          className="site-header-cta mt-4"
        >
          {JOIN_LINK.label}
        </Link>
      </div>
    </nav>
    </>
  );
}
