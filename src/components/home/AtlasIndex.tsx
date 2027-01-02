import Link from 'next/link';
import { ATLAS_DATA } from '@/data/data';
import AmbientVideo from './AmbientVideo';

const STATS = [
  { value: ATLAS_DATA.featuredSignals.length, label: 'Atlas signals', href: '/trends' },
  { value: ATLAS_DATA.aesthetics.length, label: 'Aesthetics tracked', href: '/aesthetics' },
  { value: ATLAS_DATA.viralSignals.length, label: 'Viral patterns', href: '/viral-signals' },
  { value: ATLAS_DATA.prompts.length, label: 'AI prompts', href: '/prompts' },
];

const FEATURED = [
  { id: 'frutiger-aero', image: '/images/frutiger_aero.webp' },
  { id: 'liquid-glass-ui', image: '/images/liquid_glass_ui.webp' },
  { id: '1-bit-dither', image: '/images/one_bit_dither.webp' },
  { id: 'indonesian-vernacular', image: '/images/indonesian_vernacular.webp' },
];

export default function AtlasIndex() {
  const byId = new Map(ATLAS_DATA.featuredSignals.map((s) => [s.id, s]));

  return (
    <section className="home-section atlas-index" aria-label="What is in the Atlas">
      <div className="atlas-index-top">
        <div className="atlas-stats">
          {STATS.map((s) => (
            <Link key={s.href} href={s.href} className="atlas-stat">
              <span className="atlas-stat-num">{s.value}</span>
              <span className="atlas-stat-label">{s.label}</span>
            </Link>
          ))}
        </div>
        <div className="atlas-index-film">
          <AmbientVideo name="hf-3099d3e4" className="atlas-index-video" />
        </div>
      </div>

      <div className="atlas-featured">
        {FEATURED.map(({ id, image }) => {
          const entry = byId.get(id);
          if (!entry) return null;
          return (
            <Link key={id} href={`/aesthetics/${id}`} className="framer-variant-card">
              <span className="framer-variant-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="" loading="lazy" className="framer-variant-img" />
              </span>
              <span className="framer-variant-body">
                <span className="framer-variant-title">{entry.title.split(':')[0]}</span>
                <span className="framer-variant-dots" aria-hidden="true">
                  {entry.palette.slice(0, 4).map((hex) => (
                    <span key={hex} style={{ background: hex }} />
                  ))}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
