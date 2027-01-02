'use client';
import { useRef, type PointerEvent, type ReactNode } from 'react';
import AtlasMark from '@/components/brand/AtlasMark';

function Sticker({ className, children }: { className: string; children: ReactNode }) {
  const offset = useRef({ x: 0, y: 0 });
  const grab = useRef<{ x: number; y: number } | null>(null);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { x: e.clientX - offset.current.x, y: e.clientY - offset.current.y };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const board = e.currentTarget.parentElement;
    if (!grab.current || !board) return;
    const el = e.currentTarget;
    const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
    const x = clamp(e.clientX - grab.current.x, -el.offsetLeft, board.clientWidth - el.offsetWidth - el.offsetLeft);
    const y = clamp(e.clientY - grab.current.y, -el.offsetTop, board.clientHeight - el.offsetHeight - el.offsetTop);
    offset.current = { x, y };
    el.style.translate = `${x}px ${y}px`;
  };
  const onUp = () => {
    grab.current = null;
  };

  return (
    <div
      className={`sticker ${className}`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {children}
    </div>
  );
}

/** Four things editors accept, with stickers the visitor can drag around the board. */
export default function StickerBoard() {
  return (
    <div className="sticker-board">
      <ul className="sticker-quads">
        <li>Viral content patterns</li>
        <li>Prompts and asset packs</li>
        <li>Trends and aesthetics</li>
        <li>Photography and references</li>
      </ul>
      <div className="sticker-layer" aria-hidden="true">
        <Sticker className="sticker-atlas">
          <AtlasMark size={104} />
        </Sticker>
        <Sticker className="sticker-bolt">
          <svg viewBox="0 0 120 120" width="118" height="118">
            <path
              d="M58 6 114 22 92 46 112 62 100 108 62 114 8 98 30 74 8 58 22 12Z"
              fill="#2f5bff"
              stroke="#f5f5f0"
              strokeWidth="7"
              strokeLinejoin="round"
            />
            <path d="M42 34h38L60 56h22L42 88l12-24H36Z" fill="#f5f5f0" />
          </svg>
        </Sticker>
        <Sticker className="sticker-label">Navrine Studio</Sticker>
      </div>
    </div>
  );
}
