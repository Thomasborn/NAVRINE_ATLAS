import { notFound } from 'next/navigation';
import { ATLAS_DATA as D } from '@/data/data';
import { Metadata } from 'next';
import PromptDetailView from '@/components/prompts/PromptDetailView';

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = D.prompts.find(e => e.title.toLowerCase().replace(/ /g, '-') === slug);
  if (!entry) return {};
  return {
    title: `${entry.title} — Prompt Pack`,
    description: `AI Prompt for ${entry.category} using ${entry.tool}`,
  };
}

export default async function PromptDetail({ params }: Props) {
  const { slug } = await params;
  const entry = D.prompts.find(e => e.title.toLowerCase().replace(/ /g, '-') === slug);
  
  if (!entry) {
    notFound();
  }

  const related = D.prompts
    .filter(p => p.title !== entry.title)
    .slice(0, 3);

  return <PromptDetailView entry={entry} related={related} />;
}

