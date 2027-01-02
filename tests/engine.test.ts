import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import {
  fields,
  settingsSchema,
  type Job,
  weights,
  screen,
  type Evaluation,
} from '../src/intelligence/model';
import {
  atomic,
  asset,
  close,
  docs,
  ingest,
  job,
  published,
  record,
  rows,
  spent,
  write,
} from '../src/intelligence/store';
import { assign, edit, manual, recheckDraft, tick } from '../src/intelligence/engine';
import { normalize, postURL, savedPosts, frames } from '../src/intelligence/media';
import { discover, studyMap } from '../src/intelligence/search';
import { portableSchema, remote } from '../src/intelligence/providers';
import { importFolder, postFiles, samplesPerVideo } from '../src/intelligence/folder';
import { reference } from '../src/intelligence/store';
import { GET, POST } from '../src/app/api/intelligence/route';

const meta = {
  creator: 'Private Author',
  collection: 'Private Set',
  url: postURL('https://instagram.com/p/abc/?igsh=123'),
  published: '',
  caption: 'Private Caption #tools',
};
const settings = settingsSchema.parse({});
const dna = {
  ...Object.fromEntries(fields.map((f) => [f, 'observed ' + f])),
  qualified: true,
  rationale: 'Defined hierarchy',
  classifications: ['print'],
};
const plans = {
  concepts: [1, 2, 3].map((i) => ({
    title: 'Study ' + i,
    description: 'pattern',
    subject: 'tool ' + i,
    composition: 'shape ' + i,
    narrative: 'story ' + i,
    changes: settings.axes,
    prompt: 'editorial ' + i,
    negative: 'noise',
    production: 'spot colors',
    technique: 'screen',
    analysis: 'open space',
    culture: 'work',
    materials: 'ink',
    motion: 'fixed',
    aesthetic: 'print',
    tags: ['ink', 'warm'],
    relatedTerms: ['duotone', 'poster'],
    series: 'Trade',
    seoTitle: 'Trade',
    seoDescription: 'Work on paper',
    alt: 'ink on paper',
    instagram: 'caption',
    pinterest: 'pin',
    threads: 'thread',
  })),
};
const verdict = {
  scores: Object.fromEntries(Object.keys(weights).map((k) => [k, 92])),
  critical: [],
  critique: 'sound',
} as unknown as Evaluation;
const image = (color: string) =>
  sharp({ create: { width: 1024, height: 1024, channels: 3, background: color } })
    .png()
    .toBuffer();
const jobs = () => docs<Job>('SELECT doc FROM jobs ORDER BY rowid');
let dir: string;
const env = { ...process.env };
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'atlas-test-'));
  process.env = {
    ...env,
    ATLAS_PRIVATE_DIR: dir,
    ATLAS_EDITOR_TOKEN: 'x'.repeat(36),
    ATLAS_PUBLISH: '',
    ATLAS_AUTO_APPROVE: '',
    ATLAS_THRESHOLD: '90',
    ATLAS_ATTEMPTS: '2',
    ATLAS_OPENAI_VISION: 'mock',
    OPENAI_API_KEY: 'test-only',
    ATLAS_DAILY_CENTS: '10',
    ATLAS_OPENAI_VISION_CENTS: '6',
    ATLAS_ALLOW_REMOTE: 'yes',
    ATLAS_RPM: '5',
  };
});
afterEach(() => {
  close();
  process.env = { ...env };
  rmSync(dir, { recursive: true, force: true });
});

