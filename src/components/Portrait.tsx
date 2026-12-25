import React, { useEffect, useRef, useState } from 'react';
import portrait from '../assets/portrait/harsh.webp';
import expressions from '../assets/portrait/expressions.webp';

const frames = {
  wink: '0% 0%',
  surprise: '-50% 0%',
  laugh: '0% -50%',
  pout: '-50% -50%',
};

export function Portrait() {
  const [face, setFace] = useState<keyof typeof frames | null>(null);
  const [ready, setReady] = useState(false);
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const reset = useRef<number | undefined>(undefined);

  useEffect(() => {
    function cancel() {
      window.clearTimeout(reset.current);
      start.current = null;
      setFace(null);
    }
    window.addEventListener('blur', cancel);
    return () => {
      window.removeEventListener('blur', cancel);
      window.clearTimeout(reset.current);
    };
  }, []);

  function release(e: React.PointerEvent<HTMLButtonElement>) {
    if (start.current?.id !== e.pointerId) return;
    start.current = null;
    reset.current = window.setTimeout(() => setFace(null), e.type === 'pointerup' ? 650 : 0);
  }

  return (
    <button
      type="button"
      aria-label="Harshvardhan Salaria — tap to wink or drag to change expressions"
      title="Tap or drag my face"
      className="relative block w-full aspect-square touch-none cursor-grab active:cursor-grabbing rounded-full focus-visible:outline-2 focus-visible:outline-sky-300"
      onContextMenu={e => e.preventDefault()}
      onPointerDown={e => {
        if (start.current || !e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        window.clearTimeout(reset.current);
        start.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        setFace('wink');
      }}
      onPointerMove={e => {
        const origin = start.current;
        if (!origin || origin.id !== e.pointerId) return;
        const x = e.clientX - origin.x;
        const y = e.clientY - origin.y;
        if (Math.hypot(x, y) < 14) setFace('wink');
        else if (Math.abs(x) > Math.abs(y)) setFace('surprise');
        else setFace(y < 0 ? 'laugh' : 'pout');
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onClick={e => {
        if (e.detail || start.current) return;
        window.clearTimeout(reset.current);
        setFace('wink');
        reset.current = window.setTimeout(() => setFace(null), 700);
      }}
    >
      <span
        data-face={face ?? 'rest'}
        className="block size-full overflow-hidden relative pointer-events-none drop-shadow-[0_20px_50px_rgba(0,0,0,0.8)] motion-safe:transition-transform motion-safe:duration-200"
        style={{ transform: face ? 'scale(1.035)' : undefined }}
      >
        <img src={portrait} alt="" draggable={false} fetchPriority="high"
          className="size-full" style={{ visibility: ready && face ? 'hidden' : 'visible' }} />
        <img src={expressions} alt="" draggable={false} onLoad={() => setReady(true)}
          className="absolute top-0 left-0 w-[200%] h-[200%] max-w-none"
          style={{ visibility: ready && face ? 'visible' : 'hidden', translate: face ? frames[face] : undefined }} />
      </span>
    </button>
  );
}
