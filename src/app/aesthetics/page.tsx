import type { Metadata } from 'next';
import CatalogLayout from '@/components/atlas/CatalogLayout';
import { allAesthetics } from '@/data/aesthetics';

export const metadata: Metadata = {
  title: 'Aesthetics — Navrine Atlas',
  description: 'Curated design movements, technical concepts and visual cultures, with palettes, type and prompts for each.',
};

export default function AestheticsPage() {
  return (
    <CatalogLayout 
      title="Aesthetics and Design Signals" 
      description="Explore curated design movements, technical concepts, visual cultures, and aesthetic specimens mapped by Navrine Atlas." 
      entries={allAesthetics} 
    />
  );
}
