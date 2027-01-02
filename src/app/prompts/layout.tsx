import type { Metadata } from 'next';

// The page is a client component, so its metadata lives here
export const metadata: Metadata = {
  title: 'Prompts — Navrine Atlas',
  description: 'Image prompts for every Atlas direction, ready to copy.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
