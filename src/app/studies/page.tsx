import Link from 'next/link';
import { discover } from '@/intelligence/search';
import { StudyList, views, type View } from './StudyList';
import styles from './studies.module.css';
export const metadata = { title: 'Visual studies · Navrine Atlas', alternates: { canonical: '/studies' } };
export default async function Studies({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; view?: string }>;
}) {
  const p = await searchParams;
  const q = typeof p.q === 'string' ? p.q.slice(0, 180) : '';
  const page = Math.min(10000, Math.max(1, parseInt(p.page || '1') || 1));
  const view: View =
    typeof p.view === 'string' && Object.hasOwn(views, p.view) ? (p.view as View) : 'Archive';
  const items = discover(view === 'Photography' ? q + ' photo' : q, (page - 1) * 18, 19);
  const url = '?q=' + encodeURIComponent(q) + '&view=' + encodeURIComponent(view) + '&page=';
  return (
    <section className={'shell ' + styles.wrap}>
      <span className="eyebrow">Navrine Atlas / Archive</span>
      <h1>Visual studies</h1>
      <form>
        <input type="hidden" name="view" value={view} />
        <input
          name="q"
          aria-label="Search visual studies"
          defaultValue={q}
          placeholder="Find a material, technique, color or series"
        />
        <button className="pill">Search</button>
      </form>
      <nav>
        {Object.keys(views).map((f) => (
          <Link
            key={f}
            style={{ color: f === view ? 'var(--green)' : undefined }}
            aria-current={view === f ? 'page' : undefined}
            href={'/studies?view=' + encodeURIComponent(f) + '&q=' + encodeURIComponent(q)}
          >
            {f}
          </Link>
        ))}
      </nav>
      {items.length ? (
        <StudyList entries={items.slice(0, 18)} search={!!q} view={view} />
      ) : (
        <p>
          {q ? 'No matching studies.' : 'No studies have been published yet.'}{' '}
          <Link href="/visual-culture">Browse Visual Culture →</Link>
        </p>
      )}
      <nav>
        {page > 1 && <Link href={url + (page - 1)}>Previous</Link>}
        {items.length > 18 && <Link href={url + (page + 1)}>Next</Link>}
      </nav>
    </section>
  );
}
