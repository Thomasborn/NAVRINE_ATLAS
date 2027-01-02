'use client';
import { useEffect, useRef } from 'react';

/** Looping background clip. Loads and plays only while on screen; reduced motion keeps the poster frame. */
export default function AmbientVideo({ name, className }: { name: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const sync = () => {
      if (visible && !reduced.matches) video.play().catch(() => {});
      else video.pause();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin: '200px' },
    );
    observer.observe(video);
    reduced.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', sync);
    };
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      src={`/videos/${name}.mp4`}
      poster={`/videos/${name}.webp`}
      preload="none"
      muted
      loop
      playsInline
      aria-hidden="true"
    />
  );
}