async function setup() {
  const ref = await normalize(await image('orange'));
  const { id } = atomic(() => ingest(meta, [ref], settings));
  const j = jobs()[0];
  await manual(j.id, 'analyze', dna, 'test');
  await manual(j.id, 'plan', plans, 'test');
  return { id, ref, j: jobs()[1] };
}
async function candidate() {
  return sharp(
    Buffer.from(
      '<svg width="1024" height="1024"><path fill="blue" d="M0 0H1024V1024Z"/><circle cx="400" cy="500" r="300" fill="white"/></svg>',
    ),
  )
    .png()
    .toBuffer();
}
test('Private API denies access, export is canonical, URL import is idempotent, carousel attaches once', async () => {
  assert.equal(GET(new Request('http://localhost/api/intelligence')).status, 401);
  assert.equal((await POST(new Request('http://localhost', { method: 'POST' }))).status, 401);
  assert.throws(() => postURL('https://instagram.com.evil.com/p/abc/'));
  const imported = savedPosts(
    JSON.stringify({
      saved_saved_media: [{ title: 'author', string_map_data: { 'Saved on': { href: meta.url } } }],
    }),
  );
  assert.equal(imported[0].url, 'https://www.instagram.com/p/abc/');
  const two = await Promise.all(['orange', 'blue'].map(async (c) => normalize(await image(c))));
  assert.ok(ingest(meta, [], settings).added);
  assert.ok(!ingest(meta, [], settings).added);
  assert.ok(ingest(meta, two, settings).added);
  assert.ok(!ingest(meta, two, settings).added);
  assert.equal(jobs().length, 1);
  const response = GET(
    new Request('http://localhost', {
      headers: { Authorization: 'Bearer ' + process.env.ATLAS_EDITOR_TOKEN },
    }),
  );
  assert.equal(response.status, 200);
  assert.equal((await response.json()).refs[0].frames.length, 2);
});
test('Complete manual workflow, approval, privacy, search, events and withdrawal', async () => {
  const { ref, j } = await setup();
  assert.equal(jobs().length, 4);
  await manual(j.id, 'render', await candidate(), 'external');
  await manual(j.id, 'evaluate', verdict, 'test');
  assert.equal(job(j.id).state, 'review');
  const act = (action: string, content?: unknown) => edit(j.id, action, '', content, job(j.id).updated);
  assert.throws(() => act('publish'));
  act('approve');
  assert.throws(() => act('publish'));
  act('edit', { ...j.concept, title: 'Ink on paper' });
  assert.equal(job(j.id).state, 'review');
  process.env.ATLAS_PUBLISH = 'yes';
  assert.throws(() => act('publish'));
  act('approve');
  assert.equal(discover('').length, 0);
  act('publish');
  assert.ok(asset(j.id, true, true));
  assert.equal(asset(ref.frame.id, false, true), undefined);
  assert.equal(studyMap().length, 1);
  assert.equal(discover('duotone')[0].title, 'Ink on paper');
  assert.equal(discover('bicolor')[0].id, j.id);
  assert.doesNotMatch(JSON.stringify(published(j.id)), /Private|instagram|external|originality/);
  record(j.id, 'save');
  assert.equal(rows('SELECT * FROM events').length, 1);
  act('withdraw');
  assert.equal(discover('ink').length, 0);
  assert.equal(asset(j.id, false, true), undefined);
});
test('Critical failures and exact reuse override score, regeneration is bounded', async () => {
  const { j } = await setup();
  const file = await image('orange');
  for (let i = 0; i < 2; i++) {
    await manual(j.id, 'render', file, 'external');
    await manual(j.id, 'evaluate', verdict, 'test');
  }
  const result = job(j.id);
  assert.equal(result.state, 'rejected');
  assert.equal(result.history.length, 1);
  assert.equal(result.screen?.distance, 0);
  assert.throws(() => edit(j.id, 'regenerate', '', undefined, result.updated));
  const f = result.frame!;
  assert.equal(screen({ ...verdict, critical: ['broken type'] }, 0, 64, f).pass, false);
  assert.equal(screen({ ...verdict, scores: { ...verdict.scores, originality: 80 } }, 0, 64, f).total, 89.6);
});
test('Worker leases, provider retry and cost cap prevent duplicate concurrent calls', async () => {
  const m = await normalize(await image('orange'));
  ingest(meta, [m], { ...settings, vision: 'openai' });
  let count = 0;
  const mock = async () => {
    count++;
    throw Error('never expose this secret');
  };
  await Promise.all([tick(mock), tick(mock)]);
  assert.equal(count, 1);
  assert.equal(spent(), 6);
  assert.doesNotMatch(JSON.stringify(jobs()), /never expose/);
  write('UPDATE jobs SET due=0');
  await tick(mock);
  assert.equal(count, 1);
  assert.match(jobs()[0].error || '', /reservation/);
});
test('Autonomous stages with injected provider and configured rate limit', async () => {
  process.env.ATLAS_OPENAI_IMAGE = 'mock';
  process.env.ATLAS_OPENAI_IMAGE_CENTS = '4';
  process.env.ATLAS_DAILY_CENTS = '100';
  ingest(meta, [await normalize(await image('orange'))], { ...settings, vision: 'openai', image: 'openai' });
  const mock = async (j: Job) =>
    ({ analyze: dna, plan: plans, render: await candidate(), evaluate: verdict })[j.stage];
  for (let i = 0; i < 6; i++) await tick(mock);
  assert.equal(spent(), 24);
  assert.equal(jobs().length, 4);
  assert.equal(jobs().filter((j) => j.stage === 'evaluate').length, 3);
  process.env.ATLAS_RPM = '10';
  await tick(mock);
  assert.equal(jobs()[1].attempt, 2);
});
test('Video decoding samples chronological frames', { skip: !process.env.TEST_VIDEO }, async () => {
  const buf = execFileSync('ffmpeg', [
    '-v',
    'error',
    '-f',
    'lavfi',
    '-i',
    'testsrc2=duration=2:size=320x240:rate=12',
    '-c:v',
    'mpeg4',
    '-movflags',
    'frag_keyframe+empty_moov',
    '-f',
    'mp4',
    'pipe:1',
  ]);
  const sampled = await frames(new File([new Uint8Array(buf)], 'clip.mp4', { type: 'video/mp4' }));
  assert.equal(sampled.length, 6);
  assert.ok(sampled[5].frame.second! > sampled[0].frame.second!);
});

