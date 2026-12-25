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

  // Landmark positions in the 620px portrait: brow, upper/lower lids,
  // nose, top lip, lip opening, bottom lip and half-width of the mouth.
  const neutral = [300, 322, 345, 425, 471, 487, 516, 61];
  const landmarks: Partial<Record<Face, number[]>> = {
    nose:   [264, 305, 350, 420, 458, 487, 521, 34],
    shock:  [256, 294, 340, 410, 446, 490, 537, 40],
    strain: [314, 332, 337, 414, 448, 475, 513, 63],
    angry:  [305, 324, 343, 414, 456, 484, 524, 55],
    kiss:   [300, 322, 345, 425, 458, 487, 521, 34],
  };
  function geometry(name: Face) {
    const [brow, upper, lower, nose, top, mid, bottom, width] = landmarks[name] ?? neutral;
    const eye = (side: Face) => name === side || name === 'blink'
      ? [214, 300, 331, 335, 375] : [214, brow, upper, lower, 375];
    return [...eye('left'), ...eye('right'), 375, nose, top, mid, bottom, 552,
      168, 310-width, 310+width, 452, name === 'nose' ? 24 : 0];
  }

  // Keep a fixed silhouette. Feather the expressive area into the original skin.
  const poses = new Map<Face, HTMLCanvasElement>();
  function pose(name: Face) {
    const cached = poses.get(name);
    if (cached) return cached;
    const layer = document.createElement('canvas');
    layer.width = layer.height = N;
    const brush = layer.getContext('2d')!;
    brush.drawImage(base, 0, 0, N, N);
    function patch(img: HTMLImageElement, cx: number, top: number, x: number, y: number,
                   rx: number, ry: number, inner: number) {
      const part = document.createElement('canvas');
      part.width = part.height = N;
      const c = part.getContext('2d')!;
      c.drawImage(img, cx-313, top, 627, 627, 0, 0, N, N);
      c.translate(x,y);
      c.scale(rx,ry);
      const mask = c.createRadialGradient(0,0,inner,0,0,1);
      mask.addColorStop(0,'black');
      mask.addColorStop(1,'transparent');
      c.globalCompositeOperation = 'destination-in';
      c.fillStyle = mask;
      c.fillRect(-12,-24,24,48);
      brush.globalCompositeOperation = 'source-atop';
      brush.drawImage(part,0,0);
    }
    if (name === 'left' || name === 'blink') patch(extra,324,5,239,334,69,40,.58);
    if (name === 'right' || name === 'blink') patch(extra,324,5,382,334,69,40,.58);
    if (name === 'kiss') patch(extra,918,-4,310,485,110,61,.58);
    if (name === 'nose' || name === 'shock' || name === 'strain' || name === 'angry') {
      const cx = name === 'shock' ? 947 : name === 'strain' ? 325 : 918;
      const top = name === 'shock' ? 0 : name === 'nose' ? -4 : 604;
      const image = name === 'shock' ? sheet : extra;
      for (const x of [243,377]) patch(image,cx,top,x,309,87,95,.74);
      patch(image,cx,top,310,409,90,112,.65);
      patch(image,cx,top,310,477,110,75,.8);
    }
    poses.set(name, layer);
    return layer;
  }

  // Resample both poses onto the same moving landmarks before blending.
  // Rounding shared boundaries prevents transparent seams between strips.
  function warp(c: CanvasRenderingContext2D, image: HTMLCanvasElement, src: number[], dst: number[]) {
    for (const offset of [0,5]) {
      const x = offset === 0 ? 140 : 310;
      for (let j = offset; j < offset+4; j++) {
        if (j === offset+2 && src[20] !== dst[20]) {
          const sign = offset === 0 ? 1 : -1;
          const center = offset === 0 ? 239 : 381;
          const a = center + sign*src[20], b = center + sign*dst[20];
          c.drawImage(image,x,src[j],a-x,src[j+1]-src[j],x,dst[j],b-x,dst[j+1]-dst[j]);
          c.drawImage(image,a,src[j],x+170-a,src[j+1]-src[j],b,dst[j],x+170-b,dst[j+1]-dst[j]);
        } else {
          c.drawImage(image,x,src[j],170,src[j+1]-src[j],x,dst[j],170,dst[j+1]-dst[j]);
        }
      }
    }
    for (let i = 16; i < 19; i++) {
      for (let j = 10; j < 15; j++) {
        c.drawImage(image,src[i],src[j],src[i+1]-src[i],src[j+1]-src[j],
          dst[i],dst[j],dst[i+1]-dst[i],dst[j+1]-dst[j]);
      }
    }
  }
  const surface = document.createElement('canvas');
  surface.width = surface.height = N;
  const paint = surface.getContext('2d')!;
  let from = pose('rest'), to = from;
  let current = geometry('rest'), source = current, target = current;
  let started = 0, duration = 0, lookingX = 0, lookingY = 0, lastTime = 0;
  function draw(now: number) {
    frame = 0;
    const progress = duration ? Math.min(1,Math.max(0,(now-started)/duration)) : 1;
    const t = progress*progress*(3-2*progress);
    if (progress < 1) {
      current = source.map((v,i) => Math.round(v+(target[i]-v)*t));
      paint.clearRect(0,0,N,N);

      warp(paint,from,source,current);
      paint.globalAlpha = t*t/(t*t+(1-t)*(1-t));
      warp(paint,to,target,current);
      paint.globalAlpha = 1;
      // Fade the moving mesh before it reaches the stationary jawline.
      const edge = paint.createLinearGradient(0, 0, 0, N);
      edge.addColorStop(0, 'transparent');
      edge.addColorStop(.78, 'transparent');
      edge.addColorStop(.9, 'black');
      paint.globalCompositeOperation = 'destination-out';
      paint.fillStyle = edge;
      paint.fillRect(0,0,N,N);
      paint.globalCompositeOperation = 'destination-over';
      paint.drawImage(pose('rest'),0,0);
      paint.globalCompositeOperation = 'source-over';
    } else {
      current = target;
      duration = 0;
    }
    ctx.clearRect(0,0,size,size);
    ctx.drawImage(duration ? surface : to, margin, margin, N, N);
    const follow = reduced.matches ? 1 : 1-Math.exp(-Math.max(0,now-lastTime)/48);
    lastTime = now;
    const tracking = face === 'rest' || face === 'kiss';
    const aimX = tracking ? gazeX : 0, aimY = tracking ? gazeY : 0;
    lookingX += (aimX-lookingX)*follow;
    lookingY += (aimY-lookingY)*follow;
    if (Math.hypot(lookingX,lookingY) > .5) {
      for (const x of [.386, .615]) pull(ctx, margin+x*N, margin+.535*N, lookingX, lookingY, 45);
    }
    if (dx || dy) pull(ctx, originX, originY, dx, dy, 167);
    button.dataset.face = face;
    if (duration || Math.hypot(aimX-lookingX,aimY-lookingY) > .3) frame = requestAnimationFrame(draw);
  }
  function show(next: Face) {
    if (face !== next) {
      // If a new gesture interrupts a reaction, start at the visible pose.
      if (duration && current !== source) {
        from = document.createElement('canvas');
        from.width = from.height = N;
        from.getContext('2d')!.drawImage(surface,0,0);
      } else if (!duration) from = to;
      source = current;
      target = geometry(next);
      to = pose(next);
      started = performance.now();
      duration = reduced.matches ? 0 : next === 'blink' ? 90 : face === 'blink' ? 125
        : next === 'rest' ? (face === 'angry' ? 380 : 245)
        : next === 'strain' || next === 'left' || next === 'right' ? 145 : 210;
      face = next;
    }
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
  draw(performance.now());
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
