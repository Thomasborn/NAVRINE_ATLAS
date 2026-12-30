import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { isAbsolute, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { digest, type Media } from './media';
import type { Frame, Job, Reference, Settings, Study, Stage } from './model';

let connection: DatabaseSync | undefined;
export function database() {
  if (connection) return connection;
  const dir = process.env.ATLAS_PRIVATE_DIR;
  if (
    !dir ||
    !isAbsolute(dir) ||
    resolve(/*turbopackIgnore: true*/ dir)
      .toLowerCase()
      .startsWith(/*turbopackIgnore: true*/ process.cwd().toLowerCase())
  )
    throw Error('Set ATLAS_PRIVATE_DIR outside the app');
  mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(/*turbopackIgnore: true*/ dir, 'atlas.sqlite'));
  const version = Number(db.prepare('PRAGMA user_version').get()?.user_version);
  if (version > 1) {
    db.close();
    throw Error('Database version newer than application');
  }
  db.exec(`
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    BEGIN IMMEDIATE;
    CREATE TABLE IF NOT EXISTS refs(id TEXT PRIMARY KEY, doc TEXT NOT NULL, synced INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS sync_date ON refs(synced);
    CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY, descriptor TEXT NOT NULL, bytes BLOB NOT NULL, thumb BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY, ref TEXT NOT NULL REFERENCES refs(id), doc TEXT NOT NULL,
      state TEXT NOT NULL, due INTEGER NOT NULL, updated INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS queue ON jobs(state,due);
    CREATE INDEX IF NOT EXISTS by_reference ON jobs(ref);
    CREATE TABLE IF NOT EXISTS ledger(at INTEGER, job TEXT, stage TEXT, cents INTEGER);
    CREATE INDEX IF NOT EXISTS ledger_date ON ledger(at);
    CREATE TABLE IF NOT EXISTS errors(at INTEGER, message TEXT);
    CREATE TABLE IF NOT EXISTS studies(id TEXT PRIMARY KEY, doc TEXT NOT NULL, created INTEGER, asset TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS events(id TEXT REFERENCES studies(id) ON DELETE CASCADE, kind TEXT, n INTEGER, PRIMARY KEY(id,kind));
    CREATE INDEX IF NOT EXISTS ref_source ON refs(json_extract(doc,'$.source'));
    CREATE VIRTUAL TABLE IF NOT EXISTS study_index USING fts5(id UNINDEXED,title,topics,concepts,body);
    CREATE TRIGGER IF NOT EXISTS index_study AFTER INSERT ON studies BEGIN
      INSERT INTO study_index VALUES(new.id,json_extract(new.doc,'$.title'),
        json_extract(new.doc,'$.tags')||' '||json_extract(new.doc,'$.series')||' '||json_extract(new.doc,'$.aesthetic'),
        json_extract(new.doc,'$.relatedTerms'),
        (SELECT group_concat(value,' ') FROM json_tree(new.doc) WHERE type='text'));
    END;
    CREATE TRIGGER IF NOT EXISTS remove_study AFTER DELETE ON studies BEGIN
      DELETE FROM study_index WHERE id=old.id;
    END;
    PRAGMA user_version=1;
    COMMIT;
  `);
  connection = db;
  return db;
}
export function close() {
  connection?.close();
  connection = undefined;
}
export function rows<T>(sql: string, ...params: SQLInputValue[]) {
  return database()
    .prepare(sql)
    .all(...params) as T[];
}
export function write(sql: string, ...params: SQLInputValue[]) {
  return database()
    .prepare(sql)
    .run(...params);
}
export function docs<T>(sql: string, ...params: SQLInputValue[]): T[] {
  return rows<{ doc: string }>(sql, ...params).map((row) => JSON.parse(row.doc));
}
export function atomic<T>(action: () => T): T {
  const db = database();
  db.exec('BEGIN IMMEDIATE');
  try {
    const v = action();
    db.exec('COMMIT');
    return v;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}
export function reference(id: string) {
  const ref = docs<Reference>('SELECT doc FROM refs WHERE id=?', id)[0];
  if (!ref) throw Error('Missing reference');
  return ref;
}
export function job(id: string) {
  const j = docs<Job>('SELECT doc FROM jobs WHERE id=?', id)[0];
  if (!j) throw Error('Missing job');
  return j;
}
export function saveRef(r: Reference) {
  write(
    'INSERT INTO refs VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET doc=excluded.doc,synced=excluded.synced',
    r.id,
    JSON.stringify(r),
    r.synced,
  );
}
export function save(j: Job) {
  j.updated = Math.max(Date.now(), j.updated + 1);
  write(
    'INSERT INTO jobs VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET doc=excluded.doc,state=excluded.state,due=excluded.due,updated=excluded.updated',
    j.id,
    j.ref,
    JSON.stringify(j),
    j.state,
    j.due,
    j.updated,
  );
}
export function enqueue(ref: string, settings: Settings, stage: Stage, extra: Partial<Job> = {}) {
  const j: Job = {
    id: randomUUID(),
    ref,
    settings,
    stage,
    created: Date.now(),
    updated: Date.now(),
    tries: 0,
    state: settings[stage === 'render' ? 'image' : 'vision'] === 'manual' ? 'manual' : 'queued',
    due: 0,
    attempt: 1,
    history: [],
    provenance: [],
    ...extra,
  };
  save(j);
  return j;
}
export function put(m: Media) {
  write('INSERT OR IGNORE INTO media VALUES(?,?,?,?)', m.frame.id, JSON.stringify(m.frame), m.bytes, m.thumb);
}
export function* descriptors() {
  for (const row of database().prepare('SELECT descriptor FROM media').iterate())
    yield JSON.parse(String(row.descriptor)) as Frame;
}
export function asset(id: string, small = false, publicOnly = false) {
  const result = rows<{ data: Uint8Array }>(
    'SELECT m.' +
      (small ? 'thumb' : 'bytes') +
      ' AS data FROM media m ' +
      (publicOnly ? 'JOIN studies s ON s.asset=m.id WHERE s.id=?' : 'WHERE m.id=?'),
    id,
  )[0];
  return result ? Buffer.from(result.data) : undefined;
}
export type ImportData = Pick<Reference, 'url' | 'creator' | 'caption' | 'collection' | 'published'>;
export function ingest(meta: ImportData, media: Media[], settings: Settings) {
  if (!meta.url && !media.length) throw Error('Attach media or a post link');
  const source = digest(media.map((m) => m.frame.id).join(':'));
  const id = digest(meta.url ? meta.url.split('/').at(-2)! : source);
  const prev = docs<Reference>('SELECT doc FROM refs WHERE id=?', id)[0];
  if (media.length && prev?.frames.length && prev.source !== source)
    throw Error('Media already attached. Import as a new study.');
  if (media.length && !prev?.frames.length) {
    const same = docs<Reference>(
      "SELECT doc FROM refs WHERE json_extract(doc,'$.source')=? AND json_array_length(doc,'$.frames')>0 LIMIT 1",
      source,
    )[0];
    if (same) return { id: same.id, added: false };
  }
  const now = Date.now();
  const caption = meta.caption || prev?.caption || '';
  const ref: Reference = {
    ...prev,
    ...meta,
    id,
    creator: meta.creator || prev?.creator || '',
    caption,
    published: meta.published || prev?.published || '',
    hashtags: caption.match(/#[\p{L}\p{N}_]+/gu) || [],
    frames: media.length ? media.map((m) => m.frame) : prev?.frames || [],
    source: media.length ? source : prev?.source || '',
    imported: prev?.imported || now,
    synced: now,
  };
  saveRef(ref);
  if (media.length && !prev?.frames.length) {
    media.forEach(put);
    enqueue(id, settings, 'analyze');
    return { id, added: true };
  }
  return { id, added: !prev };
}
export function spent() {
  return rows<{ cost: number }>(
    'SELECT coalesce(sum(cents),0) AS cost FROM ledger WHERE at>=?',
    Math.floor(Date.now() / 86400000) * 86400000,
  )[0].cost;
}
export function published(id: string) {
  if (!process.env.ATLAS_PRIVATE_DIR) return;
  return docs<Study>('SELECT doc FROM studies WHERE id=?', id)[0];
}
export function record(id: string, kind: 'save' | 'view' | 'search' | 'engage') {
  write(
    'INSERT INTO events SELECT id,?,1 FROM studies WHERE id=? ON CONFLICT(id,kind) DO UPDATE SET n=min(n+1,1000000000)',
    kind,
    id,
  );
}
