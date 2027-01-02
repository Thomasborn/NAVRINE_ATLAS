import type { Metadata } from 'next';

// The page is a client component, so its metadata lives here
export const metadata: Metadata = {
  title: 'Color palettes — Navrine Atlas',
  description: 'Color palettes drawn from Atlas aesthetics, ready to copy.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
