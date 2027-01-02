'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { allAesthetics } from '@/data/aesthetics';
import SignalCatalogCard from '@/components/atlas/SignalCatalogCard';

// useSearchParams needs a Suspense boundary to keep the page prerenderable
export default function SearchPage() {
  return (
    <section id="search">
      <div className="shell" style={{ marginTop: '2rem' }}>
        <div className="section-head">
          <div className="head-meta">
            <span className="eyebrow">Atlas Search</span>
            <h1 className="section-title">Search the <em>signals</em>.</h1>
            <p className="lede">Find Atlas aesthetics and visual signals by name, category, description, or use case.</p>
          </div>
        </div>

        <Suspense><Search /></Suspense>
      </div>
    </section>
  );
}

function Search() {
  const [q, setQ] = useState(useSearchParams().get("q") ?? "");
  const [category, setCategory] = useState('All');
  const categories = ['All', ...new Set(allAesthetics.map(entry => entry.category))];
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const entries = [...allAesthetics].reverse().filter(entry => {
    if (category !== 'All' && entry.category !== category) return false;
    const hay = [entry.title, entry.desc, entry.category, entry.useCase].join(' ').toLowerCase();
    return words.every(word => hay.includes(word));
  });

  return (
    <>
        <a className="pill" style={{ marginBottom: '1rem' }} href={'/studies?q=' + encodeURIComponent(q)}>Search visual studies →</a>
        <div className="search-card">
          <div className="search-bar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7"/>
              <path d="m20 20-3.5-3.5"/>
            </svg>
            <input
              id="atlas-search"
              name="q"
              aria-label="Search Atlas entries"
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search aesthetics, photography styles, or design concepts…"
            />
            {q && <button type="button" className="pill" onClick={() => setQ('')} aria-label="Clear search">Clear</button>}
          </div>

          <div className="search-chips-label">Browse by category</div>
          <div className="search-chips">
            {categories.map(c => (
              <button key={c} type="button" className={`pill ${category === c ? 'active' : ''}`} aria-pressed={category === c} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginTop: '4rem' }}>
          <p className="meta" aria-live="polite" style={{ marginBottom: '1rem' }}>{entries.length} {entries.length === 1 ? 'entry' : 'entries'} found</p>
          {entries.length === 0 && (
            <div className="search-card">
              <h3 className="card-title">No matching entries</h3>
              <p className="card-desc">Try a broader term or clear the category filter.</p>
              <button type="button" className="pill" onClick={() => { setQ(''); setCategory('All'); }}>Show all entries</button>
            </div>
          )}
          <div className="bento">
            {entries.map(s => (
              <SignalCatalogCard key={s.id} entry={s} />
            ))}
          </div>
        </div>
    </>
  );
}
