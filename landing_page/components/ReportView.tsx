'use client';

import { useEffect } from 'react';

/** Reports a visit after 3 seconds on the screen: link checkers load a page, some with a browser's name, but nobody looks at it. */
export function ReportView({ path, source }: { path: string; source: string }) {
  useEffect(() => {
    let left = 3;
    const timer = setInterval(() => {
      if (document.visibilityState !== 'visible' || --left) return;
      clearInterval(timer);
      void fetch('/api/view', { method: 'POST', body: JSON.stringify({ path, source }), keepalive: true }).catch(() => {});
    }, 1000);
    return () => clearInterval(timer);
  }, [path, source]);
  return null;
}
