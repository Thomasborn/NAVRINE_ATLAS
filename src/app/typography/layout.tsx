import type { Metadata } from 'next';

// The page is a client component, so its metadata lives here
export const metadata: Metadata = {
  title: 'Typography — Navrine Atlas',
  description: 'Typeface pairings and stacks for Atlas directions.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
