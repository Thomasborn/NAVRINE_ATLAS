'use client';
import { useState } from 'react';
import { ATLAS_DATA as D } from '@/data/data';
import CopyButton from '@/components/atlas/CopyButton';

export default function ColorPalettesPage() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const palettes = D.tasteProfiles.map(p => ({
    name: p.name,
    colors: p.palette,
    use: p.industries,
    source: 'Taste Index',
  })).concat(D.aesthetics.map(a => ({
    name: a.name,
    colors: a.palette,
    use: a.traits,
    source: 'Aesthetics',
  })));

  const handleCopySingle = (hex: string) => {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1600);
  };

  return (
    <section>
      <div className="shell" style={{ marginTop: '2rem' }}>
        <div className="section-head">
          <div className="head-meta">
            <span className="eyebrow">Visual Assets</span>
            <h1 className="section-title">Color <em>Palettes</em>.</h1>
            <p className="lede">The precise color values driving modern design concepts, extracted from our taste index and aesthetic library. Click any swatch to copy its hex code.</p>
          </div>
          <div className="head-aside">
            <CopyButton label="Copy all hex codes" text={palettes.map(p => `${p.name}: ${p.colors.join(', ')}`).join('\n')} />
          </div>
        </div>

        <div className="bento">
          {palettes.map((p, idx) => (
            <article key={idx} className="signal-card span-2">
              <div className="card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="pill accent">{p.name}</span>
                <span className="meta">{p.source}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                {/* Visual Swatch Bar */}
                <div style={{ display: 'flex', height: '64px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                  {p.colors.map((c: string, i: number) => (
                    <div
                      key={i}
                      onClick={() => handleCopySingle(c)}
                      title={`Click to copy ${c}`}
                      style={{
                        flex: 1,
                        background: c,
                        cursor: 'pointer',
                        transition: 'flex 0.2s ease',
                      }}
                    />
                  ))}
                </div>

                {/* Hex code chips */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                  {p.colors.map((c: string, i: number) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleCopySingle(c)}
                      className="pill"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.75rem',
                        padding: '3px 8px',
                        background: copiedHex === c ? 'var(--card-hi)' : 'var(--surface)',
                        borderColor: copiedHex === c ? 'var(--green)' : 'var(--border)',
                        color: copiedHex === c ? 'var(--green)' : 'var(--text-2)',
                      }}
                    >
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: c, display: 'inline-block', marginRight: 4 }} />
                      {copiedHex === c ? 'Copied ✓' : c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="card-foot" style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="meta" style={{ fontSize: '0.8rem', maxWidth: '65%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.use}
                </span>
                <CopyButton label="Copy" text={p.colors.join(', ')} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

