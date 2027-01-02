'use client';
import { Component, type ReactNode, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ATLAS_DATA } from '@/data/data';
import AmbientVideo from '@/components/home/AmbientVideo';
import type { OrbitCardData } from './cardTexture';

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

const OrbitScene = dynamic(() => import('./OrbitScene'), { ssr: false });

class SceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const TICKER = [
  'Frutiger Aero +240% week-over-week',
  'Liquid Glass UI +265% rising',
  '1-Bit Dither +195% bitmap craft',
  'Indonesian Vernacular rising in SEA',
  'Neo-Y2K +212% week-over-week',
  'Blob Tracking fluid telemetry',
  'Naive Design anti-corporate shift',
  'Local Heritage Future stabilized',
];

function buildCards(): OrbitCardData[] {
  const newestFirst = [...ATLAS_DATA.featuredSignals].reverse();
  const signals = newestFirst.slice(0, 12).map((s) => ({
    id: s.id,
    title: s.title.split(':')[0],
    category: s.category,
    palette: s.palette,
    image: 'image' in s ? (s.image as string) : undefined,
  }));
  const aesthetics = [...ATLAS_DATA.aesthetics]
    .reverse()
    .slice(0, 6)
    .map((a) => ({
      id: `aes-${a.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: a.name,
      category: 'Aesthetic',
      palette: a.palette,
      image: a.image,
    }));
  return [...signals, ...aesthetics];
}

function StaticOrbit() {
  const cards = useMemo(() => buildCards().slice(0, 5), []);
  return (
    <div className="orbit-static">
      {cards.map((c, i) => (
        <div key={c.id} className={`orbit-static-card osc-${i + 1}`}>
          <div className="osc-swatches">
            {c.palette.slice(0, 4).map((p) => (
              <span key={p} style={{ background: p }} />
            ))}
          </div>
          <div className="osc-title">{c.title}</div>
          <div className="osc-cat">{c.category}</div>
        </div>
      ))}
    </div>
  );
}

export default function OrbitHero() {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isMobile = useMediaQuery('(max-width: 768px)');
  const heroRef = useRef<HTMLElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const probe = document.createElement('canvas');
      setWebgl(!!(probe.getContext('webgl2') || probe.getContext('webgl')));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Stop rendering the 3D scene once the hero has scrolled away
  useEffect(() => {
    if (!heroRef.current) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(heroRef.current);
    return () => observer.disconnect();
  }, []);

  const cards = useMemo(() => buildCards(), []);
  const mode: 'pending' | 'scene' | 'static' =
    webgl === null ? 'pending' : reduced || !webgl ? 'static' : 'scene';

  return (
    <>
      <section ref={heroRef} className="orbit-hero" id="top">
        <AmbientVideo name="hf-08886141" className="hero-video" />

        {/* Interactive 3D Chrome Sculpture + Real-Texture Orbiting Cards */}
        <div className="orbit-hero-canvas" aria-hidden="true">
          {mode === 'scene' && (
            <SceneBoundary fallback={<StaticOrbit />}>
              <OrbitScene cards={cards} isMobile={isMobile} active={onScreen} />
            </SceneBoundary>
          )}
          {mode === 'static' && <StaticOrbit />}
        </div>

        <div className="orbit-hero-content shell">
          <div className="hero-split">
            {/* Left Column: headline and calls to action */}
            <div className="hero-main">
              <div className="orbit-hero-meta">
                <Link href="/journal" className="framer-pill">
                  <span className="dot dot-green"></span>
                  <span>ISSUE 014 · DEC 2026</span>
                </Link>
                <Link href="/visual-culture" className="framer-pill">
                  <span>VISUAL CULTURE CATALOG</span>
                </Link>
                <Link href="/about" className="framer-pill framer-pill-lang">
                  <span>ID · EN</span>
                </Link>
              </div>

              <h1 className="orbit-headline">
                The visual
                <br />
                culture map for
                <br />
                <em>trends,</em> aesthetics &amp; <em>taste.</em>
              </h1>

              <p className="orbit-sub">
                Navrine Atlas decodes the signals behind modern visual culture — from
                Frutiger Aero, Liquid Glass UI, and 1-Bit Dither to Indonesian
                Vernacular, Blob Tracking, and AI prompt grammar.
              </p>

              <div className="orbit-ctas">
                <a href="#signals" className="framer-btn-primary">
                  <span>Explore Atlas</span>
                  <span className="framer-btn-arrow">→</span>
                </a>
                <Link href="/studio#brief" className="framer-btn-secondary">
                  <span>Start a project with Navrine Studio</span>
                </Link>
              </div>
            </div>

          </div>
        </div>

        {/* Signal ticker */}
        <div className="hero-ticker-bar" aria-hidden="true">
          <div className="hero-ticker-track">
            {[...TICKER, ...TICKER].map((item, i) => (
              <span key={i} className="hero-ticker-item">
                <span className="hero-ticker-dot" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

    </>
  );
}
