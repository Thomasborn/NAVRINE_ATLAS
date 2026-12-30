// Older local checkouts kept duplicate reference folders under public/images.
// Deny both paths even when running a development server against such a checkout.
export function proxy() {
  return new Response(null, {
    status: 404,
    headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' },
  });
}

export const config = {
  matcher: ['/images/instagram/:path*', '/images/signals/:path*'],
};
