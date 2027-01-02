import type { Metadata } from 'next';
import CatalogLayout from '@/components/atlas/CatalogLayout';
import { ATLAS_DATA as D } from '@/data/data';

export const metadata: Metadata = {
  title: 'Photography styles — Navrine Atlas',
  description: 'Lighting directions, lens techniques and photography styles for brand lookbooks.',
};

export default function PhotographyPage() {
  const photography = D.featuredSignals.filter(entry => entry.category === 'Photography' || entry.category === 'Campaign');
  
  return (
    <CatalogLayout 
      title="Photography Studies" 
      description="Curated photography directions for brand, editorial, and campaign work." 
      entries={photography} 
    />
  );
}
