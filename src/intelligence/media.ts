import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Descriptor, Frame } from './model';

const run = promisify(execFile);
export const digest = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');
export type Media = { frame: Frame; bytes: Buffer; thumb: Buffer };
export async function normalize(bytes: Buffer, second?: number): Promise<Media> {
  const raw = sharp(bytes, { limitInputPixels: 42000000, failOn: 'error' });
  const meta = await raw.metadata();
  if (!['jpeg', 'png', 'webp', 'avif', 'heif'].includes(meta.format || '')) throw Error('Unsupported image');
  const { data, info } = await raw
    .rotate()
    .flatten({ background: '#fff' })
    .resize(4096, 4096, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 94 })
    .toBuffer({ resolveWithObject: true });
  const source = sharp(data);
  const grey = await source.clone().resize(9, 8, { fit: 'fill' }).greyscale().raw().toBuffer();
  let hash = '';
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      const i = y * 9 + x;
      hash += grey[i] > grey[i + 1] ? '1' : '0';
    }
  // A spatial colour embedding with centred channels and a coarse colour histogram.
  const pixels = await source.clone().resize(12, 12, { fit: 'fill' }).removeAlpha().raw().toBuffer();
  const hist = Array<number>(64).fill(0);
  const colors = new Map<string, number>();
  for (let i = 0; i < pixels.length; i += 3) {
    const rgb = Array.from(pixels.subarray(i, i + 3));
    const color = '#' + rgb.map((v) => ((v >> 5) * 32 + 16).toString(16).padStart(2, '0')).join('');
    colors.set(color, (colors.get(color) || 0) + 1);
    hist[(rgb[0] >> 6) * 16 + (rgb[1] >> 6) * 4 + (rgb[2] >> 6)]++;
  }
  const unit = (a: number[]) => {
    const n = Math.hypot(...a) || 1;
    return a.map((v) => v / n);
  };
  const vector = unit([...unit(Array.from(pixels, (v) => v - 127.5)), ...unit(hist.map(Math.sqrt))]);
  const palette = [...colors]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([c]) => c);
  const thumb = await source
    .resize(768, 768, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer();
  return {
    frame: { id: digest(data), second, width: info.width, height: info.height, hash, vector, palette },
    bytes: data,
    thumb,
  };
}
export function compare(candidate: Descriptor, others: Iterable<Descriptor>) {
  let nearest = 0,
    distance = 64;
  for (const other of others) {
    distance = Math.min(distance, [...candidate.hash].filter((v, i) => v !== other.hash[i]).length);
    nearest = Math.max(
      nearest,
      candidate.vector.reduce((s, v, i) => s + v * other.vector[i], 0),
    );
  }
  return { nearest, distance };
}

export const isVideo = (name: string, type = '') =>
  type.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/i.test(name);
export async function frames(file: File, samples = 6) {
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!isVideo(file.name, file.type))
    return [await normalize(bytes)];
  const temp = await mkdtemp(join(tmpdir(), 'atlas-'));
  try {
    const path = join(temp, 'input');
    await writeFile(path, bytes, { mode: 0o600 });
    const format = /\.webm$/i.test(file.name) ? 'matroska' : 'mov';
    const args = ['-v', 'error', '-protocol_whitelist', 'file', '-f', format];
    const { stdout } = await run(
      'ffprobe',
      [...args, '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
      { timeout: 10000 },
    );
    const duration = Number(stdout.trim());
    if (!(duration > 0 && duration <= 600)) throw Error('Invalid duration');
    const result: Media[] = [];
    for (let i = 0; i < samples; i++) {
      const second = (duration * (i + 0.5)) / samples;
      const { stdout } = await run(
        'ffmpeg',
        [
          '-nostdin',
          ...args,
          '-ss',
          second.toFixed(3),
          '-threads',
          '2',
          '-i',
          path,
          '-frames:v',
          '1',
          '-vf',
          'scale=1280:1280:force_original_aspect_ratio=decrease',
          '-c:v',
          'mjpeg',
          '-f',
          'image2pipe',
          'pipe:1',
        ],
        { encoding: 'buffer', timeout: 12000, maxBuffer: 8 * 1024 * 1024 },
      );
      if (stdout.length) result.push(await normalize(stdout, second));
    }
    if (!result.length) throw Error('No frames');
    return result;
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

export function postURL(raw: string) {
  if (!raw) return '';
  const match = raw
    .trim()
    .match(/^https:\/\/(?:(?:www|m)\.)?instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)\/?(?:[?#].*)?$/i);
  if (!match) throw Error('Expected an Instagram post URL');
  return (
    'https://www.instagram.com/' + match[1].toLowerCase().replace('reels', 'reel') + '/' + match[2] + '/'
  );
}
export function savedPosts(input: string) {
  const root = JSON.parse(input);
  const rows = Array.isArray(root) ? root : root.saved_saved_media;
  if (!Array.isArray(rows) || !rows.length || rows.length > 5000) throw Error('Invalid export');
  return rows
    .map((row) => {
      const media = row.string_map_data?.['Saved on'] ?? row.string_list_data?.[0];
      return {
        url: postURL(row.url || media?.href || ''),
        creator: String(row.creator || row.title || '').slice(0, 160),
        caption: String(row.caption || '').slice(0, 4000),
        published: String(row.published || '').slice(0, 100),
      };
    })
    .filter((row) => row.url);
}
