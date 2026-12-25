import React, { useEffect, useRef } from 'react';
import portrait from '../assets/portrait/harsh.webp';
import expressions from '../assets/portrait/expressions.webp';
import reactions from '../assets/portrait/reactions.webp';

const N = 620;
const margin = 155;
const size = N + margin * 2;
type Face = 'rest' | 'left' | 'right' | 'blink' | 'nose' | 'kiss' | 'shock' | 'strain' | 'angry';

function feature(x: number, y: number): Face {
  if (Math.abs(y - .535) < .073 && Math.abs(Math.abs(x - .5) - .117) < .098)
    return x < .5 ? 'left' : 'right';
  if (Math.abs(x - .5) < .085 && y > .55 && y < .727) return 'nose';
  if (Math.abs(x - .5) < .123 && y >= .727 && y < .852) return 'kiss';
  return 'rest';
}

// Sample a moving patch in reverse, in small steps so a long pull never folds over.
function pull(ctx: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, radius: number) {
  const l = Math.max(0, Math.floor(Math.min(x, x + dx) - radius));
  const t = Math.max(0, Math.floor(Math.min(y, y + dy) - radius));
  const w = Math.min(size, Math.ceil(Math.max(x, x + dx) + radius)) - l;
  const h = Math.min(size, Math.ceil(Math.max(y, y + dy) + radius)) - t;
  const pixels = ctx.getImageData(l, t, w, h);
  const src = new Uint32Array(pixels.data.buffer);
  const dest = ctx.createImageData(w, h);
  const out = new Uint32Array(dest.data.buffer);
  const steps = Math.ceil(Math.hypot(dx, dy) * 3 / radius) || 1;
  const sx = dx / steps, sy = dy / steps;
  const r2 = radius * radius;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      let u = i, v = j;
      for (let k = steps; k > 0; k--) {
        const a = u + l - x - k * sx, b = v + t - y - k * sy;
        const weight = 1 - (a*a + b*b) / r2;
        if (weight > 0) {
          u -= sx * weight * weight;
          v -= sy * weight * weight;
        }
      }
      out[j*w+i] = src[Math.round(v)*w + Math.round(u)];
    }
  }
  ctx.putImageData(dest, l, t);
}

