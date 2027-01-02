import type { Metadata } from 'next';
import BriefForm from '@/components/studio/BriefForm';
import { STUDIO_EMAIL, STUDIO_SITE } from '@/lib/studio';

export const metadata: Metadata = {
  title: 'Work with Navrine Studio — Navrine Atlas',
  description:
    'Navrine Studio designs brands, product interfaces and campaigns from the visual directions in the Atlas. Send a short project brief.',
  alternates: { canonical: '/studio' },
};

const services = [
  { name: 'Brand and positioning', text: 'An identity that says what your product is worth, in a visual language your first customers recognise.' },
  { name: 'Product UI and UX', text: 'Web applications, dashboards and marketing sites, designed to be used and to convert.' },
  { name: 'Creative direction', text: 'One visual direction across your campaign, photography and motion.' },
  { name: 'Engineering and AI', text: 'The build behind the design: AI infrastructure, technical engineering and data architecture.' },
];

// As published on navrine.com/work
const work = [
  { name: 'Bisniesgo ERP', text: 'Business management software for small and medium companies in Indonesia' },
  { name: 'Paceflux Data', text: 'Real-time data streaming platform for financial clarity' },
  { name: 'Vora Smart AI', text: 'AI agents for automating tasks in corporate workflows' },
];

// 240px thumbnails of the Atlas covers, since the originals are full-size PNGs
const covers: Record<string, string> = {
  Acidwave: '01_Acidwave',
  'Y2K Futurism': '02_Y2K_Futurism',
  'K-Design': '03_K-Design',
  Dreamscape: '04_Dreamscape',
  Hyperbloom: '06_Hyperbloom',
  'Neo-Brutalism': '07_Neo-Brutalism',
};
const directions = Object.entries(covers).map(([title, file]) => ({ title, image: `/images/studio/${file}.webp` }));

export default async function StudioPage({ searchParams }: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { ref } = await searchParams;
  const reference = typeof ref === 'string' ? ref.slice(0, 120) : '';

  return (
    <section className="studio">
      <div className="shell">
        <div className="studio-top">
          <div className="studio-intro">
            <h1 className="studio-title">Turn a reference into your brand.</h1>
            <p className="lede">
              Navrine Studio is the design and creative direction team behind the Atlas. Bring a
              direction you found here and we design the identity, product or campaign around it.
            </p>
            <p className="studio-mail">
              Prefer to write? <a href={`mailto:${STUDIO_EMAIL}`}>{STUDIO_EMAIL}</a>
            </p>
          </div>
          <BriefForm reference={reference} directions={directions} />
        </div>

        <div className="studio-block">
          <h2>What we do</h2>
          <dl className="studio-rows">
            {services.map((s) => (
              <div key={s.name}>
                <dt>{s.name}</dt>
                <dd>{s.text}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="studio-block">
          <h2>Selected work</h2>
          <div>
            <dl className="studio-rows">
              {work.map((w) => (
                <div key={w.name}>
                  <dt>{w.name}</dt>
                  <dd>{w.text}</dd>
                </div>
              ))}
            </dl>
            <div className="studio-more">
              <a href={`${STUDIO_SITE}/work`} className="btn btn-ghost" target="_blank" rel="noopener">See the case studies</a>
              <a href="#brief" className="btn btn-primary">Start a project<span className="btn-icon"></span></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
