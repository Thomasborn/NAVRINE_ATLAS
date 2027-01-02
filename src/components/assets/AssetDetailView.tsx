'use client';
import Link from 'next/link';
import { briefHref, mailto } from '@/lib/studio';

interface AssetDetailViewProps {
  entry: {
    title: string;
    cat: string;
    format: string;
    size: string;
    visual: string;
  };
  related: Array<{
    title: string;
    cat: string;
    format: string;
    size: string;
    visual: string;
  }>;
}

export default function AssetDetailView({ entry, related }: AssetDetailViewProps) {
  const mailSubject = `Asset request: ${entry.title} (${entry.format})`;
  const mailBody = `Hi Navrine Atlas team,\n\nI would like to request the asset pack for:\n${entry.title} (${entry.cat})\nFormat: ${entry.format} · ${entry.size}\n\nThanks!`;

  return (
    <section className="detail-section">
      <div className="shell">
        {/* Navigation & Breadcrumbs */}
        <div className="detail-header">
          <div className="detail-nav-row">
            <div className="detail-breadcrumbs">
              <Link href="/assets">← All Assets</Link>
              <span className="sep">/</span>
              <span>{entry.cat}</span>
              <span className="sep">/</span>
              <span style={{ color: 'var(--text)' }}>{entry.title}</span>
            </div>

            <div className="detail-badges">
              <span className="pill accent">{entry.format}</span>
              <span className="pill">{entry.size}</span>
              <span className="pill" style={{ color: 'var(--green)' }}>Verified Asset</span>
            </div>
          </div>

          <div className="detail-hero">
            <div className="detail-title-group">
              <span className="eyebrow">Production-Ready Creative Asset</span>
              <h1 className="detail-title">{entry.title}</h1>
              <p className="detail-lede">
                High-fidelity {entry.cat.toLowerCase()} package configured for modern design workflows. Ready to integrate directly into active projects.
              </p>
            </div>

            <a
              href={mailto(mailSubject, mailBody)}
              className="btn btn-primary"
              style={{ marginTop: '8px' }}
            >
              Request Asset ({entry.size})<span className="btn-icon"></span>
            </a>
          </div>
        </div>

        {/* 2-Column Responsive Detail Layout */}
        <div className="detail-layout">
          {/* Main Column */}
          <div className="detail-col-main">
            {/* Visual Showcase Card */}
            <div className="detail-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ position: 'relative', width: '100%', height: '420px', background: 'var(--surface-1)' }}>
                <div className={`mood ${entry.visual}`} style={{ width: '100%', height: '100%' }} />
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: '24px 28px',
                    background: 'linear-gradient(to top, rgba(7,7,7,0.92) 0%, rgba(7,7,7,0.4) 60%, transparent 100%)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                  }}
                >
                  <div>
                    <span className="eyebrow" style={{ color: 'var(--cream)', marginBottom: '4px', display: 'block' }}>Specimen Preview</span>
                    <h3 style={{ fontSize: '20px', fontWeight: 500, color: '#fff' }}>{entry.title}</h3>
                  </div>
                  <span className="pill" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
                    {entry.format} · {entry.size}
                  </span>
                </div>
              </div>
            </div>

            {/* Asset Manifest & Details */}
            <div className="detail-card">
              <div className="detail-card-head">
                <span className="detail-card-title">Package Manifest</span>
              </div>
              <div style={{ fontSize: '15px', lineHeight: 1.8, color: 'var(--text-2)' }}>
                <p style={{ marginBottom: '16px', color: 'var(--text)', fontSize: '16.5px' }}>
                  This asset has been verified and packaged for production speed. It includes raw master files, pre-styled templates, and export presets.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginTop: '16px' }}>
                  <div style={{ padding: '16px', background: 'var(--surface)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                    <span className="eyebrow" style={{ display: 'block', marginBottom: '6px' }}>Included Files</span>
                    <p style={{ fontSize: '13.5px', color: 'var(--text)' }}>Master .{entry.format.toLowerCase()} files, SVG icons, PNG textures</p>
                  </div>
                  <div style={{ padding: '16px', background: 'var(--surface)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                    <span className="eyebrow" style={{ display: 'block', marginBottom: '6px' }}>Licensing</span>
                    <p style={{ fontSize: '13.5px', color: 'var(--text)' }}>Commercial &amp; Editorial use allowed</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="detail-col-side">
            {/* Specs Card */}
            <div className="detail-card">
              <div className="detail-card-head">
                <span className="detail-card-title">Asset Specifications</span>
              </div>

              <div className="detail-specs-table">
                <div className="detail-spec-row">
                  <span className="detail-spec-key">File Format</span>
                  <span className="detail-spec-val" style={{ color: 'var(--green)' }}>{entry.format}</span>
                </div>
                <div className="detail-spec-row">
                  <span className="detail-spec-key">File Size</span>
                  <span className="detail-spec-val">{entry.size}</span>
                </div>
                <div className="detail-spec-row">
                  <span className="detail-spec-key">Category</span>
                  <span className="detail-spec-val">{entry.cat}</span>
                </div>
                <div className="detail-spec-row">
                  <span className="detail-spec-key">Compatibility</span>
                  <span className="detail-spec-val">Figma · Adobe · Web</span>
                </div>
              </div>

              <a
                href={mailto(mailSubject, mailBody)}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
              >
                Request Master Files<span className="btn-icon"></span>
              </a>
            </div>

            {/* Support Note */}
            <div className="detail-card" style={{ background: 'var(--surface-1)' }}>
              <span className="eyebrow" style={{ marginBottom: '4px' }}>Custom Asset Bundles</span>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.5 }}>
                Need custom bespoke templates or component libraries designed specifically for your brand system?
              </p>
              <Link href={briefHref(entry.title)} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center' }}>
                Start a project<span className="btn-icon"></span>
              </Link>
            </div>
          </div>
        </div>

        {/* Related Assets */}
        {related.length > 0 && (
          <div style={{ marginTop: '72px' }}>
            <div className="section-head" style={{ marginBottom: '28px' }}>
              <div className="head-meta">
                <span className="eyebrow">Discover More</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 400 }}>
                  Related Creative Assets
                </h3>
              </div>
              <div className="head-aside">
                <Link href="/assets" className="pill">All Assets →</Link>
              </div>
            </div>

            <div className="detail-related-grid">
              {related.map((a) => {
                const slug = a.title.toLowerCase().replace(/ /g, '-');
                return (
                  <article key={a.title} className="detail-card" style={{ padding: '24px' }}>
                    <div style={{ height: '140px', borderRadius: 'var(--r-xs)', overflow: 'hidden', marginBottom: '12px' }}>
                      <div className={`mood ${a.visual}`} style={{ width: '100%', height: '100%' }} />
                    </div>

                    <div className="detail-card-head" style={{ paddingBottom: '8px' }}>
                      <span className="pill accent" style={{ fontSize: '11px', padding: '3px 8px' }}>{a.format}</span>
                      <span className="meta">{a.size}</span>
                    </div>

                    <h4 style={{ fontSize: '18px', fontWeight: 500, margin: '6px 0' }}>{a.title}</h4>
                    <span className="meta" style={{ color: 'var(--text-3)' }}>{a.cat}</span>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                      <Link href={`/assets/${slug}`} className="open-link" style={{ color: 'var(--green)' }}>
                        View Asset →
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
