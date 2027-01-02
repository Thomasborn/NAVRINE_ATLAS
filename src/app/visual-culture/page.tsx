import type { Metadata } from 'next';
import Link from 'next/link';
import CatalogLayout from '@/components/atlas/CatalogLayout';
import { allAesthetics } from '@/data/aesthetics';

export const metadata: Metadata = {
  title: 'Visual culture — Navrine Atlas',
  description: 'Cross-cultural visual experiments, print revivals and editorial layouts in the Atlas.',
};

export default function VisualCulturePage() {
  return (
    <>
    <CatalogLayout
      title="Visual Culture"
      description="The full spectrum of aesthetics, campaigns, and visual movements currently tracked in the Atlas."
      entries={allAesthetics}
    />
    <div className="shell" style={{ paddingBottom: '4rem' }}><Link className="pill" href="/studies">Explore visual studies →</Link></div>
    </>
  );
}
