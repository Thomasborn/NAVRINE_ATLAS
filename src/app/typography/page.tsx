'use client';
import { useState } from 'react';
import { ATLAS_DATA as D } from '@/data/data';

export default function TypographyPage() {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const fonts = D.tasteProfiles.map(p => ({
    name: p.name,
    type: p.type,
    personality: p.personality,
  }));

  const copyFontStack = (idx: number, type: string) => {
    navigator.clipboard?.writeText(type);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1600);
  };

  return (
    <section>
      <div className="shell" style={{ marginTop: '2rem' }}>
        <div className="section-head">
          <div className="head-meta">
            <span className="eyebrow">Visual Assets</span>
            <h1 className="section-title"><em>Typography</em> Stacks.</h1>
            <p className="lede">Curated typography systems paired with cultural movements in the Atlas. Clean editorial hierarchies, expressive serif headers, and technical monospace accents.</p>
          </div>
          <div className="head-aside">
            <span className="pill">Web &amp; Print Typography</span>
          </div>
        </div>

        <div className="bento">
          {fonts.map((f, idx) => (
            <article key={idx} className="signal-card span-2" style={{ justifyContent: 'space-between' }}>
              <div>
                <div className="card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="pill accent">{f.name}</span>
                  <span className="meta">{f.personality}</span>
                </div>

                <div style={{ margin: '1.5rem 0 1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '16px', marginBottom: '8px' }}>
                    <span className="display" style={{ fontSize: '3.5rem', lineHeight: 1 }}>Aa</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', color: 'var(--text-3)' }}>0123456789</span>
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>{f.type}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-2)', lineHeight: 1.5 }}>
                    Primary display and interface pairing selected for {f.personality.toLowerCase()} aesthetics.
                  </p>
                </div>
              </div>

              <div className="card-foot" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <span className="meta" style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-3)' }}>
                  CSS Stack
                </span>
                <button
                  type="button"
                  onClick={() => copyFontStack(idx, f.type)}
                  className="pill"
                  style={{
                    fontSize: '11px',
                    padding: '3px 10px',
                    borderColor: copiedIdx === idx ? 'var(--green)' : 'var(--border)',
                    color: copiedIdx === idx ? 'var(--green)' : 'var(--text)',
                  }}
                >
                  {copiedIdx === idx ? 'Copied Stack ✓' : 'Copy Stack'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

