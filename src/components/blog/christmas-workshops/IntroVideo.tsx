'use client';

import { useEffect, useRef } from 'react';

/**
 * The intro's short looping clip (a Christmas shop window). Muted, inline and
 * looped; it plays while on screen. The poster shows until it plays, and
 * stays (the video is paused) for visitors who prefer reduced motion.
 */
export default function IntroVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    // Play only while on screen (it starts hidden under the hero, and
    // browsers may pause muted autoplay off screen), never for reduced motion.
    const apply = () => {
      if (visible && !reduce.matches) video.play().catch(() => {});
      else video.pause();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      apply();
    });
    io.observe(video);
    reduce.addEventListener('change', apply);
    return () => {
      io.disconnect();
      reduce.removeEventListener('change', apply);
    };
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
    />
  );
}
