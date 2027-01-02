'use client';
import { useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { allAesthetics } from '@/data/aesthetics';

const QUICK_CHIPS = [
  'FRUTIGER AERO',
  'LIQUID GLASS UI',
  '1-BIT DITHER',
  'INDONESIAN VERNACULAR',
  'NAIVE DESIGN',
  'VECTORHEART',
  'METALHEART',
  'BLOB TRACKING',
  'INDIE SLEAZE',
  'LOCAL HERITAGE FUTURE',
  'PSX LOW-POLY',
  'BIOPUNK',
];

const FACET_LINKS = [
  { label: 'Category', href: '/categories' },
  { label: 'Aesthetics', href: '/aesthetics' },
  { label: 'Design Concepts', href: '/design-concepts' },
  { label: 'Photography', href: '/photography' },
  { label: 'Palettes', href: '/color-palettes' },
  { label: 'Prompts', href: '/prompts' },
  { label: 'Taste Index', href: '/taste' },
];

export default function SearchSignalsBar() {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const matches = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    return [...allAesthetics]
      .reverse()
      .filter((entry) => {
        const hay = [entry.title, entry.desc, entry.category, entry.useCase]
          .join(' ')
          .toLowerCase();
        return words.every((w) => hay.includes(w));
      })
      .slice(0, 6);
  }, [query]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <section className="home-section search-signals-section" aria-label="Search the Atlas">
      <div className="framer-search-shell">
        <div className="framer-search-head">
          <div>
            <span className="eyebrow" style={{ color: 'var(--green)' }}>
              LIVE INDEX · {allAesthetics.length} ENTRIES
            </span>
            <h2 className="section-title" style={{ marginTop: '8px' }}>
              Search the <em>signals</em>
            </h2>
            <p className="framer-search-lede">
              Cross-reference aesthetics, visual cultures, UI systems, photography
              styles, and brand concepts across the entire Atlas.
            </p>
          </div>

          <div className="framer-facet-row">
            {FACET_LINKS.map((f) => (
              <Link key={f.label} href={f.href} className="pill">
                {f.label}
              </Link>
            ))}
          </div>
        </div>

        <form onSubmit={onSubmit} className="framer-search-form">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ color: 'var(--text-3)', flexShrink: 0 }}
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="home-atlas-search"
            name="q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search aesthetics, trends, prompts, photography styles, or brand concepts…"
            aria-label="Search Atlas signals"
          />
          {query && (
            <button
              type="button"
              className="pill"
              onClick={() => setQuery('')}
              style={{ fontSize: '11px' }}
            >
              Clear
            </button>
          )}
          <button type="submit" className="btn btn-primary framer-search-btn">
            Search
          </button>
        </form>

        {/* Instant live results preview when typing */}
        {matches.length > 0 && (
          <div className="framer-live-results" role="region" aria-live="polite">
            {matches.map((item) => (
              <Link
                key={item.id}
                href={`/aesthetics/${item.id}`}
                className="framer-live-item"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="framer-live-thumb"
                  />
                )}
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="framer-live-title">{item.title}</div>
                  <div className="framer-live-meta">
                    {item.category} · {item.useCase}
                  </div>
                </div>
                <span style={{ color: 'var(--green)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                  Open →
                </span>
              </Link>
            ))}
          </div>
        )}

        <div className="framer-chips-wrap">
          <span className="eyebrow" style={{ marginRight: '6px' }}>
            Try a query
          </span>
          {QUICK_CHIPS.map((chip) => (
            <Link
              key={chip}
              href={`/search?q=${encodeURIComponent(chip.toLowerCase())}`}
              className="framer-chip"
            >
              {chip}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
