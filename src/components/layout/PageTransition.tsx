'use client';

import { ViewTransition } from 'react';
import { usePathname } from 'next/navigation';

/** Page change animation (inspired by danielamuntyan.com): keyed by path, so a
 *  navigation unmounts the old page and mounts the new one inside a view
 *  transition — the new page wipes up over the old (`.page-in` / `.page-out`
 *  in globals.css). Same-page updates (calendar filters etc.) don't animate.
 *  Needs `experimental.viewTransition`; browsers without the View Transitions
 *  API simply swap pages as before. */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <ViewTransition key={pathname} enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