test('Both provider wire formats handle vision JSON and generate from text alone', async (t) => {
  const { id, j } = await setup();
  const ref = reference(id);
  const original = await candidate();
  process.env.GEMINI_API_KEY = 'mock';
  process.env.ATLAS_GEMINI_VISION = 'mock';
  process.env.ATLAS_GEMINI_IMAGE = 'mock';
  process.env.ATLAS_OPENAI_IMAGE = 'mock';
  process.env.ATLAS_GEMINI_IMAGE_CENTS =
    process.env.ATLAS_GEMINI_VISION_CENTS =
    process.env.ATLAS_OPENAI_IMAGE_CENTS =
      '1';
  for (const provider of ['openai', 'gemini'] as const) {
    const settings = { ...j.settings, image: provider, vision: provider };
    for (const stage of ['analyze', 'render'] as const) {
      const vision = stage === 'analyze';
      const b64 = original.toString('base64');
      const mock = t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
        assert.ok(
          url.startsWith(
            provider === 'openai' ? 'https://api.openai.com/' : 'https://generativelanguage.googleapis.com/',
          ),
        );
        assert.equal(String(init.body).includes('image/webp'), vision);
        assert.ok(!String(init.body).includes(meta.url));
        const text = JSON.stringify(dna);
        return Response.json(
          provider === 'openai'
            ? vision
              ? { choices: [{ message: { content: text } }] }
              : { data: [{ b64_json: b64 }] }
            : { candidates: [{ content: { parts: [vision ? { text } : { inlineData: { data: b64 } }] } }] },
        );
      });
      assert.deepEqual(await remote({ ...j, stage, settings }, ref), vision ? dna : original);
      mock.mock.restore();
    }
  }
});
test('Approval is versioned and private attribution cannot pass the publishing gate', async () => {
  const { j } = await setup();
  await manual(j.id, 'render', await candidate(), 'operator');
  await manual(j.id, 'evaluate', verdict, 'operator');
  const prev = job(j.id);
  edit(j.id, 'edit', '', { ...j.concept, description: meta.creator }, prev.updated);
  assert.throws(() => edit(j.id, 'approve', '', undefined, prev.updated), /Stale/);
  edit(j.id, 'approve', '', undefined, job(j.id).updated);
  process.env.ATLAS_PUBLISH = 'yes';
  assert.throws(() => edit(j.id, 'publish', '', undefined, job(j.id).updated), /Private attribution/);
  assert.equal(studyMap().length, 0);
});

