import { docs, rows } from './store';
import type { Study } from './model';

const terms = (query: string) => [...new Set(query.toLowerCase().match(/[\p{L}\p{N}]+/gu))].slice(0, 10);
// Expand the concept, keeping the original query token. Terms are vetted editorial vocabulary.
// Per-study relatedTerms supplied by the art desk provide topic-specific vocabulary beyond this seed.
const concepts = [
  ['lighting', 'light', 'illumination'],
  ['shadow', 'shade', 'chiaroscuro'],
  ['muted', 'desaturated', 'subdued'],
  ['texture', 'surface', 'tactile'],
  ['type', 'lettering', 'typography'],
  ['negative', 'whitespace', 'empty'],
  ['film', 'analog', 'analogue'],
  ['architecture', 'buildings', 'architectural'],
  ['photography', 'photographic', 'photo'],
  ['urban', 'street', 'city'],
  ['seaside', 'coastal', 'maritime'],
  ['print', 'risograph', 'screenprint', 'riso'],
  ['monochrome', 'grayscale', 'greyscale'],
  ['duotone', 'bicolor', 'two-tone'],
];
function expand(word: string) {
  const synonyms = concepts.find((group) => group.includes(word)) || [word];
  return '(' + synonyms.map((w) => '"' + w + '"*').join(' OR ') + ')';
}
export function discover(query: string, offset = 0, limit = 18) {
  if (!process.env.ATLAS_PRIVATE_DIR) return [];
  const words = terms(query.slice(0, 180));
  if (!words.length)
    return docs<Study>('SELECT doc FROM studies ORDER BY created DESC LIMIT ? OFFSET ?', limit, offset);
  return docs<Study>(
    `SELECT s.doc FROM study_index i JOIN studies s ON s.id=i.id
    WHERE study_index MATCH ? ORDER BY bm25(study_index,0,6,4,2,1),s.created DESC LIMIT ? OFFSET ?`,
    words.map(expand).join(' AND '),
    limit,
    offset,
  );
}
export function related(study: Study) {
  const words = terms([study.series, study.aesthetic, ...study.tags, ...study.relatedTerms].join(' '));
  if (!words.length) return [];
  return docs<Study>(
    `SELECT s.doc FROM study_index i JOIN studies s ON s.id=i.id
    WHERE study_index MATCH ? AND s.id<>? ORDER BY rank LIMIT 4`,
    words.map((w) => '"' + w + '"').join(' OR '),
    study.id,
  );
}
export function studyMap() {
  if (!process.env.ATLAS_PRIVATE_DIR) return [];
  return rows<{ id: string; created: number }>('SELECT id,created FROM studies');
}
