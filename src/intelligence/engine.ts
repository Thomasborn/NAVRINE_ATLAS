import { randomUUID } from 'node:crypto';
import {
  assignmentSchema,
  compile,
  conceptSchema,
  dnaSchema,
  evaluationSchema,
  screen,
  validatePlans,
  type Assignment,
  type Job,
  type Study,
} from './model';
import { compare, normalize, type Media } from './media';
import {
  atomic,
  descriptors,
  docs,
  enqueue,
  job,
  reference,
  put,
  save,
  saveRef,
  spent,
  write,
  rows,
} from './store';
import { attempts, autoApprove, limit, numberEnv, provider, remote, threshold } from './providers';

function queue(j: Job) {
  j.tries = 0;
  j.due = 0;
  j.error = undefined;
  j.lease = undefined;
  j.state = provider(j).name === 'manual' ? 'manual' : 'queued';
}
function regenerate(j: Job, reason: string) {
  if (j.attempt >= attempts()) throw Error('Attempt limit');
  if (j.screen && j.frame) j.history.push({ asset: j.frame.id, screen: j.screen });
  j.attempt++;
  j.frame = undefined;
  j.screen = undefined;
  j.approval = undefined;
  j.reason = reason;
  j.stage = 'render';
  queue(j);
}
function distances(j: Job) {
  const frame = j.frame!;
  // A corrected attempt may legitimately resemble the one it replaces. Exact repeats are caught below.
  const own = new Set([frame.id, ...j.history.map((h) => h.asset)]);
  function* other() {
    for (const f of descriptors()) if (!own.has(f.id)) yield f;
  }
  const result = compare(frame, other());
  // Exact repeats share a content-addressed blob, including another job's rejected output.
  if (
    rows(
      "SELECT 1 FROM refs,json_each(doc,'$.frames') f WHERE json_extract(f.value,'$.id')=? LIMIT 1",
      frame.id,
    ).length ||
    rows("SELECT 1 FROM jobs WHERE id<>? AND json_extract(doc,'$.frame.id')=? LIMIT 1", j.id, frame.id)
      .length ||
    rows(
      "SELECT 1 FROM jobs,json_each(doc,'$.history') h WHERE json_extract(h.value,'$.asset')=? LIMIT 1",
      frame.id,
    ).length
  )
    return { nearest: 1, distance: 0 };
  return result;
}
function approve(j: Job, by: 'automatic' | 'editor') {
  j.state = 'approved';
  j.approval = { by, at: Date.now(), threshold: threshold() };
  j.provenance.push('approval · ' + by + ' · attempt ' + j.attempt);
}

// Explicitly recheck a selected earlier proof. Never sweep withdrawn or edited jobs on startup.
export function recheckDraft(id: string, version: number) {
  return atomic(() => {
    const j = job(id);
    if (!autoApprove() || j.updated !== version || j.state !== 'review' || !j.frame || !j.screen?.pass)
      throw Error('Draft is not eligible for automatic approval');
    const { nearest, distance } = distances(j);
    const result = screen(evaluationSchema.parse(j.screen), nearest, distance, j.frame, threshold());
    if (!result.pass) throw Error('Draft no longer passes screening');
    j.screen = result;
    approve(j, 'automatic');
    save(j);
  });
}

function advance(j: Job, result: unknown, media?: Media) {
  const r = reference(j.ref);
  j.lease = undefined;
  j.error = undefined;
  switch (j.stage) {
    case 'analyze':
      r.dna = dnaSchema.parse(result);
      saveRef(r);
      if (!r.dna.qualified) j.state = 'unqualified';
      else {
        j.stage = 'plan';
        queue(j);
      }
      break;
    case 'plan':
      for (const concept of validatePlans(result, j.settings, r.dna!)) {
        enqueue(r.id, j.settings, 'render', { concept, provenance: [...j.provenance] });
      }
      j.state = 'done';
      break;
    case 'render':
      if (!media) throw Error('Missing render');
      put(media);
      j.frame = media.frame;
      j.stage = 'evaluate';
      queue(j);
      break;
    case 'evaluate': {
      const { nearest, distance } = distances(j);
      j.screen = screen(evaluationSchema.parse(result), nearest, distance, j.frame!, threshold());
      if (j.screen.pass) {
        if (autoApprove()) approve(j, 'automatic');
        else j.state = 'review';
        j.reason = undefined;
      } else {
        j.state = 'rejected';
        j.reason = [...j.screen.critical, j.screen.critique].join('. ');
        if (j.attempt < attempts()) regenerate(j, j.reason);
      }
      break;
    }
  }
  save(j);
}

