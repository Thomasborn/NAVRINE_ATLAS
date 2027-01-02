import type { Metadata } from 'next';
import CatalogLayout from '@/components/atlas/CatalogLayout';
import { ATLAS_DATA as D } from '@/data/data';

export const metadata: Metadata = {
  title: 'Design concepts — Navrine Atlas',
  description: 'UI frameworks, grids and brand systems to use as a starting point for product design.',
};

export default function DesignConceptsPage() {
  const concepts = D.featuredSignals.filter(
    entry => entry.category === 'Product UI' || entry.category === 'Brand System' || entry.category === 'Design Concept'
  );
  
  return (
    <CatalogLayout 
      title="Design Concepts" 
      description="Opinionated directions for product UI and brand systems, built for clarity and impact." 
      entries={concepts} 
    />
  );
}