test('Anthropic adapter sends private frames with a supported schema and refuses partial output', async (t) => {
  const { id, j } = await setup();
  process.env.ANTHROPIC_API_KEY = 'mock';
  process.env.ATLAS_ANTHROPIC_VISION = 'mock';
  process.env.ATLAS_ANTHROPIC_VISION_CENTS = '1';
  let stop = 'end_turn';
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.equal(url, 'https://api.anthropic.com/v1/messages');
    assert.equal((init.headers as Record<string, string>)['anthropic-version'], '2026-10-21');
    const body = JSON.parse(String(init.body));
    assert.equal(body.messages[0].content[0].source.media_type, 'image/webp');
    assert.doesNotMatch(JSON.stringify(body.output_config), /"(minItems|maxItems|minimum|maximum|\$schema)"/);
    assert.equal(body.output_config.format.schema.additionalProperties, false);
    assert.ok(!String(init.body).includes(meta.url));
    return Response.json({
      stop_reason: stop,
      content: [
        { type: 'thinking', thinking: '' },
        { type: 'text', text: JSON.stringify(dna) },
      ],
    });
  });
  const run = () =>
    remote({ ...j, stage: 'analyze', settings: { ...j.settings, vision: 'anthropic' } }, reference(id));
  assert.deepEqual(await run(), dna);
  stop = 'max_tokens';
  await assert.rejects(run, /Incomplete/);
  assert.deepEqual(portableSchema({ enum: ['minimum'], minimum: 1 }), { enum: ['minimum'] });
  assert.throws(() => settingsSchema.parse({ image: 'anthropic' }));
});
test('Waiting work can be reassigned, a human can retry exhausted jobs, a spent day resumes by itself', async () => {
  ingest(meta, [await normalize(await image('orange'))], settings);
  assert.equal(jobs()[0].state, 'manual');
  // Rows written before the manual state was set at import are still picked up.
  write("UPDATE jobs SET state='queued',doc=json_set(doc,'$.state','queued')");
  assert.equal(assign({ vision: 'openai', image: 'manual' }), 1);
  assert.equal(jobs()[0].state, 'queued');
  process.env.ATLAS_DAILY_CENTS = '100';
  const fail = async () => {
    throw Error('down');
  };
  for (let i = 0; i < 2; i++) {
    write('UPDATE jobs SET due=0');
    await tick(fail);
  }
  assert.equal(jobs()[0].state, 'error');
  edit(jobs()[0].id, 'retry', '', undefined, jobs()[0].updated);
  assert.equal(jobs()[0].tries, 0);
  process.env.ATLAS_DAILY_CENTS = '12';
  await tick(fail);
  const waiting = jobs()[0];
  assert.equal(waiting.state, 'queued');
  assert.match(waiting.error || '', /Resumes at 00:00 UTC/);
  assert.equal(waiting.due % 86400000, 0);
  assert.ok(waiting.due > Date.now());
  assert.equal(spent(), 12);
  assert.throws(() => assign({ vision: 'manual' }, waiting.id, 1), /Stale/);
  assign({ vision: 'manual' }, waiting.id, waiting.updated);
  assert.equal(jobs()[0].state, 'manual');
});
test('A corrected render is not blocked by its own rejected attempt, the threshold is configurable', async () => {
  const { j } = await setup();
  const variant = async (x: number) =>
    sharp(await candidate())
      .composite([
        {
          input: await sharp({ create: { width: 4, height: 4, channels: 3, background: 'red' } })
            .png()
            .toBuffer(),
          left: x,
          top: 40,
        },
      ])
      .png()
      .toBuffer();
  await manual(j.id, 'render', await variant(40), 'test');
  await manual(j.id, 'evaluate', { ...verdict, critical: ['stray mark'] }, 'test');
  await manual(j.id, 'render', await variant(80), 'test');
  process.env.ATLAS_THRESHOLD = '95';
  await manual(j.id, 'evaluate', verdict, 'test');
  const strict = job(j.id);
  assert.deepEqual(strict.screen?.critical, []);
  assert.equal(strict.state, 'rejected');
  // The same picture in another job is still a duplicate.
  delete process.env.ATLAS_THRESHOLD;
  const other = jobs()[2];
  await manual(other.id, 'render', await variant(120), 'test');
  await manual(other.id, 'evaluate', verdict, 'test');
  assert.match(job(other.id).history[0].screen.critical.join(), /Too similar/);
});
test('Folder import keeps carousel order, ignores covers and is resumable', async () => {
  const root = join(dir, 'export');
  const post = join(root, 'DxTest_post');
  mkdirSync(post, { recursive: true });
  mkdirSync(join(root, 'not a post!'));
  const colors = {
    'cover.jpg': 'black',
    'slide_02.jpg': 'blue',
    'slide_10.jpg': 'green',
    'slide_02_thumb.jpg': 'red',
  };
  for (const [name, color] of Object.entries(colors)) writeFileSync(join(post, name), await image(color));
  writeFileSync(join(post, 'post.json'), JSON.stringify({ creator: 'someone', caption: '#grid study' }));
  assert.deepEqual(postFiles(post), ['slide_02.jpg', 'slide_10.jpg']);
  assert.equal(samplesPerVideo(['a.mp4']), 6);
  assert.equal(samplesPerVideo([...Array(10).fill('a.jpg'), ...Array(10).fill('b.mp4')]), 1);
  const first = await importFolder(root, 'Set', settings);
  assert.deepEqual(first.map((r) => r.status).sort(), ['added', 'failed']);
  const second = await importFolder(root, 'Set', settings);
  assert.ok(second.some((r) => r.status === 'known'));
  assert.equal(jobs().length, 1);
  const ref = reference(jobs()[0].ref);
  assert.equal(ref.frames.length, 2);
  assert.deepEqual(ref.hashtags, ['#grid']);
  const report = await GET(
    new Request('http://localhost?state=manual', {
      headers: { Authorization: 'Bearer ' + process.env.ATLAS_EDITOR_TOKEN },
    }),
  ).json();
  assert.deepEqual(report.states, [{ state: 'manual', n: 1 }]);
  assert.equal(report.jobs.length, 1);
  assert.deepEqual(
    { ...report.collections[0], synced: 0 },
    { name: 'Set', total: 1, media: 1, dna: 0, synced: 0 },
  );
});

