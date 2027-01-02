'use client';
import { useState } from 'react';
import Link from 'next/link';

interface PromptDetailViewProps {
  entry: {
    title: string;
    category: string;
    tool: string;
    body: string;
    tags: string[];
  };
  related: Array<{
    title: string;
    category: string;
    tool: string;
    body: string;
    tags: string[];
  }>;
}

export default function PromptDetailView({ entry, related }: PromptDetailViewProps) {
  const [copied, setCopied] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const rawText = entry.body.replace(/<[^>]+>/g, '');
  const wordCount = rawText.split(/\s+/).filter(Boolean).length;
  const charCount = rawText.length;

  const handleCopyMain = () => {
    navigator.clipboard?.writeText(rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyRelated = (idx: number, body: string) => {
    const text = body.replace(/<[^>]+>/g, '');
    navigator.clipboard?.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <section className="detail-section">
      <div className="shell">
        {/* Navigation & Breadcrumbs */}
        <div className="detail-header">
          <div className="detail-nav-row">
            <div className="detail-breadcrumbs">
              <Link href="/prompts">← All Prompts</Link>
              <span className="sep">/</span>
              <span>{entry.category}</span>
              <span className="sep">/</span>
              <span style={{ color: 'var(--text)' }}>{entry.title}</span>
            </div>

            <div className="detail-badges">
              <span className="pill accent">{entry.tool}</span>
              <span className="pill">Pack #{entry.tags.length > 0 ? entry.tags[0] : 'Curated'}</span>
            </div>
          </div>

          <div className="detail-hero">
            <div className="detail-title-group">
              <span className="eyebrow">Tuned AI Generation Prompt</span>
              <h1 className="detail-title">{entry.title}</h1>
              <p className="detail-lede">
                Engineered for {entry.tool}. Designed for consistent creative direction, cinematic lighting, and editorial composition.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyMain}
              className="btn btn-primary"
              style={{ flexShrink: 0, marginTop: '8px' }}
            >
              {copied ? 'Copied to Clipboard ✓' : 'Copy Prompt'}
              <span className="btn-icon"></span>
            </button>
          </div>
        </div>

        {/* 2-Column Responsive Detail Layout */}
        <div className="detail-layout">
          {/* Main Column */}
          <div className="detail-col-main">
            {/* The Prompt Terminal Box */}
            <div className="detail-card">
              <div className="detail-card-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: 'var(--green)',
                      display: 'inline-block',
                      boxShadow: '0 0 10px var(--green)',
                    }}
                  />
                  <span className="detail-card-title">Prompt Script</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span className="meta">{wordCount} words · {charCount} chars</span>
                  <button
                    type="button"
                    onClick={handleCopyMain}
                    className={`pill ${copied ? 'active' : ''}`}
                    style={{ padding: '4px 12px', fontSize: '11px' }}
                  >
                    {copied ? 'Copied ✓' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="prompt-terminal">
                <div className="prompt-terminal-bar">
                  <span>Engine: {entry.tool}</span>
                  <span>Syntax: Natural Language + Parameter Flags</span>
                </div>
                <div
                  className="prompt-terminal-content"
                  dangerouslySetInnerHTML={{ __html: entry.body }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', paddingTop: '4px' }}>
                <span style={{ fontSize: '12.5px', color: 'var(--text-3)' }}>
                  Tip: Paste directly into {entry.tool} web UI or Discord bot without altering flag punctuation.
                </span>
                <button
                  type="button"
                  onClick={handleCopyMain}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    color: 'var(--green)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                >
                  {copied ? '✓ Copied' : 'Copy Clean Text →'}
                </button>
              </div>
            </div>

            {/* Prompt Mechanics & Breakdown */}
            <div className="detail-card">
              <div className="detail-card-head">
                <span className="detail-card-title">Prompt Mechanics &amp; Styling Guide</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                <div style={{ padding: '16px', background: 'var(--surface)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                  <span className="eyebrow" style={{ display: 'block', marginBottom: '6px' }}>Target Medium</span>
                  <p style={{ fontSize: '13.5px', color: 'var(--text-2)' }}>{entry.category}</p>
                </div>
                <div style={{ padding: '16px', background: 'var(--surface)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                  <span className="eyebrow" style={{ display: 'block', marginBottom: '6px' }}>Recommended Tool</span>
                  <p style={{ fontSize: '13.5px', color: 'var(--text-2)' }}>{entry.tool}</p>
                </div>
                <div style={{ padding: '16px', background: 'var(--surface)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                  <span className="eyebrow" style={{ display: 'block', marginBottom: '6px' }}>Aspect Ratio</span>
                  <p style={{ fontSize: '13.5px', color: 'var(--text-2)' }}>
                    {entry.body.includes('--ar 1:1') ? '1:1 Square' : entry.body.includes('--ar 16:9') ? '16:9 Landscape' : '1:1 Default'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="detail-col-side">
            {/* Specifications Card */}
            <div className="detail-card">
              <div className="detail-card-head">
                <span className="detail-card-title">Prompt Metadata</span>
              </div>

              <div className="detail-specs-table">
                <div className="detail-spec-row">
                  <span className="detail-spec-key">Tool</span>
                  <span className="detail-spec-val" style={{ color: 'var(--green)' }}>{entry.tool}</span>
                </div>
                <div className="detail-spec-row">
                  <span className="detail-spec-key">Category</span>
                  <span className="detail-spec-val">{entry.category}</span>
                </div>
                <div className="detail-spec-row">
                  <span className="detail-spec-key">Words</span>
                  <span className="detail-spec-val">{wordCount}</span>
                </div>
                <div className="detail-spec-row">
                  <span className="detail-spec-key">Format</span>
                  <span className="detail-spec-val">Midjourney / Flux Script</span>
                </div>
              </div>
            </div>

            {/* Tags Card */}
            <div className="detail-card">
              <div className="detail-card-head">
                <span className="detail-card-title">Discovered Tags</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {entry.tags.map((t) => (
                  <Link
                    key={t}
                    href={`/search?q=${encodeURIComponent(t)}`}
                    className="pill"
                    style={{ transition: 'all 0.2s ease' }}
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            </div>

            {/* Quick Action Box */}
            <div className="detail-card" style={{ background: 'var(--surface-1)' }}>
              <span className="eyebrow" style={{ marginBottom: '4px' }}>Ready to generate?</span>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.5 }}>
                Copy this prompt directly into your model workspace or save the parameter style for your creative lookbook.
              </p>
              <button
                type="button"
                onClick={handleCopyMain}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {copied ? 'Copied ✓' : 'Copy Clean Prompt'}
                <span className="btn-icon"></span>
              </button>
            </div>
          </div>
        </div>

        {/* Related Prompts Grid */}
        {related.length > 0 && (
          <div style={{ marginTop: '72px' }}>
            <div className="section-head" style={{ marginBottom: '28px' }}>
              <div className="head-meta">
                <span className="eyebrow">More in the Catalog</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 400 }}>
                  Related Prompts
                </h3>
              </div>
              <div className="head-aside">
                <Link href="/prompts" className="pill">View All Prompts →</Link>
              </div>
            </div>

            <div className="detail-related-grid">
              {related.map((p, idx) => {
                const slug = p.title.toLowerCase().replace(/ /g, '-');
                return (
                  <article key={p.title} className="detail-card" style={{ padding: '24px' }}>
                    <div className="detail-card-head" style={{ paddingBottom: '12px' }}>
                      <span className="pill accent" style={{ fontSize: '11px', padding: '3px 8px' }}>{p.tool}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyRelated(idx, p.body)}
                        className={`pill ${copiedIdx === idx ? 'active' : ''}`}
                        style={{ fontSize: '11px', padding: '3px 8px' }}
                      >
                        {copiedIdx === idx ? 'Copied ✓' : 'Copy'}
                      </button>
                    </div>

                    <h4 style={{ fontSize: '17px', fontWeight: 500, margin: '4px 0' }}>{p.title}</h4>

                    <div
                      style={{
                        padding: '12px',
                        background: '#090909',
                        borderRadius: 'var(--r-xs)',
                        border: '1px solid var(--border)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '12px',
                        color: 'var(--text-2)',
                        maxHeight: '70px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        lineHeight: 1.5,
                      }}
                      dangerouslySetInnerHTML={{ __html: p.body }}
                    />

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '8px' }}>
                      <span className="meta">{p.category}</span>
                      <Link href={`/prompts/${slug}`} className="open-link" style={{ color: 'var(--green)' }}>
                        Open →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
