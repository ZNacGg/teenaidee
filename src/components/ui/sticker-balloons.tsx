"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";

/*
 * The sticker sheet: 22 flat cartoon stickers, each in a 100 × 100 box with a black outline. `sticker()` cuts
 * one out: a white border round its outline and a soft shadow under it, as an SVG data URL, so the browser
 * draws it once and only moves it after that.
 */

const O = `stroke="#121212" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;

const face = (cx: number, cy: number, s = 1) =>
  `<ellipse cx="${cx - 9 * s}" cy="${cy - 4 * s}" rx="${3.2 * s}" ry="${4.6 * s}" fill="#121212"/><ellipse cx="${cx + 9 * s}" cy="${cy - 4 * s}" rx="${3.2 * s}" ry="${4.6 * s}" fill="#121212"/><path d="M${cx - 12 * s} ${cy + 6 * s} Q${cx} ${cy + 17 * s} ${cx + 12 * s} ${cy + 6 * s}" fill="none" ${O}/>`;

const art: Record<string, string> = {
  lollipop: `<rect x="46.5" y="52" width="7" height="40" rx="3.5" fill="#fff" ${O}/><circle cx="50" cy="36" r="27" fill="#ff4fa3" ${O}/><path d="M50 36c0-3 4-4 6-2 3 3 1 9-4 10-7 1-12-5-10-12 2-8 12-11 19-6 8 6 8 18 0 24-9 6-23 3-26-8" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`,
  banana: `<path d="M26 22C14 56 38 84 80 78c6-1 6-8 0-9-28 1-44-19-42-45z" fill="#ffd84a" ${O}/><path d="M28 36c0 18 12 32 34 37" fill="none" stroke="#e8a92a" stroke-width="3" stroke-linecap="round"/><path d="M27 23l-3-10 11-1 3 11z" fill="#7a5222" ${O}/><path d="M78 70l6 2" ${O}/>`,
  mushroom: `<path d="M38 56l-3 26c0 7 30 7 30 0l-3-26z" fill="#fff3dc" ${O}/><path d="M12 54c0-34 76-34 76 0 0 5-76 5-76 0z" fill="#ff2d3d" ${O}/><circle cx="32" cy="38" r="6" fill="#fff"/><circle cx="54" cy="30" r="5" fill="#fff"/><circle cx="70" cy="44" r="5.5" fill="#fff"/><circle cx="45" cy="47" r="3.5" fill="#fff"/><ellipse cx="45" cy="68" rx="2" ry="3" fill="#121212"/><ellipse cx="55" cy="68" rx="2" ry="3" fill="#121212"/>`,
  smiley: `<circle cx="50" cy="50" r="38" fill="#ffd400" ${O}/>${face(50, 50, 1.25)}`,
  wink: `<circle cx="50" cy="50" r="38" fill="#3c6bff" ${O}/><path d="M32 44q6-6 12 0" fill="none" ${O}/><ellipse cx="62" cy="44" rx="4" ry="5.6" fill="#121212"/><path d="M34 60q16 16 32 0" fill="#fff" ${O}/>`,
  heart: `<path d="M50 86C20 66 9 47 17 30c8-15 26-14 33 1 7-15 25-16 33-1 8 17-3 36-33 56z" fill="#ff2d55" ${O}/><path d="M28 32c4-5 10-5 13 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  bolt: `<path d="M59 8L23 56h22l-8 36 40-52H55l10-32z" fill="#ffe14d" ${O}/>`,
  lips: `<path d="M10 50c12-22 28-22 40-12 12-10 28-10 40 12-12 26-68 26-80 0z" fill="#ff2d3d" ${O}/><path d="M22 50c14-5 42-5 56 0-10 12-46 12-56 0z" fill="#4a0b18"/><path d="M30 49h40v4c-13 2-27 2-40 0z" fill="#fff"/><path d="M42 55c4 14 18 14 20 0" fill="#ff8fb3" ${O}/>`,
  glasses: `<path d="M6 40h88v18c0 8-4 11-11 11H63c-5 0-7-4-9-8l-4-7-4 7c-2 4-4 8-9 8H17c-7 0-11-3-11-11z" fill="#fff" ${O}/><rect x="13" y="45" width="30" height="17" rx="4" fill="#ff2d3d"/><rect x="57" y="45" width="30" height="17" rx="4" fill="#2f6bff"/>`,
  pill: `<g transform="rotate(-38 50 50)"><path d="M50 35H33a15 15 0 0 0 0 30h17z" fill="#3c6bff"/><path d="M50 35h17a15 15 0 0 1 0 30H50z" fill="#ff2d3d"/><rect x="18" y="35" width="64" height="30" rx="15" fill="none" ${O}/><path d="M50 35v30" ${O}/><path d="M28 43h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`,
  eightball: `<circle cx="50" cy="50" r="38" fill="#161616" ${O}/><circle cx="57" cy="41" r="15" fill="#fff"/><circle cx="57" cy="36" r="4" fill="none" stroke="#161616" stroke-width="2.8"/><circle cx="57" cy="45" r="5" fill="none" stroke="#161616" stroke-width="2.8"/><path d="M26 34c3-6 8-10 14-12" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>`,
  daisy: `${[0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<ellipse cx="50" cy="24" rx="11" ry="18" transform="rotate(${r} 50 50)" fill="#fff" ${O}/>`).join("")}<circle cx="50" cy="50" r="17" fill="#ffd400" ${O}/>${face(50, 50, 0.62)}`,
  star: `<path d="M50 8l11 25 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z" fill="#ff7ad9" ${O}/>${face(50, 50, 0.7)}`,
  icepop: `<rect x="44" y="62" width="12" height="30" rx="5" fill="#f2c27b" ${O}/><path d="M28 24a14 14 0 0 1 14-14h16a14 14 0 0 1 14 14v42H28z" fill="#ff3b5c" ${O}/><path d="M37 24v32M50 20v34" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,
  cherry: `<path d="M50 14c-8 18-20 30-26 48M50 14c4 20 12 34 24 46" fill="none" stroke="#2c8a3a" stroke-width="3.5" stroke-linecap="round"/><path d="M50 14c10-6 22-4 28 4-10 6-20 4-28-4z" fill="#3fd06a" ${O}/><circle cx="26" cy="68" r="17" fill="#e8132f" ${O}/><circle cx="72" cy="66" r="17" fill="#e8132f" ${O}/><circle cx="20" cy="62" r="4" fill="#fff" opacity=".8"/><circle cx="66" cy="60" r="4" fill="#fff" opacity=".8"/>`,
  eyes: `<ellipse cx="32" cy="50" rx="19" ry="25" fill="#fff" ${O}/><ellipse cx="68" cy="50" rx="19" ry="25" fill="#fff" ${O}/><circle cx="39" cy="55" r="9" fill="#121212"/><circle cx="75" cy="55" r="9" fill="#121212"/><circle cx="42" cy="52" r="2.6" fill="#fff"/><circle cx="78" cy="52" r="2.6" fill="#fff"/>`,
  bomb: `<path d="M62 28c6-12 16-14 22-8" fill="none" stroke="#8a6a3a" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="58" r="30" fill="#232323" ${O}/><rect x="52" y="24" width="16" height="12" rx="3" transform="rotate(35 60 30)" fill="#5a5a5a" ${O}/><path d="M86 8l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffd400" ${O}/><path d="M30 46c3-6 8-9 13-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`,
  planet: `<circle cx="50" cy="50" r="26" fill="#a35bff" ${O}/><path d="M12 62c-6-8 18-22 40-28s46-6 48 4c1 6-9 13-24 19" fill="none" stroke="#121212" stroke-width="10" stroke-linecap="round"/><path d="M12 62c-6-8 18-22 40-28s46-6 48 4c1 6-9 13-24 19" fill="none" stroke="#ff9d2e" stroke-width="5" stroke-linecap="round"/><path d="M76 57c-14 6-40 12-56 9" fill="none" stroke="#121212" stroke-width="10" stroke-linecap="round"/><path d="M76 57c-14 6-40 12-56 9" fill="none" stroke="#ff9d2e" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="40" r="4" fill="#fff" opacity=".7"/>`,
  donut: `<circle cx="50" cy="50" r="38" fill="#d99a5b" ${O}/><path d="M16 46c4-20 20-30 34-30 20 0 34 14 34 32-4 6-8 2-12 6s-8 8-14 4-10-2-14 0-10 4-14 0-8-6-14-12z" fill="#ff6fb5" ${O}/><circle cx="50" cy="50" r="11" fill="#d99a5b" ${O}/><path d="M30 30l5 3M64 26l-2 6M72 44l6-2M38 62l-5 3M26 46l6-1M56 66l2 6" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M44 24l4 2M76 56l-4 3" stroke="#3fd0ff" stroke-width="3.5" stroke-linecap="round"/>`,
  rainbow: `<path d="M11.5 74a38.5 38.5 0 0 1 77 0" fill="none" stroke="#ff2d3d" stroke-width="7"/><path d="M18.5 74a31.5 31.5 0 0 1 63 0" fill="none" stroke="#ff9d2e" stroke-width="7"/><path d="M25.5 74a24.5 24.5 0 0 1 49 0" fill="none" stroke="#ffd400" stroke-width="7"/><path d="M32.5 74a17.5 17.5 0 0 1 35 0" fill="none" stroke="#2fd27a" stroke-width="7"/><path d="M8 74A42 42 0 0 1 92 74H64A14 14 0 0 0 36 74Z" fill="none" ${O}/><path d="M4 78c0-8 8-12 14-8 2-6 12-6 14 2 6 0 8 8 2 10H8c-3 0-4-2-4-4zM62 78c0-8 8-12 14-8 2-6 12-6 14 2 6 0 8 8 2 10H66c-3 0-4-2-4-4z" fill="#fff" ${O}/>`,
  sparkle: `<path d="M50 6c4 26 18 40 44 44-26 4-40 18-44 44-4-26-18-40-44-44 26-4 40-18 44-44z" fill="#3fd0ff" ${O}/><path d="M50 30c2 10 8 16 18 18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
  ghost: `<path d="M22 86V44c0-18 12-30 28-30s28 12 28 30v42l-9-7-9 7-10-7-10 7-9-7z" fill="#e9e2ff" ${O}/><ellipse cx="40" cy="46" rx="5" ry="7" fill="#121212"/><ellipse cx="60" cy="46" rx="5" ry="7" fill="#121212"/><ellipse cx="50" cy="62" rx="5" ry="6" fill="#121212"/>`,
};

const stickerNames = Object.keys(art);

/** One sticker, cut out with a white border and a shadow, as a data URL for an <img>. lift is how far it
 * stands off the page: 1 floats, 0.5 is stuck down. */
function sticker(name: string, lift = 1) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 124 124" width="248" height="248"><defs><filter id="cut" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="5.5" result="edge"/><feFlood flood-color="#ffffff"/><feComposite in2="edge" operator="in" result="border"/><feGaussianBlur in="edge" stdDeviation="${3.5 * lift}"/><feOffset dy="${4 * lift}" result="blur"/><feFlood flood-color="#000000" flood-opacity="${0.45 * lift}"/><feComposite in2="blur" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#cut)">${art[name]}</g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

type Props = {
  /** Sticker pictures to use (image URLs, transparent PNG or SVG). The built-in sheet if left out. */
  stickers?: string[];
  /** Sticker size, 1 being about a fifth of the section's shorter side. */
  size?: number;
  /** How fast they rise, in screen heights per ten seconds. */
  speed?: number;
  /** How many come up each second. */
  rate?: number;
  /** How fast each one turns as it rises, 0 (not at all) to 2. */
  spin?: number;
  /** How far they shift with the pointer, the bigger (nearer) ones most, 0 (not at all) to 2. */
  parallax?: number;
  /** Shown over the stickers. Links and buttons in it work as usual. */
  children?: ReactNode;
  className?: string;
};

type Floater = { img: number; x: number; y: number; a: number; turn: number; k: number; phase: number; pop: number; dx: number; dy: number };
type Bit = { x: number; y: number; vx: number; vy: number; a: number; va: number; c: string; born: number; w: number; h: number };

const CONTROL = "a, button, input, textarea, select, label, [data-balloons-ignore]";
const CONFETTI = ["#ff4d6d", "#ffd23f", "#3a86ff", "#06d6a0", "#ff8fab", "#8338ec", "#fb5607"];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Stickers floating up like let-go balloons: they come up from below the section at random, rise at one
 * steady speed, each turning slowly its own way, and float off the top. Click one and it pops into confetti.
 */
export function StickerBalloons({ stickers, size = 1, speed = 1.6, rate = 2, spin = 1, parallax = 1, children, className = "" }: Props) {
  const host = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ size, speed, rate, spin, parallax });
  useEffect(() => {
    settings.current = { size, speed, rate, spin, parallax };
  });

  const faces = useMemo(() => stickers ?? stickerNames.map((name) => sticker(name, 0.7)), [stickers]);

  useEffect(() => {
    const el = host.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let live = true;
    let pics: (ImageBitmap | HTMLImageElement)[] = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let floaters: Floater[] = [];
    const bits: Bit[] = [];
    const unit = () => (w < 640 ? clamp(w * 0.3, 90, 170) : clamp(Math.min(w, h) * 0.22, 110, 240)) * settings.current.size;

    const fit = () => {
      const b = el.getBoundingClientRect();
      w = b.width;
      h = b.height;
      dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    };

    let deck: number[] = [];
    const draw = () => {
      if (!deck.length) deck = faces.map((_, i) => i).sort(() => Math.random() - 0.5);
      return deck.pop()!;
    };

    const add = (y?: number) => {
      const S = unit();
      const f: Floater = {
        img: draw(),
        x: -S * 0.3 + Math.random() * (w + S * 0.6),
        y: y ?? h + S * 0.7,
        a: Math.random() * Math.PI * 2,
        turn: (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5),
        k: 0.8 + Math.random() * 0.35,
        phase: Math.random() * 100,
        pop: -1,
        dx: 0,
        dy: 0,
      };
      const at = floaters.findIndex((o) => o.k < f.k);
      floaters.splice(at < 0 ? floaters.length : at, 0, f);
    };

    const look = { x: 0, y: 0, sx: 0, sy: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const b = el.getBoundingClientRect();
      look.x = ((e.clientX - b.left) / b.width) * 2 - 1;
      look.y = ((e.clientY - b.top) / b.height) * 2 - 1;
    };
    const onLeave = () => {
      look.x = 0;
      look.y = 0;
    };

    let press: null | { x: number; y: number } = null;
    const at = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top] as const;
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest(CONTROL)) return;
      const [x, y] = at(e);
      press = { x, y };
    };
    const onUp = (e: PointerEvent) => {
      if (!press) return;
      const [x, y] = at(e);
      if (Math.hypot(x - press.x, y - press.y) < 8) {
        const S = unit();
        const now = performance.now();
        for (let i = 0; i < floaters.length; i++) {
          const f = floaters[i];
          if (f.pop >= 0 || Math.hypot(f.x + f.dx - x, f.y + f.dy - y) > S * f.k * 0.42) continue;
          f.pop = now;
          if (!reduced)
            for (let j = 0; j < 20; j++) {
              const a = Math.random() * Math.PI * 2;
              const v = 250 + Math.random() * 550;
              const s = S * f.k * (0.06 + Math.random() * 0.06);
              bits.push({ x: f.x + f.dx, y: f.y + f.dy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, a: Math.random() * 6, va: (Math.random() - 0.5) * 20, c: CONFETTI[j % CONFETTI.length], born: now, w: s, h: s * (0.5 + Math.random() * 0.6) });
            }
          break;
        }
      }
      press = null;
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    let visible = false;
    let seeded = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const ro = new ResizeObserver(fit);
    ro.observe(el);

    let frame = 0;
    let then = performance.now();
    let due = 0;
    const watched = el;
    let running = false;
    let onScreen = true;
    let quiet = performance.now() + 1500;
    const wake = () => {
      quiet = performance.now() + 1500;
      if (running || !onScreen) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        wake();
      },
      { rootMargin: "100px" },
    );
    watch.observe(watched);
    watched.addEventListener("pointermove", wake, { passive: true });
    watched.addEventListener("pointerdown", wake, { passive: true });
    watched.addEventListener("wheel", wake, { passive: true });
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    const tick = (now: number) => {
      if (!onScreen || (reduced && now > quiet)) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      if (!visible || !pics.length) return;
      const S = unit();
      const { speed, rate, spin, parallax } = settings.current;
      const ease = 1 - Math.exp(-dt * 3.5);
      look.sx += (look.x - look.sx) * ease;
      look.sy += (look.y - look.sy) * ease;
      const rise = (h * speed) / 10;
      if (!seeded) {
        seeded = true;
        const fill = Math.round((rate * (h + S * 1.4)) / Math.max(1, rise));
        for (let i = 0; i < fill; i++) add(Math.random() * (h + S));
      }
      if (!reduced) {
        due += dt * rate;
        while (due >= 1) {
          add();
          due -= 1;
        }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let i = floaters.length - 1; i >= 0; i--) {
        const f = floaters[i];
        if (!reduced) {
          f.y -= rise * dt;
          f.x += Math.sin(now / 1400 + f.phase) * 12 * dt;
          f.a += f.turn * spin * (rise / S) * 1.6 * dt;
        }
        let scale = 1;
        let alpha = 1;
        if (f.pop >= 0) {
          const u = (now - f.pop) / 110;
          scale = 1 + u * 0.35;
          alpha = 1 - u;
        }
        if (alpha <= 0 || f.y < -S) {
          floaters.splice(i, 1);
          continue;
        }
        const size = S * f.k * scale;
        ctx.globalAlpha = alpha;
        const c = Math.cos(f.a) * dpr;
        const s = Math.sin(f.a) * dpr;
        const depth = (f.k - 0.8) / 0.35;
        const shift = reduced ? 0 : (depth * 1.3 - 0.3) * parallax;
        f.dx = look.sx * shift * 70;
        f.dy = look.sy * shift * 45;
        ctx.setTransform(c, s, -s, c, (f.x + f.dx) * dpr, (f.y + f.dy) * dpr);
        ctx.drawImage(pics[f.img], -size / 2, -size / 2, size, size);
      }
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        const u = (now - b.born) / 1000;
        if (u > 1) {
          bits.splice(i, 1);
          continue;
        }
        b.vy += 1400 * dt;
        b.vx *= Math.exp(-dt * 2);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.va * dt;
        ctx.globalAlpha = 1 - Math.max(0, u - 0.55) / 0.45;
        ctx.setTransform(Math.cos(b.a) * dpr, Math.sin(b.a) * dpr, -Math.sin(b.a) * dpr, Math.cos(b.a) * dpr, b.x * dpr, b.y * dpr);
        ctx.fillStyle = b.c;
        ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      }
      ctx.globalAlpha = 1;
    };

    Promise.all(
      faces.map(
        (src) =>
          new Promise<ImageBitmap | HTMLImageElement>((done) => {
            const img = new Image();
            img.onload = () => createImageBitmap(img).then(done, () => done(img));
            img.onerror = () => done(img);
            img.src = src;
          }),
      ),
    ).then((loaded) => {
      if (!live) return;
      pics = loaded;
      fit();
      wake();
    });

    return () => {
      live = false;
      floaters = [];
      cancelAnimationFrame(frame);
      watch.disconnect();
      watched.removeEventListener("pointermove", wake);
      watched.removeEventListener("pointerdown", wake);
      watched.removeEventListener("wheel", wake);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [faces]);

  return (
    <section ref={host} className={`relative touch-pan-y overflow-hidden ${className}`}>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
      <div className="pointer-events-none relative z-10 size-full [&_a,&_button,&_input,&_label,&_select,&_textarea,&_[data-balloons-ignore]]:pointer-events-auto">
        {children}
      </div>
    </section>
  );
}

export default StickerBalloons;
