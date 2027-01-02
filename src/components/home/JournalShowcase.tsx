import Link from 'next/link';
import { ATLAS_DATA } from '@/data/data';

export default function JournalShowcase() {
  const [feature, ...rest] = ATLAS_DATA.journal;
  const featureSlug = feature.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <section className="home-section" id="journal-preview">
      <header className="section-head">
        <span className="section-index">06</span>
        <h2 className="section-title">
          Field notes on <em>visual culture</em>.
        </h2>
        <p className="section-lede">
          Essays, playbooks, and field notes for designers, founders, and creative
          directors.{' '}
          <Link href="/journal" style={{ color: 'var(--green)' }}>
            All essays →
          </Link>
        </p>
      </header>

      <div className="home-journal-grid">
        <Link href={`/journal/${featureSlug}`} className="home-journal-feature">
          <div className={`home-journal-visual ${feature.visual}`} />
          <div className="home-journal-body">
            <div className="home-journal-meta">{feature.meta.join(' · ')}</div>
            <h3 className="home-journal-title">{feature.title}</h3>
            <p className="home-journal-excerpt">{feature.excerpt}</p>
            <span className="home-journal-read">Read essay →</span>
          </div>
        </Link>

        <div className="home-journal-list">
          {rest.slice(0, 4).map((j) => {
            const slug = j.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            return (
              <Link key={j.title} href={`/journal/${slug}`} className="home-journal-row">
                <div className={`home-journal-thumb ${j.visual}`} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="home-journal-meta">{j.meta.join(' · ')}</div>
                  <h3 className="home-journal-row-title">{j.title}</h3>
                  <p className="home-journal-row-excerpt">{j.excerpt}</p>
                </div>
                <span className="home-journal-read" style={{ whiteSpace: 'nowrap' }}>
                  Read →
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
