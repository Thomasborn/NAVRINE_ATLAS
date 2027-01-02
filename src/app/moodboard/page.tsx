import type { Metadata } from 'next';
import PrintButton from '@/components/atlas/PrintButton';
import Link from 'next/link';
import { ATLAS_DATA as D } from '@/data/data';

export const metadata: Metadata = {
  title: 'Moodboards — Navrine Atlas',
  description: 'A curated lookbook of Atlas references you can print or save as a PDF for a client deck.',
};

export default function MoodboardPage() {
  const starterSignals = D.featuredSignals.slice(0, 3);

  return (
    <section>
      <div className="shell" style={{ marginTop: '2rem' }}>
        <div className="section-head">
          <div className="head-meta">
            <span className="eyebrow">Creative Workspace</span>
            <h1 className="section-title">Visual <em>Moodboards</em>.</h1>
            <p className="lede">A curated lookbook of Atlas references. Print or save this board as a PDF for a client deck.</p>
          </div>
          <div className="head-aside">
            <PrintButton label="Export PDF" />
            <Link href="/search" className="pill accent">Explore Atlas</Link>
          </div>
        </div>

        {/* Curated Active Board */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <span className="eyebrow" style={{ color: 'var(--green)' }}>Curated Board · 01</span>
              <h3 style={{ fontSize: '24px', fontWeight: 500, marginTop: '4px' }}>Editorial Lookbook: High-Signal Visual Systems</h3>
            </div>
            <span className="meta">{starterSignals.length} Featured Signals</span>
          </div>

          <div className="bento">
            {starterSignals.map((s) => (
              <article key={s.id} className="signal-card span-2">
                <div className="card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="pill accent">{s.category}</span>
                  <span className="meta">{s.useCase}</span>
                </div>

                {s.image ? (
                  <div className="signal-visual" style={{ height: '180px', borderRadius: 'var(--r-xs)', overflow: 'hidden' }}>
                    <img src={s.image} alt={s.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ) : s.moodClass ? (
                  <div className="signal-visual" style={{ height: '180px', borderRadius: 'var(--r-xs)', overflow: 'hidden' }}>
                    <div className={`mood ${s.moodClass}`} style={{ width: '100%', height: '100%' }}></div>
                  </div>
                ) : null}

                <div>
                  <h4 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '6px' }}>{s.title}</h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.5 }}>{s.desc}</p>
                </div>

                <div className="swatches" style={{ marginTop: 'auto' }}>
                  {s.palette?.map((c: string, i: number) => (
                    <span key={i} className="swatch" style={{ background: c }}></span>
                  ))}
                </div>

                <div className="card-foot" style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
                  <span className="meta">Signal {s.strength}/5</span>
                  <Link href={`/aesthetics/${s.id}`} className="open-link" style={{ color: 'var(--green)' }}>
                    Open Signal →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Create new board prompt */}
        <div style={{ padding: '3rem', textAlign: 'center', background: 'var(--card)', borderRadius: 'var(--r-md)', border: '1px dashed var(--border)', marginTop: '40px' }}>
          <span className="eyebrow" style={{ display: 'block', marginBottom: '8px' }}>Explore the Atlas</span>
          <h3 style={{ marginBottom: '0.75rem', fontSize: '22px', fontWeight: 500 }}>Find More References</h3>
          <p style={{ color: 'var(--text-2)', marginBottom: '1.5rem', maxWidth: '520px', margin: '0 auto 1.5rem' }}>
            Browse aesthetics and prompts for more directions to bring into your next presentation.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/aesthetics" className="btn btn-primary">Browse Aesthetics<span className="btn-icon"></span></Link>
            <Link href="/prompts" className="btn btn-ghost">Browse Prompts<span className="btn-icon"></span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

