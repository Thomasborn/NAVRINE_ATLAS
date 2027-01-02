import type { Metadata } from 'next';

// The page is a client component, so its metadata lives here
export const metadata: Metadata = {
  title: 'Assets — Navrine Atlas',
  description: 'Templates, color packs, UI kits and shot lists you can request from Navrine Studio.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
