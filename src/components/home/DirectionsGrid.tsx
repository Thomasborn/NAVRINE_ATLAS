import Link from 'next/link';
import { findAesthetic } from '@/data/aesthetics';
import AmbientVideo from './AmbientVideo';

const TILES = [
  { id: 'neo-y2k-interface', area: 'lead', video: 'hf-fd7f4f85' },
  { id: 'vintage-pop-campaign', area: 'pop', image: '/images/j4RzdnslwMQ9m2ypjyLMunkrEg.webp' },
  { id: 'urban-night-photography', area: 'night', image: '/images/DClSvUwOCaXSyLk2rABMhD4m8qI.webp' },
  { id: 'asian-pop-music-visual', area: 'wave', image: '/images/trPHwYVXViGATyESSLBTGIbw0E4.webp' },
  { id: 'premium-dark-dashboard', area: 'dash', image: '/images/8LLv1jWx3eJ2ZCgHN5SXxDceQ.webp' },
];

export default function DirectionsGrid() {
  return (
    <section className="home-section" id="signals">
      <header className="section-head">
        <span className="section-index">01</span>
        <h2 className="section-title">
          High-signal <em>directions</em> right now.
        </h2>
        <p className="section-lede">
          Five visual directions our editors are tracking across product, music,
          fashion, and creator culture. Open one for its palette, traits, and prompts.
        </p>
      </header>

      <div className="directions">
        {TILES.map(({ id, area, video, image }) => {
          const entry = findAesthetic(id);
          if (!entry) return null;
          return (
            <Link key={id} href={`/aesthetics/${id}`} className={`direction direction-${area}`}>
              {video ? (
                <AmbientVideo name={video} className="direction-media" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="" loading="lazy" className="direction-media" />
              )}
              <span className="direction-body">
                <span className="direction-swatches" aria-hidden="true">
                  {entry.palette.slice(0, 5).map((hex) => (
                    <span key={hex} style={{ background: hex }} />
                  ))}
                </span>
                <span className="direction-title">{entry.title}</span>
                <span className="direction-desc">{entry.desc}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
