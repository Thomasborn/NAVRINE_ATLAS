'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { briefHref } from '@/lib/studio';

// What the visitor was just looking at decides what the studio offers to do with it
const OFFERS: Record<string, string> = {
  aesthetics: 'Use this direction for your brand.',
  prompts: 'Get past the prompt to a finished campaign.',
  assets: 'Need assets made for your brand?',
  'color-palettes': 'Turn a palette into a brand system.',
  typography: 'Get a type system built for your product.',
  journal: 'Put this thinking to work on your brand.',
  'viral-signals': 'Turn a rising signal into your campaign.',
  taste: 'Build a brand that matches your taste.',
  moodboard: 'Take a moodboard through to launch.',
};

const words = (slug: string) => slug.replace(/-+/g, ' ').trim().replace(/^./, (c) => c.toUpperCase());

export default function StudioBand() {
  const [section, slug] = (usePathname() ?? '/').split('/').filter(Boolean);
  // The homepage closes with its own call to action, and these two pages are forms already
  if (!section || section === 'studio' || section === 'submit') return null;

  return (
    <aside className="studio-band" aria-label="Work with Navrine Studio">
      <div className="shell studio-band-in">
        <p className="studio-band-title">{OFFERS[section] ?? 'Bring a direction from the Atlas into your brand.'}</p>
        <div className="studio-band-side">
          <p>Navrine Studio makes the Atlas. We design brands, product interfaces and campaigns from references like these.</p>
          <div className="studio-band-actions">
            <Link href={briefHref(slug && section !== 'studies' && section !== 'journal' ? words(slug) : undefined)} className="btn btn-primary">
              Start a project<span className="btn-icon"></span>
            </Link>
            <Link href="/studio" className="btn btn-ghost">See what we do</Link>
          </div>
        </div>
      </div>
    </aside>
  );
}