export async function manual(id: string, stage: string, input: unknown, credit: string, actualPrompt = '') {
  const media = Buffer.isBuffer(input) ? await normalize(input) : undefined;
  atomic(() => {
    const j = job(id);
    if (
      !['manual', 'queued'].includes(j.state) ||
      stage !== j.stage ||
      provider(j).name !== 'manual' ||
      !credit.trim()
    )
      throw Error('Invalid manual step');
    j.provenance.push(stage + ' · manual · ' + credit.slice(0, 160));
    if (stage === 'render' && actualPrompt.trim()) {
      (j.renderPrompts ??= []).push({ attempt: j.attempt, text: actualPrompt });
    }
    advance(j, input, media);
  });
}

export function claim() {
  return atomic(() => {
    const now = Date.now();
    write(
      "UPDATE jobs SET state='error',doc=json_set(doc,'$.state','error','$.error','Worker lease expired') WHERE state='running' AND due<=?",
      now,
    );
    const next = docs<Job>(
      "SELECT doc FROM jobs WHERE state='queued' AND due<=? ORDER BY due,updated LIMIT 1",
      now,
    )[0];
    if (!next) return;
    const p = provider(next);
    if (p.name === 'manual') {
      next.state = 'manual';
      save(next);
      return next;
    }
    if (!p.ready || p.cost > limit()) {
      next.state = 'error';
      next.error = p.ready ? 'One call exceeds the daily limit' : 'Provider, consent or budget missing';
      save(next);
      return next;
    }
    if (spent() + p.cost > limit()) {
      // Resume by itself when the next UTC day opens a new allowance.
      next.due = (Math.floor(now / 86400000) + 1) * 86400000;
      next.error = 'Daily reservation exhausted. Resumes at 00:00 UTC.';
      save(next);
      return next;
    }
    if (
      rows<{ n: number }>('SELECT count(*) n FROM ledger WHERE at>?', now - 60000)[0].n >=
      numberEnv('ATLAS_RPM', 4)
    )
      return;
    write('INSERT INTO ledger VALUES(?,?,?,?)', now, next.id, next.stage, p.cost);
    next.state = 'running';
    next.tries++;
    next.lease = randomUUID();
    next.due = now + 180000;
    next.provenance.push(next.stage + ' · ' + p.name + ' · ' + p.model);
    if (next.stage === 'render' && next.tries === 1) {
      (next.renderPrompts ??= []).push({ attempt: next.attempt, text: compile(next.concept!, next.reason) });
    }
    save(next);
    return next;
  });
}
export async function tick(adapter = remote) {
  const j = claim();
  if (!j || j.state !== 'running') return j?.id;
  const lease = j.lease;
  try {
    const input = await adapter(j, reference(j.ref));
    const media = Buffer.isBuffer(input) ? await normalize(input) : undefined;
    atomic(() => {
      const current = job(j.id);
      if (current.lease === lease && current.state === 'running') advance(current, input, media);
    });
  } catch (e) {
    atomic(() => {
      const current = job(j.id);
      if (current.lease !== lease || current.state !== 'running') return;
      const error =
        e instanceof Error && /^Provider HTTP \d{3}$/.test(e.message)
          ? e.message
          : 'Invalid output, timeout or provider failure';
      current.error = error;
      current.state = current.tries < Math.min(4, attempts()) ? 'queued' : 'error';
      current.due = Date.now() + 5000 * 2 ** current.tries;
      write('INSERT INTO errors VALUES(?,?)', Date.now(), j.id + ' ' + j.stage + ' ' + error);
      save(current);
    });
  }
  return j.id;
}

