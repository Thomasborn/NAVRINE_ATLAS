import Link from 'next/link';
import type { AestheticEntry } from '@/data/aesthetics';

export default function SignalCatalogCard({ entry }: { entry: AestheticEntry }) {
  const tag = 'tag' in entry && entry.tag ? (entry.tag as string) : null;

  return (
    <article className="signal-card span-2">
      <div className="card-top">
        <span className="pill accent">{entry.category}</span>
        {tag && (
          <span
            className="pill"
            style={{
              color: 'var(--green)',
              borderColor: 'rgba(184, 255, 77, 0.3)',
              fontSize: '11px',
            }}
          >
            {tag}
          </span>
        )}
      </div>

      <Link
        href={`/aesthetics/${entry.id}`}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          flex: 1,
          textDecoration: 'none',
          color: 'inherit',
        }}
      >
        {entry.image ? (
          <div
            className="signal-visual"
            style={{
              position: 'relative',
              overflow: 'hidden',
              width: '100%',
              aspectRatio: '16 / 9',
              flex: 'none',
              borderRadius: 'var(--r-xs, 6px)',
              background: '#0a0a0c',
            }}
          >
            <img
              src={entry.image}
              alt={entry.title}
              loading="lazy"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          </div>
        ) : entry.moodClass ? (
          <div
            className="signal-visual"
            style={{
              width: '100%',
              aspectRatio: '16 / 9',
              flex: 'none',
            }}
          >
            <div className={`mood ${entry.moodClass}`}></div>
          </div>
        ) : null}

        <div>
          <div className="card-title">{entry.title}</div>
          <p className="card-desc">{entry.desc}</p>
        </div>
      </Link>

      <div className="swatches">
        {entry.palette?.map((c: string, i: number) => (
          <span key={i} className="swatch" style={{ background: c }} title={c}></span>
        ))}
      </div>

      <div className="card-foot">
        <span className="meta">{entry.useCase}</span>
        <Link href={`/aesthetics/${entry.id}`} className="open-link">
          Open Atlas Entry <span className="arr">→</span>
        </Link>
      </div>
    </article>
  );
}
