import { notFound } from 'next/navigation';
import Link from 'next/link';
import CopyButton from '@/components/atlas/CopyButton';
import { published } from '@/intelligence/store';
import { related } from '@/intelligence/search';
import { StudyList } from '../StudyList';
import { Interactions } from '../Interactions';
import styles from '../studies.module.css';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ from?: string }> };
const base = 'https://atlas.navrine.com/studies/';
export async function generateMetadata({ params }: Props) {
  const s = published((await params).id);
  if (!s) notFound();
  const url = base + s.id;
  return {
    title: s.seoTitle,
    description: s.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: s.seoTitle,
      description: s.seoDescription,
      images: [{ url: url + '/image', width: s.width, height: s.height, alt: s.alt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: s.seoTitle,
      description: s.seoDescription,
      images: [url + '/image'],
    },
  };
}
export default async function Entry({ params, searchParams }: Props) {
  const s = published((await params).id);
  if (!s) notFound();
  const url = base + s.id;
  const json = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: s.title,
    description: s.description,
    datePublished: new Date(s.created).toISOString(),
    author: { '@type': 'Organization', name: 'Navrine Studio' },
    mainEntityOfPage: url,
    keywords: s.tags,
    image: {
      '@type': 'ImageObject',
      contentUrl: url + '/image',
      width: s.width,
      height: s.height,
      caption: s.alt,
      creditText: s.credit || 'Navrine Studio',
    },
  };
  const more = related(s);
  return (
    <section className={'shell ' + styles.wrap}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, '\\u003c') }}
      />
      <nav>
        <Link href="/studies">All studies</Link>
        <Link href={'/studies?q=' + encodeURIComponent(s.series)}>{s.series}</Link>
      </nav>
      <h1>{s.title}</h1>
      <p className="lede">{s.description}</p>
      <div className={styles.spread}>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            width={s.width}
            height={s.height}
            src={'/studies/' + s.id + '/image'}
            srcSet={'/studies/' + s.id + '/image?small 768w, /studies/' + s.id + '/image ' + s.width + 'w'}
            sizes="(max-width:800px) 94vw, 52vw"
            alt={s.alt}
          />
          <figcaption>
            {s.credit || 'Navrine Studio'} · {s.provider}
          </figcaption>
          <nav>
            {s.palette.map((c) => (
              <Link key={c} href={'/studies?q=' + encodeURIComponent(c)}>
                <i style={{ background: c }} />
                {c}
              </Link>
            ))}
          </nav>
          <Interactions id={s.id} search={(await searchParams).from === 'search'} />
        </figure>
        <article>
          <span className="eyebrow">{s.aesthetic}</span>
          {Object.entries({
            'Art direction': s.analysis,
            Technique: s.technique,
            Production: s.production,
            Materials: s.materials,
            'Cultural context': s.culture,
            Motion: s.motion,
            'Creative prompt': s.prompt,
            Avoid: s.negative,
          }).map(([k, v]) => (
            <div key={k}>
              <h2>{k}</h2>
              <p>{v}</p>
            </div>
          ))}
          <CopyButton text={s.prompt} label="Copy prompt" />
          <nav>
            {s.tags.map((tag) => (
              <Link key={tag} href={'/studies?q=' + encodeURIComponent(tag)}>
                {tag}
              </Link>
            ))}
          </nav>
        </article>
      </div>
      {more.length > 0 && (
        <>
          <h2>Related studies</h2>
          <StudyList entries={more} />
        </>
      )}
    </section>
  );
}
