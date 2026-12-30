import { record } from '@/intelligence/store';
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const kind = new URL(req.url).searchParams.get('kind');
  if (
    !process.env.ATLAS_PRIVATE_DIR ||
    req.headers.get('sec-fetch-site') !== 'same-origin' ||
    !(kind === 'view' || kind === 'save' || kind === 'search' || kind === 'engage')
  )
    return new Response(null, { status: 400 });
  record((await ctx.params).id, kind);
  return new Response(null, { status: 204 });
}
