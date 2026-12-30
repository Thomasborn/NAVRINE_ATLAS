import Link from 'next/link';

import type { Study } from '@/intelligence/model';
import styles from './studies.module.css';

export const views = {
  Archive: 'description',
  Aesthetics: 'aesthetic',
  Photography: 'production',
  'Art direction': 'analysis',
  Culture: 'culture',
  Materials: 'materials',
  Color: 'palette',
  Prompts: 'prompt',
  Series: 'series',
} as const;
export type View = keyof typeof views;
export function StudyList({
  entries,
  search = false,
  view = 'Archive',
}: {
  entries: Study[];
  search?: boolean;
  view?: View;
}) {
  return (
    <div className={styles.grid}>
      {entries.map((s) => (
        <Link key={s.id} href={'/studies/' + s.id + (search ? '?from=search' : '')}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            loading="lazy"
            width={s.width}
            height={s.height}
            src={'/studies/' + s.id + '/image?small'}
            alt={s.alt}
          />
          <span className="eyebrow">{s.series}</span>
          <h2>{s.title}</h2>
          {view === 'Color' ? (
            <p>
              {s.palette.map((c) => (
                <span key={c}>
                  <i style={{ background: c }} />
                  {c}{' '}
                </span>
              ))}
            </p>
          ) : (
            <p>{s[views[view]]}</p>
          )}
        </Link>
      ))}
    </div>
  );
}