function publication(j: Job, credit: string): Study {
  const f = j.frame!;
  const {
    title,
    description,
    prompt,
    negative,
    production,
    technique,
    analysis,
    culture,
    materials,
    motion,
    aesthetic,
    tags,
    relatedTerms,
    series,
    seoTitle,
    seoDescription,
    alt,
  } = j.concept!;
  const generator = j.provenance.filter((line) => line.startsWith('render')).at(-1) || '';
  const study: Study = {
    id: j.id,
    created: Date.now(),
    width: f.width,
    height: f.height,
    palette: f.palette,
    title,
    description,
    prompt,
    negative,
    production,
    technique,
    analysis,
    culture,
    materials,
    motion,
    aesthetic,
    tags,
    relatedTerms,
    series,
    seoTitle,
    seoDescription,
    alt,
    credit,
    provider: generator.includes('manual')
      ? 'External generation'
      : generator.split(' · ').slice(1).join(' / '),
  };
  const r = reference(j.ref);
  const text = JSON.stringify(study).toLowerCase();
  if (
    [r.creator, r.url, r.caption, r.collection].some((s) => s.length > 5 && text.includes(s.toLowerCase())) ||
    /instagram\.com\/|https?:\/\/|@[a-z0-9_.]{3,}/i.test(text)
  )
    throw Error('Private attribution in public fields');
  return study;
}
// Hand waiting work to other engines, one job or every job at a manual step.
export function assign(input: unknown, id?: string, version?: number) {
  const engines: Assignment = assignmentSchema.parse(input);
  return atomic(() => {
    const waiting = id
      ? [job(id)]
      : docs<Job>(
          `SELECT doc FROM jobs WHERE state='manual' OR (state='queued' AND
            json_extract(doc,iif(json_extract(doc,'$.stage')='render','$.settings.image','$.settings.vision'))='manual')`,
        );
    if (id && (version !== waiting[0].updated || !['manual', 'queued', 'error'].includes(waiting[0].state)))
      throw Error('Stale version');
    for (const j of waiting) {
      j.settings = { ...j.settings, ...engines };
      queue(j);
      save(j);
    }
    return waiting.length;
  });
}
export function edit(id: string, action: string, note = '', content?: unknown, version?: number) {
  return atomic(() => {
    const j = job(id);
    if (version !== j.updated) throw Error('Stale version');
    if (action === 'retry' && (j.state === 'error' || (j.state === 'queued' && j.error))) {
      // An explicit human retry opens a new set of tries. The daily limit still applies.
      queue(j);
    } else if (action === 'edit' && ['review', 'approved'].includes(j.state)) {
      const changed = conceptSchema.parse(content);
      for (const key of [
        'subject',
        'composition',
        'narrative',
        'prompt',
        'negative',
        'production',
        'changes',
      ] as const)
        if (JSON.stringify(changed[key]) !== JSON.stringify(j.concept![key]))
          throw Error('Immutable generation record');
      j.concept = changed;
      j.state = 'review';
    } else if (action === 'reject' && ['review', 'approved'].includes(j.state) && note.trim()) {
      j.state = 'rejected';
      j.reason = note;
    } else if (action === 'regenerate' && ['review', 'rejected', 'approved'].includes(j.state))
      regenerate(j, note || j.reason || '');
    else if (action === 'approve' && j.state === 'review' && j.screen?.pass) {
      approve(j, 'editor');
      j.reason = note;
    } else if (action === 'withdraw' && j.state === 'published') {
      write('DELETE FROM studies WHERE id=?', id);
      j.state = 'review';
    } else if (
      action === 'publish' &&
      j.state === 'approved' &&
      j.screen?.pass &&
      process.env.ATLAS_PUBLISH === 'yes'
    ) {
      const { nearest, distance } = distances(j);
      if (nearest >= 0.975 || distance <= 5) throw Error('Similarity conflict');
      const entry = publication(j, note);
      write('INSERT INTO studies VALUES(?,?,?,?)', j.id, JSON.stringify(entry), entry.created, j.frame!.id);
      j.state = 'published';
    } else throw Error('Invalid state or publishing disabled');
    if (j.state !== 'approved' && j.state !== 'published') j.approval = undefined;
    save(j);
  });
}
