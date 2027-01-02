'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ATLAS_DATA } from '@/data/data';

export default function PromptsShowcase() {
  const orderedPrompts = useMemo(() => [...ATLAS_DATA.prompts].reverse(), []);
  const tools = useMemo(
    () => ['All', ...Array.from(new Set(orderedPrompts.map((p) => p.tool)))],
    [orderedPrompts],
  );
  const [selectedTool, setSelectedTool] = useState('All');
  const [copiedTitle, setCopiedTitle] = useState<string | null>(null);

  const shown = useMemo(() => {
    const list =
      selectedTool === 'All'
        ? orderedPrompts
        : orderedPrompts.filter((p) => p.tool === selectedTool);
    return list.slice(0, 6);
  }, [orderedPrompts, selectedTool]);

  const copyPrompt = (title: string, body: string) => {
    const clean = body.replace(/<[^>]+>/g, '');
    navigator.clipboard?.writeText(clean);
    setCopiedTitle(title);
    setTimeout(() => setCopiedTitle(null), 1600);
  };

  return (
    <section className="home-section" id="prompts-preview">
      <header className="section-head">
        <span className="section-index">04</span>
        <h2 className="section-title">
          A <em>prompt</em> pack for every direction.
        </h2>
        <p className="section-lede">
          Tuned prompts for image generation, UI systems, posters, and brand
          identities — tagged by model and ready to copy.{' '}
          <Link href="/prompts" style={{ color: 'var(--green)' }}>
            Browse all {ATLAS_DATA.prompts.length} prompts →
          </Link>
        </p>
      </header>

      <div className="home-filter-row">
        <div className="home-filter-pills">
          {tools.map((tool) => {
            const active = selectedTool === tool;
            return (
              <button
                key={tool}
                type="button"
                className={`pill ${active ? 'active' : ''}`}
                onClick={() => setSelectedTool(tool)}
                style={{
                  cursor: 'pointer',
                  borderColor: active ? 'var(--blue)' : 'var(--border)',
                  background: active ? 'rgba(77, 141, 255, 0.14)' : 'transparent',
                  color: active ? 'var(--text)' : 'var(--text-2)',
                }}
              >
                {tool === 'All' ? 'Filter · All Tools' : tool}
              </button>
            );
          })}
        </div>
        <Link href="/prompts" className="pill">
          Open Prompt Library →
        </Link>
      </div>

      <div className="home-prompt-grid">
        {shown.map((p) => {
          const slug = p.title.toLowerCase().replace(/ /g, '-');
          const isCopied = copiedTitle === p.title;
          return (
            <article key={p.title} className="home-prompt-card">
              <div className="home-prompt-top">
                <span className="pill accent" style={{ fontSize: '11px' }}>
                  {p.tool}
                </span>
                <span className="meta">{p.category}</span>
              </div>

              <h3 className="home-prompt-title">{p.title}</h3>

              <div className="home-prompt-body">
                <button
                  type="button"
                  className={`home-prompt-copy ${isCopied ? 'copied' : ''}`}
                  onClick={() => copyPrompt(p.title, p.body)}
                >
                  {isCopied ? 'Copied ✓' : 'Copy'}
                </button>
                <p dangerouslySetInnerHTML={{ __html: p.body }} />
              </div>

              <div className="home-prompt-foot">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {p.tags.map((t) => (
                    <span key={t} className="pill" style={{ fontSize: '10.5px', padding: '4px 10px' }}>
                      {t}
                    </span>
                  ))}
                </div>
                <Link href={`/prompts/${slug}`} className="home-prompt-open">
                  Open →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
