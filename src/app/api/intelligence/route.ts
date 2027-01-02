import { timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { assign, edit, manual, tick } from '@/intelligence/engine';
import { maxFrames, settingsSchema, type Reference, type Report, type Job } from '@/intelligence/model';
import { frames, postURL, savedPosts, type Media } from '@/intelligence/media';
import { asset, atomic, docs, enqueue, ingest, job, reference, rows, spent } from '@/intelligence/store';
import { attempts, autoApprove, availability, brief, limit, threshold } from '@/intelligence/providers';

export const runtime = 'nodejs';
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
};
const json = (data: unknown, status = 200) => Response.json(data, { status, headers });
function allowed(req: Request) {
  const secret = process.env.ATLAS_EDITOR_TOKEN;
  if (!secret || secret.length < 32 || !process.env.ATLAS_PRIVATE_DIR) return false;
  const token = Buffer.from(req.headers.get('authorization') || '');
  const expected = Buffer.from('Bearer ' + secret);
  return expected.length === token.length && timingSafeEqual(token, expected);
}
export function GET(req: Request) {
  if (!allowed(req)) return json({ error: 'Studio locked. Check server configuration and access key.' }, 401);
  try {
    const p = new URL(req.url).searchParams;
    const media = p.get('media');
    if (media) {
      const data = asset(media, p.get('full') !== '1');
      return data
        ? new Response(new Uint8Array(data), { headers: { ...headers, 'Content-Type': 'image/webp' } })
        : json({}, 404);
    }
    const step = p.get('brief');
    if (step) {
      const j = job(step);
      return json({ brief: brief(j, reference(j.ref)) });
    }
    const filter = '%' + (p.get('q') || '').toLowerCase().slice(0, 120) + '%';
    const offset = Math.max(0, Number(p.get('offset')) || 0);
    const refs = docs<Reference>(
      'SELECT doc FROM refs WHERE lower(doc) LIKE ? ORDER BY synced DESC,id LIMIT 24 OFFSET ?',
      filter,
      offset,
    );
    const jobs = p.has('ref')
      ? docs<Job>('SELECT doc FROM jobs WHERE ref=? ORDER BY updated DESC LIMIT 80', p.get('ref'))
      : p.get('state')
        ? docs<Job>('SELECT doc FROM jobs WHERE state=? ORDER BY updated DESC LIMIT 80', p.get('state'))
        : docs<Job>('SELECT doc FROM jobs ORDER BY updated DESC LIMIT 80');
    const missing = [...new Set(jobs.map((j) => j.ref))].filter((id) => !refs.some((r) => r.id === id));
    const comparisons = missing.map((id) => ({
      id,
      frames: reference(id).frames.map((f) => ({ ...f, vector: [] })),
    }));
    refs.forEach((r) =>
      r.frames.forEach((f) => {
        f.vector = [];
      }),
    );
    jobs.forEach((j) => {
      if (j.frame) j.frame.vector = [];
    });
    const report: Report = {
      refs,
      jobs,
      comparisons,
      providers: availability(),
      attempts: attempts(),
      threshold: threshold(),
      autoApprove: autoApprove(),
      publishing: process.env.ATLAS_PUBLISH === 'yes',
      states: rows('SELECT state,count(*) n FROM jobs GROUP BY state ORDER BY state'),
      collections: rows(
        `SELECT json_extract(doc,'$.collection') name,count(*) total,
          sum(json_array_length(doc,'$.frames')>0) media,
          sum(json_extract(doc,'$.dna') IS NOT NULL) dna,max(synced) synced
        FROM refs GROUP BY name ORDER BY synced DESC LIMIT 20`,
      ),
      spend: rows(
        'SELECT stage,count(*) calls,sum(cents) cents FROM ledger WHERE at>? GROUP BY stage ORDER BY cents DESC',
        Date.now() - 30 * 86400000,
      ),
      limit: limit(),
      costs: spent(),
      events: rows('SELECT * FROM events ORDER BY n DESC LIMIT 100'),
      errors: rows('SELECT * FROM errors ORDER BY at DESC LIMIT 15'),
      total: rows<{ n: number }>('SELECT count(*) n FROM refs WHERE lower(doc) LIKE ?', filter)[0].n,
    };
    return json(report);
  } catch {
    return json({ error: 'Check private storage and worker configuration.' }, 503);
  }
}

