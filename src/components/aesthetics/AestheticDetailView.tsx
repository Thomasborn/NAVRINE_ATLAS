'use client';
import { useState } from 'react';
import Link from 'next/link';
import { briefHref } from '@/lib/studio';

interface AestheticDetailViewProps {
  entry: {
    id: string;
    title: string;
    desc: string;
    category: string;
    useCase: string;
    palette?: string[];
    moodClass?: string;
    strength?: number;
    tag?: string;
    image?: string;
    gallery?: string[];
    visualTraits?: string[];
    typographyStyle?: string;
    photographyStyle?: string;
    uiStyle?: string;
    creativeInsights?: {
      distinctiveElements?: string;
      reusableDecisions?: string[];
      navrineTakeaways?: string;
      recommendedClients?: string[];
      antiPatterns?: string[];
    };
    sourceUrl?: string;
    sourcePlatform?: string;
    collection?: string;
  };
  related: Array<{
    id: string;
    title: string;
    desc: string;
    category: string;
    useCase: string;
    palette?: string[];
    moodClass?: string;
    image?: string;
  }>;
}

export default function AestheticDetailView({ entry, related }: AestheticDetailViewProps) {
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  const copyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex);
    setCopiedColor(hex);
    setTimeout(() => setCopiedColor(null), 1800);
  };

  const copyAllPalette = () => {
    if (!entry.palette) return;
    navigator.clipboard?.writeText(entry.palette.join(', '));
    setCopiedColor('ALL');
    setTimeout(() => setCopiedColor(null), 1800);
  };

  return (
    <section className="detail-section">
      <div className="shell">
        {/* Navigation & Breadcrumbs */}
        <div className="detail-header">
          <div className="detail-nav-row">
            <div className="detail-breadcrumbs">
              <Link href="/aesthetics">← All Aesthetics</Link>
              <span className="sep">/</span>
              <span>{entry.category}</span>
              <span className="sep">/</span>
              <span style={{ color: 'var(--text)' }}>{entry.title}</span>
            </div>

            <div className="detail-badges">
              <span className="pill accent">{entry.category}</span>
              {entry.tag && <span className="pill" style={{ color: 'var(--green)', borderColor: 'rgba(184,255,77,0.3)' }}>{entry.tag}</span>}
              <span className="pill">Signal: {entry.strength === 4 ? 'Critical' : 'High'}</span>
            </div>
          </div>

          <div className="detail-hero">
            <div className="detail-title-group">
              <span className="eyebrow">Visual Culture &amp; Aesthetic Signal</span>
              <h1 className="detail-title">{entry.title}</h1>
              <p className="detail-lede">{entry.desc}</p>
            </div>

            <div className="detail-badges" style={{ marginTop: '8px' }}>
              <Link href={`/search?q=${encodeURIComponent(entry.title)}`} className="btn btn-ghost">
                Search Signals<span className="btn-icon"></span>
              </Link>
              <Link href={briefHref(entry.title)} className="btn btn-primary">
                Use this for my brand<span className="btn-icon"></span>
              </Link>
            </div>
          </div>
        </div>

        {/* 2-Column Responsive Detail Layout */}
        <div className="detail-layout">
          {/* Main Column */}
          <div className="detail-col-main">
            {/* Visual Showcase Box — Unobstructed 16:9 display with clean footer */}
            {entry.image ? (
              <div className="detail-card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', background: '#070709' }}>
                  <img
                    src={entry.image}
                    alt={entry.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div
                  style={{
                    padding: '18px 24px',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '12px',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'var(--surface-1)',
                  }}
                >
                  <div>
                    <span className="eyebrow" style={{ color: 'var(--cream)', marginBottom: '2px', display: 'block' }}>
                      Verified Visual Specimen
                    </span>
                    <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text)' }}>{entry.title}</span>
                  </div>
                  <a href={entry.image} target="_blank" rel="noreferrer" className="pill" style={{ color: 'var(--green)' }}>
                    Open Full Resolution ↗
                  </a>
                </div>
              </div>
            ) : entry.moodClass && (
              <div className="detail-card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', background: 'var(--surface-1)' }}>
                  <div className={`mood ${entry.moodClass}`} style={{ width: '100%', height: '100%' }} />
                </div>
                <div
                  style={{
                    padding: '18px 24px',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'var(--surface-1)',
                  }}
                >
                  <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text)' }}>{entry.title} Visual Specimen</span>
                  <span className="pill">Mood: {entry.moodClass.replace('mood-', '')}</span>
                </div>
              </div>
            )}

            {/* Visual Variations & Specimen Gallery */}
            {entry.gallery && entry.gallery.length > 0 && (
              <div className="detail-card">
                <div className="detail-card-head">
                  <span className="detail-card-title">Visual Variations &amp; Style Studies</span>
                  <span className="meta">{entry.gallery.length} Plates</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginTop: '12px' }}>
                  {entry.gallery.map((imgSrc, idx) => (
                    <div
                      key={idx}
                      style={{
                        position: 'relative',
                        height: '240px',
                        borderRadius: 'var(--r-sm)',
                        overflow: 'hidden',
                        border: '1px solid var(--border)',
                        background: '#070707'
                      }}
                    >
                      <img
                        src={imgSrc}
                        alt={`${entry.title} Variation ${idx + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease' }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          padding: '10px 14px',
                          background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <span style={{ fontSize: '11px', color: 'var(--text-2)', fontFamily: 'var(--font-mono)' }}>Specimen {idx + 1}</span>
                        <a
                          href={imgSrc}
                          target="_blank"
                          rel="noreferrer"
                          style={{ fontSize: '11px', color: 'var(--green)', textDecoration: 'none' }}
                        >
                          View Hi-Res ↗
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Editorial Overview Card */}
            <div className="detail-card">
              <div className="detail-card-head">
                <span className="detail-card-title">Editorial Perspective &amp; Direction Specs</span>
              </div>
              <div style={{ fontSize: '15.5px', lineHeight: 1.8, color: 'var(--text-2)' }}>
                <p style={{ marginBottom: '16px', color: 'var(--text)', fontSize: '17px', lineHeight: 1.6 }}>
                  {entry.desc}
                </p>
                {entry.visualTraits && entry.visualTraits.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                    {entry.visualTraits.map((trait) => (
                      <span key={trait} className="pill accent" style={{ fontSize: '12px' }}>
                        {trait}
                      </span>
                    ))}
                  </div>
                )}
                {(entry.typographyStyle || entry.photographyStyle || entry.uiStyle) && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', marginTop: '8px' }}>
                    {entry.typographyStyle && (
                      <div style={{ padding: '16px', background: 'var(--surface)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                        <span className="eyebrow" style={{ display: 'block', marginBottom: '6px' }}>Typography</span>
                        <p style={{ fontSize: '14px', color: 'var(--text)', lineHeight: 1.5 }}>{entry.typographyStyle}</p>
                      </div>
                    )}
                    {entry.photographyStyle && (
                      <div style={{ padding: '16px', background: 'var(--surface)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                        <span className="eyebrow" style={{ display: 'block', marginBottom: '6px' }}>Photography &amp; Render</span>
                        <p style={{ fontSize: '14px', color: 'var(--text)', lineHeight: 1.5 }}>{entry.photographyStyle}</p>
                      </div>
                    )}
                    {entry.uiStyle && (
                      <div style={{ padding: '16px', background: 'var(--surface)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                        <span className="eyebrow" style={{ display: 'block', marginBottom: '6px' }}>UI &amp; Layout</span>
                        <p style={{ fontSize: '14px', color: 'var(--text)', lineHeight: 1.5 }}>{entry.uiStyle}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Use Case & Deployment Card */}
            <div className="detail-card">
              <div className="detail-card-head">
                <span className="detail-card-title">Application &amp; Use Cases</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                <div style={{ padding: '20px', background: 'var(--surface)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                  <span className="eyebrow" style={{ display: 'block', marginBottom: '8px' }}>Primary Industry</span>
                  <p style={{ fontSize: '15px', color: 'var(--text)', fontWeight: 500 }}>{entry.useCase}</p>
                </div>
                <div style={{ padding: '20px', background: 'var(--surface)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                  <span className="eyebrow" style={{ display: 'block', marginBottom: '8px' }}>Recommended Mediums</span>
                  <p style={{ fontSize: '15px', color: 'var(--text)', fontWeight: 500 }}>Product Landing Pages, Lookbooks, Poster Campaigns</p>
                </div>
              </div>
            </div>

            {/* Navrine Creative Intelligence Card */}
            {entry.creativeInsights && (
              <div className="detail-card">
                <div className="detail-card-head">
                  <span className="detail-card-title">Navrine Creative Intelligence</span>
                </div>
                
                {entry.creativeInsights.distinctiveElements && (
                  <div style={{ marginBottom: '20px' }}>
                    <span className="eyebrow" style={{ display: 'block', marginBottom: '6px' }}>What Makes It Distinctive</span>
                    <p style={{ fontSize: '15px', color: 'var(--text-1)', lineHeight: 1.6 }}>{entry.creativeInsights.distinctiveElements}</p>
                  </div>
                )}

                {entry.creativeInsights.navrineTakeaways && (
                  <div style={{ marginBottom: '20px', padding: '16px 20px', background: 'rgba(184,255,77,0.06)', borderRadius: 'var(--r-sm)', border: '1px solid rgba(184,255,77,0.2)' }}>
                    <span className="eyebrow" style={{ color: 'var(--green)', display: 'block', marginBottom: '6px' }}>What NAVRINE Learns From It</span>
                    <p style={{ fontSize: '14.5px', color: 'var(--text)', lineHeight: 1.6 }}>{entry.creativeInsights.navrineTakeaways}</p>
                  </div>
                )}

                {entry.creativeInsights.reusableDecisions && entry.creativeInsights.reusableDecisions.length > 0 && (
                  <div style={{ marginBottom: '20px' }}>
                    <span className="eyebrow" style={{ display: 'block', marginBottom: '8px' }}>Reusable Design Decisions</span>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {entry.creativeInsights.reusableDecisions.map((d: string, idx: number) => (
                        <li key={idx} style={{ fontSize: '14px', color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ color: 'var(--green)' }}>✓</span> {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {entry.creativeInsights.recommendedClients && entry.creativeInsights.recommendedClients.length > 0 && (
                  <div style={{ marginBottom: '20px' }}>
                    <span className="eyebrow" style={{ display: 'block', marginBottom: '8px' }}>Best Fit Industries &amp; Clients</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {entry.creativeInsights.recommendedClients.map((c: string) => (
                        <span key={c} className="pill" style={{ fontSize: '12px' }}>{c}</span>
                      ))}
                    </div>
                  </div>
                )}

                {entry.creativeInsights.antiPatterns && entry.creativeInsights.antiPatterns.length > 0 && (
                  <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                    <span className="eyebrow" style={{ color: 'var(--red, #ff5555)', display: 'block', marginBottom: '8px' }}>What to Avoid When Adapting</span>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {entry.creativeInsights.antiPatterns.map((a: string, idx: number) => (
                        <li key={idx} style={{ fontSize: '14px', color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ color: '#ff5555' }}>✕</span> {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar Column */}
          <div className="detail-col-side">
            {/* Style Code & Palette Card */}
            <div className="detail-card">
              <div className="detail-card-head">
                <span className="detail-card-title">Color Palette Code</span>
                {entry.palette && entry.palette.length > 0 && (
                  <button
                    type="button"
                    onClick={copyAllPalette}
                    className="pill"
                    style={{ fontSize: '11px', padding: '3px 8px' }}
                  >
                    {copiedColor === 'ALL' ? 'Copied ✓' : 'Copy All'}
                  </button>
                )}
              </div>

              {entry.palette && entry.palette.length > 0 && (
                <div>
                  <div className="palette-bar-lg">
                    {entry.palette.map((c, i) => (
                      <div
                        key={i}
                        className="palette-swatch-item"
                        style={{ background: c }}
                        title={`Click to copy ${c}`}
                        onClick={() => copyHex(c)}
                      />
                    ))}
                  </div>

                  <div className="palette-chips-grid">
                    {entry.palette.map((c, i) => (
                      <div
                        key={i}
                        className="palette-chip"
                        onClick={() => copyHex(c)}
                        title="Click to copy hex code"
                      >
                        <span className="palette-chip-dot" style={{ background: c }} />
                        <span className="palette-chip-hex">
                          {copiedColor === c ? '✓ Copied' : c}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Aesthetic Specifications */}
            <div className="detail-card">
              <div className="detail-card-head">
                <span className="detail-card-title">Signal Attributes</span>
              </div>

              <div className="detail-specs-table">
                <div className="detail-spec-row">
                  <span className="detail-spec-key">Movement</span>
                  <span className="detail-spec-val">{entry.title}</span>
                </div>
                <div className="detail-spec-row">
                  <span className="detail-spec-key">Category</span>
                  <span className="detail-spec-val">{entry.category}</span>
                </div>
                <div className="detail-spec-row">
                  <span className="detail-spec-key">Best For</span>
                  <span className="detail-spec-val">{entry.useCase}</span>
                </div>
                <div className="detail-spec-row">
                  <span className="detail-spec-key">Signal</span>
                  <span className="detail-spec-val" style={{ color: 'var(--green)' }}>{entry.strength === 4 ? 'Critical' : 'High'}</span>
                </div>
              </div>
            </div>

            {/* Direct Studio Request */}
            <div className="detail-card" style={{ background: 'var(--surface-1)' }}>
              <span className="eyebrow" style={{ marginBottom: '4px' }}>Creative Direction</span>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.5 }}>
                Need to implement this aesthetic into your brand identity, launch deck, or product UI?
              </p>
              <Link href={briefHref(entry.title)} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Start a project<span className="btn-icon"></span>
              </Link>
            </div>
          </div>
        </div>

        {/* Related Aesthetics Grid */}
        {related.length > 0 && (
          <div style={{ marginTop: '72px' }}>
            <div className="section-head" style={{ marginBottom: '28px' }}>
              <div className="head-meta">
                <span className="eyebrow">Explore the Library</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 400 }}>
                  Related Aesthetic Signals
                </h3>
              </div>
              <div className="head-aside">
                <Link href="/aesthetics" className="pill">All Aesthetics →</Link>
              </div>
            </div>

            <div className="detail-related-grid">
              {related.map((item) => (
                <article key={item.id} className="detail-card" style={{ padding: '24px' }}>
                  {item.image ? (
                    <div style={{ height: '140px', borderRadius: 'var(--r-xs)', overflow: 'hidden', marginBottom: '12px' }}>
                      <img src={item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ) : item.moodClass ? (
                    <div style={{ height: '140px', borderRadius: 'var(--r-xs)', overflow: 'hidden', marginBottom: '12px' }}>
                      <div className={`mood ${item.moodClass}`} style={{ width: '100%', height: '100%' }} />
                    </div>
                  ) : null}

                  <div className="detail-card-head" style={{ paddingBottom: '8px' }}>
                    <span className="pill accent" style={{ fontSize: '11px', padding: '3px 8px' }}>{item.category}</span>
                  </div>

                  <h4 style={{ fontSize: '18px', fontWeight: 500, margin: '6px 0' }}>{item.title}</h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.5, marginBottom: '12px' }}>
                    {item.desc.length > 90 ? `${item.desc.substring(0, 90)}...` : item.desc}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                    <span className="meta">{item.useCase}</span>
                    <Link href={`/aesthetics/${item.id}`} className="open-link" style={{ color: 'var(--green)' }}>
                      Explore →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
