import { ATLAS_DATA as D } from './data';

export const aestheticSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Library aesthetics shaped like featured signals, so catalog cards and /aesthetics/[slug] share one entry type
type LibraryAesthetic = {
  name: string;
  traits: string;
  category?: string;
  useCase?: string;
  palette: string[];
  mood: string;
  image?: string;
  gallery?: string[];
};

export const libraryAesthetics = (D.aesthetics as LibraryAesthetic[]).map(a => ({
  id: aestheticSlug(a.name),
  title: a.name,
  desc: a.traits,
  category: a.category || 'Aesthetic',
  useCase: a.useCase || 'Atlas Library Entry',
  palette: a.palette,
  moodClass: a.mood,
  image: a.image,
  gallery: a.gallery || (a.image ? [a.image] : []),
  strength: 3,
}));

// A few library records share a slug with a fuller featured entry. Keep the
// featured version so catalogs have stable keys and a single link per entry.
const seenIds = new Set<string>();
export const allAesthetics = [...D.featuredSignals, ...libraryAesthetics].filter(entry => {
  if (seenIds.has(entry.id)) return false;
  seenIds.add(entry.id);
  return true;
});

export type AestheticEntry = (typeof allAesthetics)[number];

export const findAesthetic = (slug: string) =>
  allAesthetics.find(entry => entry.id === slug);