test('A successful retry keeps previous proofs and prompt provenance private', async () => {
  const { j } = await setup();
  await manual(j.id, 'render', await image('orange'), 'artist', 'First private attempt');
  await manual(j.id, 'evaluate', verdict, 'editor');
  await manual(j.id, 'render', await candidate(), 'artist', 'Second private attempt');
  await manual(j.id, 'evaluate', verdict, 'editor');
  const draft = job(j.id);
  assert.equal(draft.state, 'review');
  assert.equal(draft.history.length, 1);
  assert.equal(draft.reason, undefined);
  assert.equal(draft.renderPrompts?.[1].text, 'Second private attempt');
  process.env.ATLAS_PUBLISH = 'yes';
  edit(j.id, 'approve', '', undefined, draft.updated);
  edit(j.id, 'publish', '', undefined, job(j.id).updated);
  assert.doesNotMatch(JSON.stringify(published(j.id)), /private attempt|renderPrompts|history/);
});

test('Automatic approval records the screening decision without publishing or retaining approval after edits', async () => {
  process.env.ATLAS_AUTO_APPROVE = 'yes';
  process.env.ATLAS_PUBLISH = 'yes';
  const { j } = await setup();
  await manual(j.id, 'render', await candidate(), 'artist');
  await manual(j.id, 'evaluate', verdict, 'critic');
  const proof = job(j.id);
  assert.equal(proof.state, 'approved');
  assert.equal(proof.approval?.by, 'automatic');
  assert.equal(proof.approval?.threshold, 90);
  assert.equal(published(j.id), undefined);
  assert.equal(asset(j.id, false, true), undefined);
  edit(j.id, 'edit', '', { ...proof.concept, title: 'New copy' }, proof.updated);
  assert.equal(job(j.id).state, 'review');
  assert.equal(job(j.id).approval, undefined);
  assert.throws(() => edit(j.id, 'publish', '', undefined, job(j.id).updated));
});
test('Auto-approval still rejects defects, low scores and reused media', async () => {
  process.env.ATLAS_AUTO_APPROVE = 'yes';
  process.env.ATLAS_ATTEMPTS = '1';
  await setup();
  for (const [i, j] of jobs().slice(1).entries()) {
    const file = i === 2 ? await image('orange') : await candidate();
    await manual(j.id, 'render', file, 'artist');
    await manual(
      j.id,
      'evaluate',
      i === 0
        ? { ...verdict, critical: ['impossible reflection'] }
        : i === 1
          ? { ...verdict, scores: { ...verdict.scores, originality: 20 } }
          : verdict,
      'critic',
    );
    assert.equal(job(j.id).state, 'rejected');
    assert.equal(job(j.id).approval, undefined);
  }
  assert.equal(studyMap().length, 0);
});
test('Rechecking a selected draft respects the current threshold and version', async () => {
  const { j } = await setup();
  await manual(j.id, 'render', await candidate(), 'artist');
  await manual(j.id, 'evaluate', verdict, 'critic');
  const proof = job(j.id);
  assert.throws(() => recheckDraft(j.id, proof.updated));
  process.env.ATLAS_AUTO_APPROVE = 'yes';
  process.env.ATLAS_THRESHOLD = '95';
  assert.throws(() => recheckDraft(j.id, proof.updated));
  process.env.ATLAS_THRESHOLD = '90';
  assert.throws(() => recheckDraft(j.id, proof.updated - 1));
  recheckDraft(j.id, proof.updated);
  assert.equal(job(j.id).approval?.by, 'automatic');
  assert.equal(studyMap().length, 0);
});
