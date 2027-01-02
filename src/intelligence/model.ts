import { z } from 'zod';

export const axes = [
  'object',
  'product',
  'location',
  'architecture',
  'culture',
  'era',
  'material',
  'weather',
  'season',
  'subject',
  'camera angle',
  'composition',
  'narrative',
  'scale',
  'environment',
  'medium',
] as const;
export const weights = {
  aesthetics: 20,
  realism: 15,
  originality: 20,
  alignment: 15,
  composition: 10,
  culture: 10,
  editorial: 10,
};
export const fields = [
  'subject',
  'artDirection',
  'hierarchy',
  'colorAndTone',
  'lighting',
  'perspectiveAndLens',
  'materials',
  'placementAndSpace',
  'graphicsAndType',
  'environment',
  'culturalContext',
  'mood',
  'imperfections',
  'motionAndRhythm',
  'narrative',
  'decisions',
  'transferablePrinciples',
  'whyItWorks',
] as const;
const line = z.string().trim().min(1).max(2400);
export const dnaSchema = z.object({
  ...(Object.fromEntries(fields.map((k) => [k, line])) as Record<(typeof fields)[number], typeof line>),
  classifications: z.array(line).min(1).max(12),
  qualified: z.boolean(),
  rationale: line,
});
export const conceptSchema = z.object({
  title: line.max(140),
  description: line,
  subject: line,
  composition: line,
  narrative: line,
  changes: z.array(z.enum(axes)).min(3).max(16),
  prompt: line,
  negative: line,
  production: line,
  technique: line,
  analysis: line,
  culture: line,
  materials: line,
  motion: line,
  aesthetic: line,
  tags: z.array(line).min(2).max(20),
  relatedTerms: z.array(line).min(2).max(20),
  series: line,
  seoTitle: line.max(120),
  seoDescription: line.max(320),
  alt: line,
  instagram: line,
  pinterest: line,
  threads: line,
});
export const plansSchema = z.object({ concepts: z.array(conceptSchema).min(3).max(5) });
const score = z.number().min(0).max(100);
export const evaluationSchema = z.object({
  scores: z.object(
    Object.fromEntries(Object.keys(weights).map((k) => [k, score])) as Record<
      keyof typeof weights,
      typeof score
    >,
  ),
  critical: z.array(line).max(32),
  critique: line,
});
export const engines = ['manual', 'anthropic', 'openai', 'gemini'] as const;
// Anthropic models read images but do not produce them.
export const imageEngines = ['manual', 'openai', 'gemini'] as const;
export const maxFrames = 20;
export const settingsSchema = z.object({
  vision: z.enum(engines).default('manual'),
  image: z.enum(imageEngines).default('manual'),
  count: z.number().int().min(3).max(5).default(3),
  axes: z.array(z.enum(axes)).min(3).default(['subject', 'composition', 'narrative', 'material']),
  direction: z.string().max(800).default(''),
});
export const assignmentSchema = settingsSchema.pick({ vision: true, image: true });
export type Assignment = z.infer<typeof assignmentSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type DNA = z.infer<typeof dnaSchema>;
export type Concept = z.infer<typeof conceptSchema>;
export type Evaluation = z.infer<typeof evaluationSchema>;
export type Stage = 'analyze' | 'plan' | 'render' | 'evaluate';
export type Screen = Evaluation & { total: number; nearest: number; distance: number; pass: boolean };
export type Descriptor = { hash: string; vector: number[]; palette: string[]; width: number; height: number };
export type Frame = Descriptor & { id: string; second?: number };
export type Reference = {
  id: string;
  url: string;
  creator: string;
  caption: string;
  hashtags: string[];
  published: string;
  collection: string;
  frames: Frame[];
  imported: number;
  synced: number;
  dna?: DNA;
  source: string;
};
export type Job = {
  id: string;
  ref: string;
  stage: Stage;
  settings: Settings;
  state:
    | 'queued'
    | 'running'
    | 'manual'
    | 'error'
    | 'review'
    | 'approved'
    | 'published'
    | 'rejected'
    | 'done'
    | 'unqualified';
  created: number;
  updated: number;
  tries: number;
  attempt: number;
  due: number;
  lease?: string;
  error?: string;
  concept?: Concept;
  frame?: Frame;
  screen?: Screen;
  approval?: { by: 'automatic' | 'editor'; at: number; threshold: number };
  reason?: string;
  provenance: string[];
  renderPrompts?: { attempt: number; text: string }[];
  history: { asset: string; screen: Screen }[];
};
export type Study = Pick<
  Concept,
  | 'title'
  | 'description'
  | 'prompt'
  | 'negative'
  | 'production'
  | 'technique'
  | 'analysis'
  | 'culture'
  | 'materials'
  | 'motion'
  | 'aesthetic'
  | 'tags'
  | 'relatedTerms'
  | 'series'
  | 'seoTitle'
  | 'seoDescription'
  | 'alt'
> & {
  id: string;
  palette: string[];
  width: number;
  height: number;
  created: number;
  provider: string;
  credit: string;
};
export type StageResult = DNA | z.infer<typeof plansSchema> | Evaluation | Buffer;
export type CollectionStatus = {
  name: string;
  total: number;
  media: number;
  dna: number;
  synced: number;
};
export type Report = {
  states: { state: Job['state']; n: number }[];
  collections: CollectionStatus[];
  spend: { stage: Stage; calls: number; cents: number }[];
  threshold: number;
  autoApprove: boolean;
  publishing: boolean;
  refs: Reference[];
  comparisons: Pick<Reference, 'id' | 'frames'>[];
  jobs: Job[];
  costs: number;
  limit: number;
  attempts: number;
  providers: Record<string, string>;
  events: { id: string; kind: string; n: number }[];
  errors: { at: number; message: string }[];
  total: number;
};

export const reject =
  'Reject generic stock staging, waxy surfaces, fake grain, decorative gradients, broken typography, impossible anatomy, light or reflections, culturally unsupported details, source imitation and empty ornament.';
export function compile(c: Concept, reason = '') {
  return [
    c.prompt,
    c.subject,
    c.composition,
    c.narrative,
    c.production,
    'Avoid: ' + c.negative,
    reject,
    reason && 'Correct the following without imitating the previous image: ' + reason,
  ]
    .filter(Boolean)
    .join('\n');
}
export function screen(
  e: Evaluation,
  nearest: number,
  distance: number,
  frame: Descriptor,
  threshold = 90,
): Screen {
  const total =
    (Object.keys(weights) as (keyof typeof weights)[]).reduce((sum, k) => sum + weights[k] * e.scores[k], 0) /
    100;
  const critical = [...e.critical];
  if (nearest >= 0.975 || distance <= 5) critical.push('Too similar to an existing image');
  if (Math.min(frame.width, frame.height) < 1024) critical.push('Short side below 1024 px');
  return { ...e, total, nearest, distance, critical, pass: total >= threshold && critical.length === 0 };
}
export function validatePlans(raw: unknown, settings: Settings, dna: DNA) {
  const { concepts } = plansSchema.parse(raw);
  const key = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  if (
    concepts.length !== settings.count ||
    concepts.some(
      (c) =>
        key(c.subject) === key(dna.subject) ||
        new Set(c.changes).size < 3 ||
        !settings.axes.every((axis) => c.changes.includes(axis)),
    ) ||
    (['subject', 'composition', 'narrative', 'prompt', 'title'] as const).some(
      (field) => new Set(concepts.map((c) => key(c[field]))).size !== concepts.length,
    )
  )
    throw Error('Concepts must change requested axes, subjects, framing and stories');
  return concepts;
}
