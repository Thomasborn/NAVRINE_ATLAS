import type { Metadata } from 'next';

// The page is a client component, so its metadata lives here
export const metadata: Metadata = {
  title: 'Search — Navrine Atlas',
  description: 'Find Atlas aesthetics and visual signals by name, category or use case.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
