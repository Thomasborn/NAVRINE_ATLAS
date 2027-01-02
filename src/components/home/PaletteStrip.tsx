import Link from 'next/link';
import { ATLAS_DATA } from '@/data/data';
import { aestheticSlug } from '@/data/aesthetics';

export default function PaletteStrip() {
  const ordered = [...ATLAS_DATA.aesthetics].reverse();

  return (
    <section className="home-section" id="palettes">
      <header className="section-head">
        <span className="section-index">03</span>
        <h2 className="section-title">Working <em>Palettes</em></h2>
        <p className="section-lede">
          {ATLAS_DATA.aesthetics.length} aesthetic systems, each reduced to its working colors.{' '}
          <Link href="/color-palettes" style={{ color: 'var(--green)', textDecoration: 'none' }}>
            Copy all hex codes →
          </Link>
        </p>
      </header>
      <div className="palette-strip">
        {ordered.map((a) => (
          <Link
            key={a.name}
            href={`/aesthetics/${aestheticSlug(a.name)}`}
            className="palette-chip"
            style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
          >
            <div className="palette-bars">
              {a.palette.map((p) => (
                <span key={p} style={{ background: p }} title={p} />
              ))}
            </div>
            <h3>{a.name}</h3>
            <p>{a.traits}</p>
            <p style={{ marginTop: '8px', fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-2)' }}>
              {a.palette.join(' · ')}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
