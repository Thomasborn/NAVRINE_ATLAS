'use client';
import { useState, useMemo } from 'react';
import type { AestheticEntry } from '@/data/aesthetics';
import SignalCatalogCard from './SignalCatalogCard';

interface CatalogLayoutProps {
  title: string;
  description: string;
  entries: AestheticEntry[];
}

export default function CatalogLayout({ title, description, entries }: CatalogLayoutProps) {
  const [sort, setSort] = useState<'Newest' | 'A–Z' | 'Signal'>('Newest');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');

  // Collect distinct categories with counts
  const categories = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach((e) => {
      const cat = e.category || 'General';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    const list = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    return [{ name: 'All', count: entries.length }, ...list.map((c) => ({ name: c, count: counts[c] }))];
  }, [entries]);

  const filtered = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return entries.filter((e) => {
      if (selectedCategory !== 'All' && (e.category || 'General') !== selectedCategory) {
        return false;
      }
      if (words.length === 0) return true;
      const hay = [e.title, e.desc, e.category, e.useCase].join(' ').toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [entries, selectedCategory, query]);

  const sorted = useMemo(() => {
    if (sort === 'A–Z') return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'Signal') return [...filtered].sort((a, b) => (b.strength ?? 0) - (a.strength ?? 0));
    // Show most recently added entries first when browsing by Newest
    return [...filtered].reverse();
  }, [filtered, sort]);

  const nextSort = () => setSort(sort === 'Newest' ? 'A–Z' : sort === 'A–Z' ? 'Signal' : 'Newest');

  return (
    <section>
      <div className="shell" style={{ marginTop: '2rem' }}>
        <div className="section-head">
          <div className="head-meta">
            <span className="eyebrow">Atlas Catalog</span>
            <h1 className="section-title">{title}</h1>
            <p className="lede">{description}</p>
          </div>
          <div className="head-aside" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span className="meta">{sorted.length} Entries</span>
            <button type="button" className="pill" onClick={nextSort} style={{ cursor: 'pointer' }}>
              Sort · {sort}
            </button>
          </div>
        </div>

        {/* Inline Live Filter Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            alignItems: 'center',
            marginBottom: '20px',
          }}
        >
          <div
            className="search-bar"
            style={{
              flex: '1 1 280px',
              maxWidth: '460px',
              padding: '10px 14px',
              borderRadius: 'var(--r-pill, 999px)',
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-3)', flexShrink: 0 }}>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              id="catalog-filter"
              name="catalog-filter"
              type="search"
              aria-label={`Filter ${title}`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filter ${title.toLowerCase()} by style, trait, or use case…`}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text)',
                fontSize: '14px',
              }}
            />
            {query && (
              <button
                type="button"
                className="pill"
                onClick={() => setQuery('')}
                style={{ cursor: 'pointer', padding: '2px 8px', fontSize: '11px' }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 2 && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '28px', alignItems: 'center' }}>
            <span className="eyebrow" style={{ marginRight: '6px' }}>Category:</span>
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                className={`pill ${selectedCategory === cat.name ? 'accent active' : ''}`}
                onClick={() => setSelectedCategory(cat.name)}
                style={{
                  cursor: 'pointer',
                  borderColor: selectedCategory === cat.name ? 'var(--blue, #4D8DFF)' : 'var(--border)',
                  background: selectedCategory === cat.name ? 'rgba(77,141,255,0.18)' : 'var(--surface)',
                }}
              >
                {cat.name}{' '}
                <span style={{ opacity: 0.65, fontSize: '11px', marginLeft: '3px' }}>({cat.count})</span>
              </button>
            ))}
          </div>
        )}

        {sorted.length === 0 ? (
          <div className="search-card" style={{ padding: '40px', textAlign: 'center' }}>
            <h3 className="card-title">No matching entries</h3>
            <p className="card-desc" style={{ marginBottom: '16px' }}>
              Try clearing your filter or switching categories.
            </p>
            <button
              type="button"
              className="pill"
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
              }}
              style={{ cursor: 'pointer' }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="bento">
            {sorted.map((s) => (
              <SignalCatalogCard key={s.id} entry={s} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