function animate(button: HTMLButtonElement, canvas: HTMLCanvasElement, base: HTMLImageElement,
                 sheet: HTMLImageElement, extra: HTMLImageElement) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let face: Face = 'rest', hover: Face = 'rest';
  let gazeX = 0, gazeY = 0, dx = 0, dy = 0, originX = 0, originY = 0;
  let held: { id: number; x: number; y: number; width: number } | null = null;
  let dragging = false, locked = false, timer = 0, frame = 0, bounce = 0;

  // Register the eyes and mouth to the neutral head. Keep the hair and ears still.
  const patches = new Map<number, HTMLCanvasElement>();
  function patch(img: HTMLImageElement, cx: number, top: number, x: number, y: number, rx: number, ry: number) {
    const cached = patches.get(x);
    if (cached) return ctx.drawImage(cached, margin, margin);
    const layer = document.createElement('canvas');
    layer.width = N;
    layer.height = N;
    const brush = layer.getContext('2d')!;
    brush.drawImage(img, cx-313, top, 627, 627, 0, 0, N, N);
    brush.translate(x*N, y*N);
    brush.scale(rx*N, ry*N);
    const mask = brush.createRadialGradient(0,0,.58,0,0,1);
    mask.addColorStop(0, 'black');
    mask.addColorStop(1, 'transparent');
    brush.globalCompositeOperation = 'destination-in';
    brush.fillStyle = mask;
    brush.fillRect(-12,-24,24,48);
    patches.set(x, layer);
    ctx.drawImage(layer, margin, margin);
  }
  function draw() {
    frame = 0;
    ctx.clearRect(0,0,size,size);
    ctx.drawImage(base, margin, margin, N, N);
    if (face === 'left' || face === 'blink') patch(extra, 324, 5, .385, .539, .111, .064);
    if (face === 'right' || face === 'blink') patch(extra, 324, 5, .616, .539, .111, .064);
    if (face === 'kiss') patch(extra, 918, -4, .5, .783, .178, .099);
    if (face === 'nose' || face === 'shock' || face === 'strain' || face === 'angry') {
      ctx.clearRect(0,0,size,size);
      const shock = face === 'shock';
      const cx = shock ? 947 : face === 'strain' ? 325 : 918;
      const top = shock ? 0 : face === 'nose' ? -4 : 604;
      ctx.drawImage(shock ? sheet : extra, cx-313, top, 627, 608, margin, margin, N, N*608/627);
    }
    if ((face === 'rest' || face === 'kiss') && (gazeX || gazeY)) {
      for (const x of [.386, .615]) pull(ctx, margin+x*N, margin+.535*N, gazeX, gazeY, 45);
    }
    if (dx || dy) pull(ctx, originX, originY, dx, dy, 167);
    button.dataset.face = face;
  }
  function show(next: Face) {
    face = next;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function reset() {
    clearTimeout(timer);
    cancelAnimationFrame(bounce);
    held = null;
    locked = dragging = false;
    dx = dy = 0;
  }
  function react(next: Face, ms: number) {
    locked = true;
    show(next);
    clearTimeout(timer);
    timer = window.setTimeout(() => { locked = false; show(hover); }, ms);
  }
  function point(e: PointerEvent) {
    const r = button.getBoundingClientRect();
    return { x: (e.clientX-r.left)/r.width, y: (e.clientY-r.top)/r.height, width:r.width };
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0 || held) return;
    reset();
    const {x,y,width} = point(e);
    held = { id:e.pointerId, x:e.clientX, y:e.clientY, width };
    button.setPointerCapture(e.pointerId);
    originX = margin + x*N;
    originY = margin + y*N;
    const hit = feature(x,y);
    show(hit === 'rest' ? 'shock' : hit);
    if (hit !== 'rest') timer = window.setTimeout(() => show('shock'), 550);
  }
  function move(e: PointerEvent) {
    if (held) {
      if (held.id !== e.pointerId) return;
      const x = e.clientX-held.x, y = e.clientY-held.y;
      const d = Math.hypot(x,y);
      if (!dragging && d < 7) return;
      dragging = true;
      clearTimeout(timer);
      const scale = 158 * Math.tanh(d*N/held.width/175) / (d || 1);
      dx = x*scale;
      dy = y*scale;
      show(d > held.width*.09 ? 'strain' : 'shock');
    } else if (e.pointerType === 'mouse') {
      const {x,y} = point(e);
      hover = feature(x,y);
      gazeX = Math.round(12*Math.tanh((x-.5)*4));
      gazeY = Math.round(6*Math.tanh((y-.54)*5));
      if (!locked) show(hover);
    }
  }
  function leave() {
    hover = 'rest';
    gazeX = gazeY = 0;
    if (!held && !locked) show(hover);
  }
  function cancel() { reset(); leave(); }
  function up(e: PointerEvent) {
    if (!held || held.id !== e.pointerId) return;
    held = null;
    hover = 'rest';
    gazeX = gazeY = 0;
    if (!dragging) { react(face, 420); return; }
    dragging = false;
    const x = dx, y = dy, start = performance.now();
    react('angry', 1450);
    function spring(now: number) {
      const t = (now-start)/1000;
      const k = t > .55 || reduced.matches ? 0 : Math.exp(-9*t)*Math.cos(21*t);
      dx = x*k;
      dy = y*k;
      show('angry');
      if (k) bounce = requestAnimationFrame(spring);
    }
    spring(start);
  }
  function lost(e: PointerEvent) { if (held?.id === e.pointerId) cancel(); }
  function click(e: MouseEvent) {
    if (!e.detail && !held) { reset(); react('left', 550); }
  }
  const blink = window.setInterval(() => {
    if (!held && !locked && face === 'rest' && !document.hidden && !reduced.matches)
      react('blink', 135);
  }, 4400);
  button.addEventListener('pointerdown', down);
  button.addEventListener('pointermove', move);
  button.addEventListener('pointerleave', leave);
  button.addEventListener('pointerup', up);
  button.addEventListener('lostpointercapture', lost);
  button.addEventListener('pointercancel', cancel);
  button.addEventListener('click', click);
  window.addEventListener('blur', cancel);
  draw();
  base.style.visibility = 'hidden';
  return () => {
    reset();
    clearInterval(blink);
    cancelAnimationFrame(frame);
    button.removeEventListener('pointerdown', down);
    button.removeEventListener('pointermove', move);
    button.removeEventListener('pointerleave', leave);
    button.removeEventListener('pointerup', up);
    button.removeEventListener('lostpointercapture', lost);
    button.removeEventListener('pointercancel', cancel);
    button.removeEventListener('click', click);
    window.removeEventListener('blur', cancel);
  };
}

export function Portrait() {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const button = ref.current!;
    const base = button.querySelector('img')!;
    const sheet = new Image(), extra = new Image();
    sheet.src = expressions;
    extra.src = reactions;
    let disposed = false, stop: (() => void) | undefined;
    Promise.all([base.decode(), sheet.decode(), extra.decode()]).then(() => {
      if (!disposed) stop = animate(button, button.querySelector('canvas')!, base, sheet, extra);
    }).catch(() => { /* Leave the static portrait visible on network failure. */ });
    return () => { disposed = true; stop?.(); };
  }, []);
  return (
    <button ref={ref} type="button" aria-label="Harshvardhan Salaria — touch my eyes, nose or lips, or pull my cheeks"
      title="Touch my eyes, nose or lips, or drag my cheeks" onContextMenu={e => e.preventDefault()}
      className="relative block w-full aspect-square touch-none cursor-grab active:cursor-grabbing rounded-full focus-visible:outline-2 focus-visible:outline-sky-300 drop-shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
      <img src={portrait} alt="" draggable={false} fetchPriority="high" className="size-full pointer-events-none" />
      <canvas width={size} height={size} aria-hidden="true"
        className="absolute -top-1/4 -left-1/4 w-[150%] h-[150%] max-w-none pointer-events-none" />
    </button>
  );
}
