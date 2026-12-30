'use client';
import { useState, useEffect } from 'react';

export function Interactions({ id, search }: { id: string; search: boolean }) {
  const key = 'atlas-saved-' + id;
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const event = (kind: string) =>
      fetch('/studies/' + id + '/event?kind=' + kind, { method: 'POST', keepalive: true }).catch(() => {});
    event(search ? 'search' : 'view');
    const t = setTimeout(() => {
      if (!document.hidden) event('engage');
    }, 20000);
    const raf = requestAnimationFrame(() => setSaved(localStorage.getItem(key) === '1'));
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, [key, id, search]);
  return (
    <button
      className="pill"
      aria-pressed={saved}
      onClick={() => {
        if (!saved) void fetch('/studies/' + id + '/event?kind=save', { method: 'POST' }).catch(() => {});
        localStorage.setItem(key, saved ? '0' : '1');
        setSaved(!saved);
      }}
    >
      {saved ? 'Saved on this device' : 'Save study'}
    </button>
  );
}
