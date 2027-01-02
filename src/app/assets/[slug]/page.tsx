import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ATLAS_DATA as D } from '@/data/data';
import AssetDetailView from '@/components/assets/AssetDetailView';

type Props = {
  params: Promise<{ slug: string }>
}

const find = (slug: string) => D.assets.find(e => e.title.toLowerCase().replace(/ /g, '-') === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = find((await params).slug);
  return entry ? { title: `${entry.title} — Navrine Atlas`, description: `${entry.title}: ${entry.cat}, ${entry.format}. Request it from Navrine Studio.` } : {};
}

export default async function AssetDetail({ params }: Props) {
  const { slug } = await params;
  const entry = find(slug);
  
  if (!entry) {
    notFound();
  }

  const related = D.assets
    .filter(a => a.title !== entry.title)
    .slice(0, 3);

  return <AssetDetailView entry={entry} related={related} />;
}