export async function POST(req: Request) {
  if (!allowed(req)) return json({ error: 'Unauthorized' }, 401);
  const size = Number(req.headers.get('content-length'));
  if (!size || size > 64 * 1024 * 1024) return json({ error: 'Request must be under 64 MiB.' }, 413);
  try {
    const form = await req.formData();
    const field = (k: string, n = 500) =>
      z
        .string()
        .trim()
        .max(n)
        .parse(form.get(k) ?? '');
    const action = field('action');
    const id = field('id');
    const settings = settingsSchema.parse(JSON.parse(field('settings', 3000) || '{}'));
    const files = form.getAll('media').filter((v): v is File => typeof v !== 'string' && v.size > 0);
    if (action === 'import') {
      if (field('consent') !== 'yes' || files.length > maxFrames) throw Error('Confirm permission');
      const collection = field('collection', 120) || 'Navrine';
      const exported = form.get('export');
      if (exported instanceof File && exported.size) {
        if (files.length || exported.size > 5e6) throw Error('Select JSON only');
        const list = savedPosts(await exported.text());
        if (!list.length) throw Error('No post URLs in export');
        const changes = atomic(() => list.map((row) => ingest({ ...row, collection }, [], settings)));
        return json({
          message:
            changes.filter((c) => c.added).length +
            ' new links from ' +
            changes.length +
            '. Attach authorized media to analyze.',
        });
      }
      const media: Media[] = [];
      for (const f of files) {
        media.push(...(await frames(f)));
        if (media.length > maxFrames) throw Error('Limit 20 normalized frames');
      }
      const meta = {
        collection,
        creator: field('creator', 160),
        published: field('published', 100),
        caption: field('caption', 4000),
        url: postURL(field('url', 1000)),
      };
      const change = atomic(() => ingest(meta, media, settings));
      return json({
        id: change.id,
        message: change.added
          ? media.length
            ? 'Queued for analysis.'
            : 'Link saved. Attach media to analyze.'
          : 'Already indexed. Metadata synchronized.',
      });
    }
    if (action === 'tick')
      return json({ message: (await tick()) ? 'Processed one step.' : 'No eligible jobs.' });
    if (action === 'assign' || action === 'assign-all') {
      const n = assign(settings, action === 'assign' ? id : undefined, Number(field('version')));
      return json({ message: n + (n === 1 ? ' job' : ' jobs') + ' reassigned.' });
    }
    if (action === 'plan') {
      atomic(() => {
        const r = reference(id);
        if (!r.dna?.qualified) throw Error('Qualified DNA required');
        enqueue(id, settings, 'plan');
      });
    } else if (action === 'manual') {
      const stage = field('stage');
      if (stage === 'render' && files.length !== 1) throw Error('Attach one render');
      await manual(
        id,
        stage,
        stage === 'render' ? Buffer.from(await files[0].arrayBuffer()) : JSON.parse(field('content', 100000)),
        field('credit', 160),
        field('actualPrompt', 12000),
      );
    } else {
      edit(
        id,
        action,
        field('note', 600),
        action === 'edit' ? JSON.parse(field('content', 60000)) : undefined,
        Number(field('version')),
      );
    }
    return json({ message: 'Saved.' });
  } catch (e) {
    const safe = [
      'Expected an Instagram post URL',
      'Concepts must change requested axes, subjects, framing and stories',
      'Qualified DNA required',
      'Confirm permission',
      'Private attribution in public fields',
      'Attempt limit',
      'Attach media or a post link',
      'Limit 20 normalized frames',
      'No post URLs in export',
      'Media already attached. Import as a new study.',
      'Invalid state or publishing disabled',
      'Similarity conflict',
      'Stale version',
      'Select JSON only',
      'Unsupported image',
    ];
    const error =
      e instanceof z.ZodError
        ? 'Check fields: ' +
          e.issues
            .slice(0, 5)
            .map((i) => i.path.join('.'))
            .join(', ')
        : e instanceof Error && safe.includes(e.message)
          ? e.message
          : 'Check media, JSON, FFmpeg availability and current workflow step.';
    return json({ error }, 400);
  }
}
