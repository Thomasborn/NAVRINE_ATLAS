import type { Metadata } from 'next';

// The page is a client component, so its metadata lives here
export const metadata: Metadata = {
  title: 'Taste index — Navrine Atlas',
  description: 'Place visual directions from minimal to maximal and classic to experimental.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
