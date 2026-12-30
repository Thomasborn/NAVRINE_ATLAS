import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { frames, isVideo, postURL, type Media } from './media';
import { atomic, docs, ingest } from './store';
import { maxFrames, type Reference, type Settings } from './model';

const image = /\.(jpe?g|png|webp)$/i;
const text = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : '');

// One folder per post, named by its shortcode. A cover or *_thumb file repeats other media in the post.
export function postFiles(dir: string) {
  const files = readdirSync(dir)
    .filter((f) => (image.test(f) || isVideo(f)) && !/_thumb\.\w+$/i.test(f))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  const main = files.filter((f) => !/^cover\.\w+$/i.test(f));
  return main.length ? main : files;
}
// Stills keep one frame each. Videos share what is left of the frame allowance.
export function samplesPerVideo(files: string[]) {
  const videos = files.filter((f) => isVideo(f)).length;
  return videos ? Math.max(1, Math.min(6, Math.floor((maxFrames - files.length + videos) / videos))) : 0;
}
export type FolderResult = { post: string; status: 'added' | 'known' | 'failed'; note: string };
export async function importFolder(
  root: string,
  collection: string,
  settings: Settings,
  report: (r: FolderResult) => void = () => {},
) {
  const results: FolderResult[] = [];
  const done = (post: string, status: FolderResult['status'], note: string) => {
    results.push({ post, status, note });
    report(results.at(-1)!);
  };
  const posts = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  // Decoding dominates, so a few posts run side by side. Database writes stay synchronous.
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let post = posts.shift(); post; post = posts.shift()) await one(post);
    }),
  );
  return results;

  async function one(post: string) {
    try {
      const dir = join(root, post);
      const url = postURL('https://www.instagram.com/p/' + post + '/');
      const known = docs<Reference>(
        "SELECT doc FROM refs WHERE json_extract(doc,'$.url')=? AND json_array_length(doc,'$.frames')>0",
        url,
      )[0];
      const info = join(dir, 'post.json');
      const meta = existsSync(info) ? JSON.parse(readFileSync(info, 'utf8')) : {};
      const data = {
        url,
        collection,
        creator: text(meta.creator, 160),
        caption: text(meta.caption, 4000),
        published: text(meta.published, 100),
      };
      if (known) {
        atomic(() => ingest(data, [], settings));
        done(post, 'known', 'metadata synchronized');
        return;
      }
      const all = postFiles(dir);
      if (!all.length) throw Error('No supported media');
      const files = all.slice(0, maxFrames);
      const samples = samplesPerVideo(files);
      const media: Media[] = [];
      for (const name of files)
        media.push(...(await frames(new File([readFileSync(join(dir, name))], name), samples)));
      const { added } = atomic(() => ingest(data, media, settings));
      const skipped = all.length - files.length;
      done(
        post,
        added ? 'added' : 'known',
        media.length + ' frames' + (skipped ? ', ' + skipped + ' files over the limit skipped' : ''),
      );
    } catch (e) {
      done(post, 'failed', e instanceof Error ? e.message.split('\n')[0].slice(0, 160) : 'unknown');
    }
  }
}
