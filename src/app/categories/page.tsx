import Link from 'next/link';
import { Metadata } from 'next';
import { ATLAS_DATA as D } from '@/data/data';
import { allAesthetics } from '@/data/aesthetics';

export const metadata: Metadata = {
  title: 'Categories Directory — Navrine Atlas',
  description: 'Explore curated visual culture, digital aesthetics, photography studies, and design systems categorized by Navrine Studio.',
};

export default function CategoriesPage() {
  const allSignals = allAesthetics;

  const categories = [
    {
      id: 'aesthetics',
      name: 'Aesthetics & Movements',
      subtitle: 'Micro-cultures, retro revivals, and digital subgenres shaping contemporary screens.',
      image: '/images/01_Acidwave.png',
      count: allSignals.filter(s => s.category === 'Aesthetic').length,
      href: '/aesthetics',
      tags: ['Frutiger Aero', 'Vectorheart', 'Metalheart', 'PSX Low-Poly', 'Blob Tracking', 'Acidwave'],
      badge: 'Core Catalog',
    },
    {
      id: 'design-concepts',
      name: 'Design Concepts & UI Systems',
      subtitle: 'Opinionated UI frameworks, structural grids, and telemetry systems built for product designers.',
      image: '/images/08_Neo-Swiss.png',
      count: allSignals.filter(s => s.category === 'Product UI' || s.category === 'Design Concept' || s.category === 'Brand System').length,
      href: '/design-concepts',
      tags: ['Liquid Glass UI', 'Naive Design', 'IndieWeb Skins', 'Neo-Swiss Grid', 'Dark Telemetry'],
      badge: 'Product & System',
    },
    {
      id: 'visual-culture',
      name: 'Visual Culture & Typographic Syntax',
      subtitle: 'Cross-cultural visual experiments, zine printing resurgences, and bilingual editorial layouts.',
      image: '/images/03_K-Design.png',
      count: allSignals.filter(s => s.category === 'Visual Culture' || s.category === 'Poster' || s.category === 'Music Visual').length,
      href: '/visual-culture',
      tags: ['1-Bit Dither', 'Risograph Cartography', 'Indonesian Vernacular', 'Local Heritage Future', 'K-Design'],
      badge: 'Editorial & Brand',
    },
    {
      id: 'photography',
      name: 'Photography & Macro Studies',
      subtitle: 'Lighting directions, lens techniques, and cellular botanical captures for brand lookbooks.',
      image: '/images/06_Hyperbloom.png',
      count: allSignals.filter(s => s.category === 'Photography' || s.category === 'Campaign').length,
      href: '/photography',
      tags: ['Indie Sleaze', 'Cyanotype & Indigo', 'Alpine Utility', 'Hyperbloom Botanicals', 'Urban Night'],
      badge: 'Campaign & Lens',
    },
    {
      id: 'taste',
      name: 'Taste Index & Matrix',
      subtitle: 'Multi-axis positioning matrix analyzing aesthetic tension between minimal, maximal, classic, and raw.',
      image: '/images/07_Neo-Brutalism.png',
      count: D.tasteProfiles.length,
      href: '/taste',
      tags: ['Premium Dark', 'Editorial Brutalism', 'Quiet Luxury', 'Urban Pop', 'Chrome Future'],
      badge: 'Strategic Matrix',
    },
    {
      id: 'trends',
      name: 'Rising Trends & Signals',
      subtitle: 'Real-time creative intelligence identifying aesthetic shifts before they saturate mainstream feeds.',
      image: '/images/02_Y2K_Futurism.png',
      count: D.featuredSignals.length,
      href: '/trends',
      tags: ['Acidwave Fluid', 'Tactile Brutalism', 'Kinetic Monospace', 'Thermal Radiance', 'Hyperbloom'],
      badge: 'Macro Shift',
    },
  ];

  return (
    <section>
      <div className="shell" style={{ marginTop: '2rem' }}>
        <div className="section-head">
          <div className="head-meta">
            <span className="eyebrow">Taxonomy Directory</span>
            <h1 className="section-title">Atlas <em>Categories</em>.</h1>
            <p className="lede">
              Navigate the complete visual intelligence database by domain—from experimental aesthetic movements and design systems to editorial visual culture and macro photography.
            </p>
          </div>
          <div className="head-aside">
            <span className="pill accent">6 Core Taxonomies</span>
          </div>
        </div>

        <div className="bento" style={{ marginTop: '2rem' }}>
          {categories.map((cat) => (
            <article key={cat.id} className="signal-card span-3" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="pill accent">{cat.badge}</span>
                <span className="meta">{cat.count} Entries</span>
              </div>

              <div
                style={{
                  position: 'relative',
                  height: '220px',
                  borderRadius: 'var(--r-xs, 6px)',
                  overflow: 'hidden',
                  margin: '8px 0 16px 0',
                  background: '#070707',
                  border: '1px solid var(--border)'
                }}
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(7,7,7,0.85) 0%, rgba(7,7,7,0.2) 60%, transparent 100%)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    padding: '16px 20px',
                  }}
                >
                  <h3 style={{ fontSize: '20px', fontWeight: 600, color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.6)' }}>
                    {cat.name}
                  </h3>
                </div>
              </div>

              <p className="card-desc" style={{ marginBottom: '16px', flexGrow: 1 }}>
                {cat.subtitle}
              </p>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '20px' }}>
                {cat.tags.map((t) => (
                  <span
                    key={t}
                    style={{
                      fontSize: '11.5px',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      background: 'var(--surface-1, rgba(255,255,255,0.04))',
                      border: '1px solid var(--border)',
                      color: 'var(--text-2)',
                      fontFamily: 'var(--font-mono)'
                    }}
                  >
                    #{t}
                  </span>
                ))}
              </div>

              <div className="card-foot" style={{ marginTop: 'auto', paddingTop: '14px', borderTop: '1px solid var(--border)' }}>
                <span className="meta">View Catalog</span>
                <Link href={cat.href} className="open-link" style={{ color: 'var(--blue, #4D8DFF)' }}>
                  Browse {cat.name.split(' ')[0]} <span className="arr">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
