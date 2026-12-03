import type { ReactNode } from 'react';
import './globals.css';

/* La mise en page racine réelle (avec <html>) est app/[locale]/layout.tsx, qui connaît la langue. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
