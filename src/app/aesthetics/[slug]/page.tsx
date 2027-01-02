import { notFound } from 'next/navigation';
import { allAesthetics, findAesthetic } from '@/data/aesthetics';
import { Metadata } from 'next';
import AestheticDetailView from '@/components/aesthetics/AestheticDetailView';

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = findAesthetic(slug);
  if (!entry) return {};
  return {
    title: `${entry.title} — Navrine Atlas`,
    description: entry.desc,
  };
}

export default async function AestheticDetail({ params }: Props) {
  const { slug } = await params;
  const entry = findAesthetic(slug);
  
  if (!entry) {
    notFound();
  }

  const sameCategory = allAesthetics.filter(a => a.id !== entry.id && a.category === entry.category);
  const others = allAesthetics.filter(a => a.id !== entry.id && a.category !== entry.category);
  const related = [...sameCategory, ...others].slice(0, 3);

  return <AestheticDetailView entry={entry} related={related} />;
}

