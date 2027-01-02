'use client';
import { useMemo, useRef, useState, type ReactNode, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { ATLAS_DATA } from '@/data/data';

function TiltCard({ children, className, name }: { children: ReactNode; className: string; name?: string }) {
  const ref = useRef<HTMLElement>(null);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${px * 4}deg) rotateX(${-py * 4}deg)`;
  };

  const onLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <article ref={ref} className={className} style={{ viewTransitionName: name }} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </article>
  );
}

export default function SignalsBento() {
  const orderedSignals = useMemo(() => [...ATLAS_DATA.featuredSignals].reverse(), []);
  const categories = useMemo(() => {
    const counts: Record<string, number> = {};
    orderedSignals.forEach((s) => {
      counts[s.category] = (counts[s.category] || 0) + 1;
    });
    return [
      { name: 'Latest', count: Math.min(6, orderedSignals.length) },
      { name: 'All', count: orderedSignals.length },
      ...Object.keys(counts)
        .sort((a, b) => counts[b] - counts[a])
        .map((c) => ({ name: c, count: counts[c] })),
    ];
  }, [orderedSignals]);

  const [filter, setFilter] = useState<string>('Latest');

  // Cards glide to their new grid position when the filter changes
  const changeFilter = (next: string) => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !document.startViewTransition) return setFilter(next);
    document.startViewTransition(() => flushSync(() => setFilter(next)));
  };

  const visibleSignals = useMemo(() => {
    if (filter === 'Latest') return orderedSignals.slice(0, 6);
    if (filter === 'All') return orderedSignals;
    return orderedSignals.filter((s) => s.category === filter);
  }, [orderedSignals, filter]);

  return (
    <section className="home-section" id="studies">
      <header className="section-head">
        <span className="section-index">02</span>
        <h2 className="section-title">
          Latest <em>studies</em>
        </h2>
        <p className="section-lede">
          {orderedSignals.length} full studies, newest first. Filter by the kind of
          work you are making.
        </p>
      </header>

      <div className="home-filter-row">
        <div className="home-filter-pills">
          {categories.map((cat) => {
            const active = filter === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                className={`pill ${active ? 'active' : ''}`}
                aria-pressed={active}
                onClick={() => changeFilter(cat.name)}
                style={{
                  cursor: 'pointer',
                  borderColor: active ? 'var(--green)' : 'var(--border)',
                  background: active ? 'rgba(184, 255, 77, 0.12)' : 'transparent',
                  color: active ? 'var(--green)' : 'var(--text-2)',
                }}
              >
                {cat.name}{' '}
                <span style={{ opacity: 0.65, fontSize: '11px', marginLeft: '3px' }}>
                  ({cat.count})
                </span>
              </button>
            );
          })}
        </div>

        <Link href="/aesthetics" className="pill" style={{ color: 'var(--text)' }}>
          View all {ATLAS_DATA.aesthetics.length} aesthetics →
        </Link>
      </div>

      <div className="bento">
        {visibleSignals.map((s, idx) => {
          const isLead = idx === 0 && visibleSignals.length >= 3;
          const cardClass = isLead
            ? 'bento-feature'
            : idx === 1 || idx === 2
              ? 'bento-third'
              : 'bento-third';
          const traits = 'visualTraits' in s && Array.isArray(s.visualTraits) ? s.visualTraits : [];

          return (
            <TiltCard
              key={s.id}
              className={`bento-card ${cardClass}`}
              name={idx < 12 ? `study-${s.id}` : undefined}
            >
              <Link href={`/aesthetics/${s.id}`} className="bento-card-link">
                <div className="bento-top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="bento-cat">{s.category}</span>
                    <span className="bento-strength">
                      {s.strength === 4 ? '● Critical' : '● High'}
                    </span>
                  </div>
                  {'tag' in s && s.tag ? <span className="bento-tag">{s.tag}</span> : null}
                </div>

                {'image' in s && s.image ? (
                  <div className="bento-media">
                    <img
                      src={s.image as string}
                      alt={s.title}
                      loading="lazy"
                      className="bento-img"
                    />
                  </div>
                ) : null}

                <h3 className="bento-title">{s.title}</h3>
                <p className="bento-desc">{s.desc}</p>

                {isLead && traits.length > 0 && (
                  <div className="bento-traits">
                    {traits.slice(0, 4).map((t) => (
                      <span key={t} className="pill" style={{ fontSize: '11px', padding: '4px 10px' }}>
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="bento-foot">
                  <span className="bento-swatches">
                    {s.palette.map((p) => (
                      <span key={p} style={{ background: p }} title={p} />
                    ))}
                  </span>
                  <span className="bento-use" style={{ marginRight: 'auto' }}>
                    {s.useCase}
                  </span>
                  <span className="bento-open">Open Atlas Entry →</span>
                </div>
              </Link>
            </TiltCard>
          );
        })}
      </div>
    </section>
  );
}
