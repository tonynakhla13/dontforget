"use client";

import Link from "next/link";
import { useId, useState, useEffect, useRef } from "react";
import { HeaderLocaleControl } from "@/components/site/SiteControls";
import ContactFormPopup, { openContactFormPopup } from "@/components/site/ContactFormPopup";

/* ── design tokens ──────────────────────────────────────────────────── */
export const TK = {
  ink:        "var(--nox-ink, #000000)",
  green:      "var(--nox-green, #46ae22)",
  greenHot:   "#46d12a",
  paper:      "var(--nox-paper, #ffffff)",
  chrome:     "var(--nox-chrome, rgb(38,37,37))",
  line:       "rgba(70,174,34,0.35)",
  lineFaint:  "rgba(70,174,34,0.18)",
  muted:      "rgba(70,174,34,0.6)",
  /* surface tokens — light/dark adaptive */
  panel:      "var(--nox-panel, #0a0e0c)",
  card:       "var(--nox-card, #070b09)",
  border:     "var(--nox-border, rgba(255,255,255,0.09))",
  borderFaint:"var(--nox-border-faint, rgba(255,255,255,0.06))",
  textMuted:  "var(--nox-text-muted, rgba(255,255,255,0.52))",
  textFaint:  "var(--nox-text-faint, rgba(255,255,255,0.28))",
  iconFaint:  "var(--nox-icon-faint, rgba(255,255,255,0.13))",
} as const;

export const SANS    = "'Syne', 'Inter', sans-serif";
export const DISPLAY = "'Syne', 'Inter', sans-serif";
/* Space Mono (next/font, loaded in the locale layout) for labels and meta */
export const MONO    = "var(--font-mono-next, 'Space Mono'), ui-monospace, monospace";
let _noxLogoCount = 0;

/* ── arrow ↗ ────────────────────────────────────────────────────────── */
export function ArrowUpRight({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

/* ── decorative shapes lean toward the pointer, each by its data-depth ── */
export function useShapeParallax(layerRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const layer   = layerRef.current;
    const section = layer?.parentElement;
    if (!layer || !section) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const shapes = Array.from(layer.querySelectorAll<HTMLElement>("[data-depth]"));
    let targetX = 0, targetY = 0, x = 0, y = 0, frame = 0;

    function loop() {
      x += (targetX - x) * 0.07;
      y += (targetY - y) * 0.07;
      shapes.forEach((shape) => {
        const depth = Number(shape.dataset.depth);
        shape.style.translate = `${(x * depth * 70).toFixed(1)}px ${(y * depth * 70).toFixed(1)}px`;
      });
      frame = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002 ? requestAnimationFrame(loop) : 0;
    }
    function onMove(e: PointerEvent) {
      const r = section!.getBoundingClientRect();
      targetX = (e.clientX - r.left) / r.width - 0.5;
      targetY = (e.clientY - r.top) / r.height - 0.5;
      if (!frame) frame = requestAnimationFrame(loop);
    }

    section.addEventListener("pointermove", onMove);
    return () => {
      section.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [layerRef]);
}

/* ── NOX animated logo — mouse-tracking eye ─────────────────────────── */
export function NoxLogo({ height = 36 }: { height?: number }) {
  const clipId   = useId();
  const svgRef   = useRef<SVGSVGElement>(null);
  const pupilRef = useRef<SVGGElement>(null);
  const scaleRef = useRef<SVGGElement>(null);
  const blinking = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const OX = 610, OY = 181, MAX_R = 36;
    let blinkSequence: ReturnType<typeof setInterval> | undefined;

    let rafId    = 0;
    let targetX  = 0, targetY  = 0;
    let currentX = 0, currentY = 0;
    let scaleY   = 1;

    // ── mouse tracking ───────────────────────────────────────────────
    function onMouseMove(e: MouseEvent) {
      if (blinking.current) return;
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const sx = 1224.36 / rect.width;
      const sy = 362 / rect.height;
      const mx = (e.clientX - rect.left) * sx;
      const my = (e.clientY - rect.top)  * sy;
      const dx = mx - OX, dy = my - OY;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const r = Math.min(dist, MAX_R);
      targetX = (dx / dist) * r;
      targetY = (dy / dist) * r;
    }

    // ── auto blink every 3–4 s ──────────────────────────────────────
    function doBlink() {
      if (blinking.current) return;
      blinking.current = true;
      let phaseT = 0;
      let phase  = 0; // 0 = closing, 1 = opening

      const seq = setInterval(() => {
        phaseT++;
        if (phase === 0) {
          scaleY = Math.max(0, 1 - phaseT / 8);
          if (scaleY <= 0) { phase = 1; phaseT = 0; }
        } else {
          scaleY = Math.min(1, phaseT / 8);
          if (scaleY >= 1) {
            clearInterval(seq);
            blinking.current = false;
          }
        }
      }, 16);
      blinkSequence = seq;
    }

    // Random interval between 3000–4000 ms
    let blinkTimer: ReturnType<typeof setTimeout>;
    function scheduleBlink() {
      const delay = 3000 + Math.random() * 1000;
      blinkTimer = setTimeout(() => { doBlink(); scheduleBlink(); }, delay);
    }
    scheduleBlink();

    // ── RAF loop ────────────────────────────────────────────────────
    function animate() {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      if (!blinking.current) scaleY += (1 - scaleY) * 0.18;

      pupilRef.current?.setAttribute(
        "transform",
        `translate(${currentX.toFixed(2)} ${currentY.toFixed(2)})`
      );
      scaleRef.current?.setAttribute(
        "transform",
        `translate(0 ${(OY * (1 - scaleY)).toFixed(2)}) scale(1 ${scaleY.toFixed(4)})`
      );
      rafId = requestAnimationFrame(animate);
    }

    window.addEventListener("mousemove", onMouseMove);
    rafId = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(rafId);
      clearTimeout(blinkTimer);
      clearInterval(blinkSequence);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1224.36 362"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ height, width: "auto", display: "block" }}
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M610.48,1.55c148.49-12.15,244.49,141.46,171.28,270.23-79.21,139.33-286.71,111.03-325.72-43.43C429.83,124.54,501.53,10.47,610.48,1.55Z"/>
        </clipPath>
      </defs>

      {/* Each letter is a .nox-l group so the hero can stage their entrance */}
      <g className="nox-l">
        {/* N */}
        <path fill="var(--nox-paper,#fff)" d="M326.83,361.07v-174.4C311.9,10.26,63.25,14.4,51.98,189.67v171.4H0v-182.39C12.84,12.64,218.29-64.44,331.34,65.21c59.25,67.94,46.42,147.87,45.41,231.35-.25,20.82.7,41.69.64,62.47,0,1.17-.07,1.29-1.09,2.04h-49.47Z"/>
      </g>

      <g className="nox-l">
        {/* O — white ring */}
        <path fill="var(--nox-paper,#fff)" d="M610.48,1.55c148.49-12.15,244.49,141.46,171.28,270.23-79.21,139.33-286.71,111.03-325.72-43.43C429.83,124.54,501.53,10.47,610.48,1.55Z"/>

        {/* O — pupil: outer group translates with mouse, inner group handles blink scaleY */}
        <g clipPath={`url(#${clipId})`}>
          <g ref={pupilRef}><g ref={scaleRef}>
            <path fill="var(--nox-ink,#000)" d="M746.24,265.73c77.26-70.56,54.62-197.48-39.64-239.96-118.98-53.62-229.75,70.86-181.05,186.05,36.05,85.28,149.89,118.57,220.69,53.91Z"/>
          </g></g>
        </g>
      </g>

      <g className="nox-l">
        {/* K */}
        <path fill="var(--nox-paper,#fff)" d="M912.02,1.25c55.05,59.15,109.74,118.76,163.28,179.22-18.41,23.68-40.14,44.54-60.35,66.64-34.38,37.59-68.37,75.54-102.88,113.01-.85.85-1.9.85-3,1-16.05,2.14-38.93-.72-56.06-.09-1.38.05-8.67,2.44-7.45-.44l162.74-179.91L845.56,1.25h66.47Z"/>

        {/* X — green triangle */}
        <polygon fill="var(--nox-logo-accent, #46D12A)" points="1224.36 1.25 1100.96 136.19 1067.9 101.22 1067.56 98.88 1156.9 1.25 1224.36 1.25"/>

        {/* X — white bottom */}
        <path fill="var(--nox-paper,#fff)" d="M1157.9,361.07l-90.38-96.59,32.43-38.36c1.62,0,2.93,1.9,4,3,17.15,17.75,33.13,36.91,49.95,55,21.93,23.6,47.34,47.61,67.45,72.47.66.82,5.13,6.31,1.67,5.34-.53-.15-.88-.87-1.15-.87h-63.97Z"/>
      </g>
    </svg>
  );
}

/* ── NoxLogoLoader — eye orbits + blinks autonomously ──────────────── */
export function NoxLogoLoader({ height = 160 }: { height?: number }) {
  const clipId   = useRef(`nox-clip-loader-${++_noxLogoCount}`).current;
  const svgRef   = useRef<SVGSVGElement>(null);
  const pupilRef = useRef<SVGGElement>(null);
  const scaleRef = useRef<SVGGElement>(null);
  const blinking = useRef(false);

  useEffect(() => {
    const OX = 610, OY = 181, ORBIT_R = 28;
    let rafId  = 0;
    let angle  = 0;
    let currentX = 0, currentY = 0;
    let scaleY = 1;

    function doBlink() {
      if (blinking.current) return;
      blinking.current = true;
      let phaseT = 0, phase = 0;
      const seq = setInterval(() => {
        phaseT++;
        if (phase === 0) {
          scaleY = Math.max(0, 1 - phaseT / 6);
          if (scaleY <= 0) { phase = 1; phaseT = 0; }
        } else {
          scaleY = Math.min(1, phaseT / 6);
          if (scaleY >= 1) { clearInterval(seq); blinking.current = false; }
        }
      }, 16);
    }

    let blinkTimer: ReturnType<typeof setTimeout>;
    function scheduleBlink() {
      blinkTimer = setTimeout(() => { doBlink(); scheduleBlink(); }, 1800 + Math.random() * 800);
    }
    scheduleBlink();

    function animate() {
      // Orbit: smooth circular motion
      angle += 0.022;
      const targetX = Math.cos(angle) * ORBIT_R;
      const targetY = Math.sin(angle) * ORBIT_R;
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;
      if (!blinking.current) scaleY += (1 - scaleY) * 0.18;

      pupilRef.current?.setAttribute("transform", `translate(${currentX.toFixed(2)} ${currentY.toFixed(2)})`);
      scaleRef.current?.setAttribute("transform", `translate(0 ${(OY * (1 - scaleY)).toFixed(2)}) scale(1 ${scaleY.toFixed(4)})`);
      rafId = requestAnimationFrame(animate);
    }

    rafId = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(rafId); clearTimeout(blinkTimer); };
  }, []);

  return (
    <svg ref={svgRef} viewBox="0 0 1224.36 362" fill="none" xmlns="http://www.w3.org/2000/svg"
      style={{ height, width: "auto", display: "block" }}>
      <defs>
        <clipPath id={clipId}>
          <path d="M610.48,1.55c148.49-12.15,244.49,141.46,171.28,270.23-79.21,139.33-286.71,111.03-325.72-43.43C429.83,124.54,501.53,10.47,610.48,1.55Z"/>
        </clipPath>
      </defs>
      <path fill="#fff" d="M326.83,361.07v-174.4C311.9,10.26,63.25,14.4,51.98,189.67v171.4H0v-182.39C12.84,12.64,218.29-64.44,331.34,65.21c59.25,67.94,46.42,147.87,45.41,231.35-.25,20.82.7,41.69.64,62.47,0,1.17-.07,1.29-1.09,2.04h-49.47Z"/>
      <path fill="#fff" d="M610.48,1.55c148.49-12.15,244.49,141.46,171.28,270.23-79.21,139.33-286.71,111.03-325.72-43.43C429.83,124.54,501.53,10.47,610.48,1.55Z"/>
      <g ref={pupilRef} clipPath={`url(#${clipId})`}>
        <g ref={scaleRef}>
          <path fill="#000" d="M746.24,265.73c77.26-70.56,54.62-197.48-39.64-239.96-118.98-53.62-229.75,70.86-181.05,186.05,36.05,85.28,149.89,118.57,220.69,53.91Z"/>
        </g>
      </g>
      <path fill="#fff" d="M912.02,1.25c55.05,59.15,109.74,118.76,163.28,179.22-18.41,23.68-40.14,44.54-60.35,66.64-34.38,37.59-68.37,75.54-102.88,113.01-.85.85-1.9.85-3,1-16.05,2.14-38.93-.72-56.06-.09-1.38.05-8.67,2.44-7.45-.44l162.74-179.91L845.56,1.25h66.47Z"/>
      <polygon fill="#46D12A" points="1224.36 1.25 1100.96 136.19 1067.9 101.22 1067.56 98.88 1156.9 1.25 1224.36 1.25"/>
      <path fill="#fff" d="M1157.9,361.07l-90.38-96.59,32.43-38.36c1.62,0,2.93,1.9,4,3,17.15,17.75,33.13,36.91,49.95,55,21.93,23.6,47.34,47.61,67.45,72.47.66.82,5.13,6.31,1.67,5.34-.53-.15-.88-.87-1.15-.87h-63.97Z"/>
    </svg>
  );
}

/* ── arrow svg ─────────────────────────────────────────────────────── */
export function Arrow({ color = "#000", size = 11 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size * 0.727} viewBox="0 0 10.882 7.920" fill={color}>
      <path d="M10.407 3.96C10.407 4.215 10.2 4.422 9.946 4.422H.475C.221 4.422.013 4.215.013 3.96S.221 3.499.475 3.499H9.946c.254 0 .461.207.461.461ZM10.407 3.96c-.175.18-3.11 3.155-3.296 3.342-.139.14-.165.356-.033.502.166.183.44.186.609.007L10.703 4.79C11.06 4.43 11.06 3.49 10.703 3.13L7.687.11C7.518-.07 7.244-.067 7.078.116 6.946.262 6.972.477 7.111.618 7.297.805 10.232 3.779 10.407 3.96Z" />
    </svg>
  );
}

/* ── nav links ──────────────────────────────────────────────────────── */
const NAV = [
  { label: "home",     href: "/en/focused" },
  { label: "about",    href: "/en/focused/about" },
  { label: "services", href: "/en/focused/services" },
  { label: "our work", href: "/en/focused/work" },
  { label: "blog",     href: "/en/focused/blog" },
];

/* ── Theme toggle ────────────────────────────────────────────────────── */
function ThemeToggle() {
  const [light, setLight] = useState(false);

  useEffect(() => {
    const isLight = document.documentElement.dataset.noxTheme === "light";
    setLight(isLight);
  }, []);

  function toggle() {
    const next = !light;
    setLight(next);
    if (next) document.documentElement.setAttribute("data-nox-theme", "light");
    else document.documentElement.removeAttribute("data-nox-theme");
    try { localStorage.setItem("nox-theme", next ? "light" : "dark"); } catch {}
  }

  return (
    <button type="button" onClick={toggle} aria-label="Toggle theme"
      style={{
        width:      36, height: 36,
        background: "transparent",
        border:     `1px solid ${TK.line}`,
        color:      TK.green,
        cursor:     "pointer",
        display:    "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
        transition: "border-color 180ms ease",
      }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = TK.green)}
      onMouseLeave={e => (e.currentTarget.style.borderColor = TK.line)}
    >
      {light ? (
        /* Moon */
        <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      ) : (
        /* Sun */
        <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5"/>
          <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
      )}
    </button>
  );
}

/* ── Navbar ─────────────────────────────────────────────────────────── */
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const MENU = [...NAV, { label: "contact", href: "/en/focused/contact" }];

const NAVBAR_CSS = `
  .nox-navbar {
    position: sticky;
    top: 0;
    z-index: 100;
    height: clamp(72px, 7vw, 88px);
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 1rem;
    padding: 0 clamp(1.25rem, 4vw, 3.5rem);
    border-bottom: 1px solid transparent;
    transition: height 420ms ${EASE}, background-color 420ms ease, border-color 420ms ease;
  }
  .nox-navbar[data-overlay="true"] { position: fixed; left: 0; right: 0; }
  .nox-navbar[data-scrolled="true"],
  .nox-navbar[data-menu="open"] {
    height: 64px;
    background-color: color-mix(in srgb, var(--nox-ink, #000) 72%, transparent);
    -webkit-backdrop-filter: blur(18px) saturate(160%);
    backdrop-filter: blur(18px) saturate(160%);
    border-bottom-color: rgba(70,174,34,0.16);
  }
  .nox-brand {
    justify-self: start;
    display: inline-flex;
    align-items: center;
    text-decoration: none;
    transition: opacity 240ms ease;
  }
  .nox-brand:hover { opacity: 0.82; }

  /* center nav — a pill that slides between links */
  .nox-nav {
    position: relative;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 4px;
    border-radius: 999px;
    border: 1px solid rgba(70,174,34,0.2);
    background: color-mix(in srgb, var(--nox-ink, #000) 55%, transparent);
  }
  .nox-nav-pill {
    position: absolute;
    left: 0;
    top: 4px;
    bottom: 4px;
    width: 0;
    border-radius: 999px;
    background: rgba(70,209,42,0.12);
    box-shadow: inset 0 0 0 1px rgba(70,209,42,0.4), 0 0 26px rgba(70,209,42,0.16);
    opacity: 0;
    pointer-events: none;
    transition: transform 520ms ${EASE}, width 520ms ${EASE}, opacity 260ms ease;
  }
  .nox-nav-link {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    height: 36px;
    padding: 0 1.05rem;
    border-radius: 999px;
    font-family: ${SANS};
    font-size: 0.74rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    white-space: nowrap;
    text-decoration: none;
    color: color-mix(in srgb, var(--nox-paper, #fff) 60%, transparent);
    transition: color 240ms ease;
  }
  .nox-nav-link:hover,
  .nox-nav-link:focus-visible,
  .nox-nav-link[aria-current="page"] { color: ${TK.greenHot}; }
  .nox-nav-link:focus-visible { outline: none; }

  /* right side */
  .nox-actions {
    justify-self: end;
    display: flex;
    align-items: center;
    gap: 0.85rem;
  }
  .nox-locale .locale-control {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 3px;
    border-radius: 999px;
    border: 1px solid rgba(70,174,34,0.2);
    direction: ltr;
  }
  .nox-locale .locale-control span { display: none; }
  .nox-locale .locale-control button {
    height: 30px;
    min-width: 36px;
    padding: 0 0.6rem;
    border: 0;
    border-radius: 999px;
    background: transparent;
    cursor: pointer;
    font-family: ${MONO};
    font-size: 0.66rem;
    letter-spacing: 0.12em;
    color: color-mix(in srgb, var(--nox-paper, #fff) 45%, transparent);
    transition: color 200ms ease, background-color 200ms ease;
  }
  .nox-locale .locale-control button:hover { color: ${TK.greenHot}; }
  .nox-locale .locale-control button[aria-current="true"] {
    background: rgba(70,209,42,0.14);
    color: ${TK.greenHot};
  }
  .nox-cta {
    display: inline-flex;
    align-items: center;
    gap: 0.7rem;
    height: 42px;
    padding: 0 5px 0 1.15rem;
    border: 0;
    border-radius: 999px;
    cursor: pointer;
    background: ${TK.greenHot};
    color: #041400;
    font-family: ${SANS};
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    white-space: nowrap;
    box-shadow: 0 8px 30px -12px rgba(70,209,42,0.7);
    transition: box-shadow 400ms ease, transform 400ms ${EASE};
  }
  .nox-cta:hover {
    transform: translateY(-1px);
    box-shadow: 0 14px 44px -10px rgba(70,209,42,0.95);
  }
  .nox-cta-icon {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: #041400;
    color: ${TK.greenHot};
    transition: transform 520ms ${EASE};
  }
  .nox-cta:hover .nox-cta-icon { transform: rotate(45deg); }

  .nox-burger {
    display: none;
    position: relative;
    width: 44px;
    height: 44px;
    padding: 0;
    border-radius: 50%;
    border: 1px solid rgba(70,174,34,0.32);
    background: transparent;
    cursor: pointer;
  }
  .nox-burger span {
    position: absolute;
    left: 13px;
    right: 13px;
    height: 1.5px;
    border-radius: 2px;
    background: ${TK.greenHot};
    transition: top 420ms ${EASE}, transform 420ms ${EASE};
  }
  .nox-burger span:first-child { top: 17px; }
  .nox-burger span:last-child { top: 25px; }
  .nox-navbar[data-menu="open"] .nox-burger span:first-child { top: 21px; transform: rotate(45deg); }
  .nox-navbar[data-menu="open"] .nox-burger span:last-child { top: 21px; transform: rotate(-45deg); }

  /* reading progress along the bottom edge */
  .nox-progress {
    position: absolute;
    left: 0;
    right: 0;
    bottom: -1px;
    height: 2px;
    transform: scaleX(0);
    transform-origin: left center;
    background: linear-gradient(90deg, rgba(70,209,42,0), ${TK.greenHot});
    opacity: 0;
    pointer-events: none;
    transition: opacity 400ms ease;
  }
  .nox-navbar[data-scrolled="true"] .nox-progress { opacity: 1; }
  [dir="rtl"] .nox-progress {
    transform-origin: right center;
    background: linear-gradient(270deg, rgba(70,209,42,0), ${TK.greenHot});
  }

  /* mobile menu */
  .nox-menu {
    position: fixed;
    inset: 0;
    z-index: 99;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 1.8rem;
    padding: 96px clamp(1.25rem, 5vw, 3rem) clamp(2rem, 6vh, 3rem);
    overflow-y: auto;
    background-color: var(--nox-ink, #000);
    background-image:
      radial-gradient(ellipse 80% 55% at 85% 0%, rgba(70,209,42,0.14), transparent 70%),
      linear-gradient(rgba(70,174,34,0.07) 1px, transparent 1px),
      linear-gradient(90deg, rgba(70,174,34,0.07) 1px, transparent 1px);
    background-size: auto, 48px 48px, 48px 48px;
    clip-path: inset(0 0 100% 0);
    transition: clip-path 700ms cubic-bezier(0.76, 0, 0.24, 1);
  }
  .nox-menu[data-open="true"] { clip-path: inset(0 0 0 0); }
  .nox-menu-label {
    margin: 0;
    font-family: ${MONO};
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: ${TK.green};
  }
  .nox-menu-links { display: flex; flex-direction: column; }
  .nox-menu-link {
    display: flex;
    align-items: baseline;
    gap: 1rem;
    padding: 0.6rem 0;
    border-bottom: 1px solid rgba(70,174,34,0.14);
    font-family: ${SANS};
    font-size: clamp(2.1rem, 9vw, 3.4rem);
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: -0.02em;
    text-transform: capitalize;
    text-decoration: none;
    color: var(--nox-paper, #fff);
    opacity: 0;
    transform: translateY(28px);
    transition: opacity 600ms ease, transform 800ms ${EASE}, color 240ms ease;
  }
  .nox-menu[data-open="true"] .nox-menu-link { opacity: 1; transform: none; }
  .nox-menu-link:hover,
  .nox-menu-link[aria-current="page"] { color: ${TK.greenHot}; }
  .nox-menu-n {
    font-family: ${MONO};
    font-size: 0.7rem;
    font-weight: 400;
    letter-spacing: 0.14em;
    color: ${TK.green};
  }
  .nox-menu-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
  }

  @media (max-width: 960px) {
    .nox-navbar { grid-template-columns: 1fr auto; }
    .nox-nav,
    .nox-actions > .nox-locale { display: none; }
    .nox-burger { display: inline-block; }
  }
  @media (max-width: 520px) {
    .nox-actions > .nox-cta { display: none; }
  }
  @media (min-width: 961px) {
    .nox-menu { display: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    .nox-navbar, .nox-nav-pill, .nox-menu, .nox-menu-link { transition: none; }
  }
`;

function placeNavHighlight(pill: HTMLElement | null, link: HTMLElement | null | undefined) {
  if (!pill) return;
  if (!link) {
    pill.style.opacity = "0";
    return;
  }
  pill.style.opacity = "1";
  pill.style.width = `${link.offsetWidth}px`;
  pill.style.transform = `translateX(${link.offsetLeft}px)`;
}

function currentNavLink(nav: HTMLElement | null) {
  return nav?.querySelector<HTMLElement>("[aria-current='page']");
}

/* overlay: the navbar floats over the page's hero instead of taking space above it */
export function NoxNavbar({ active, overlay = false }: { active?: string; overlay?: boolean }) {
  const headerRef   = useRef<HTMLElement>(null);
  const navRef      = useRef<HTMLElement>(null);
  const pillRef     = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const current = active === "work" ? "our work" : active;

  /* Glass state + reading progress — direct DOM writes, zero re-renders.
     An overlay navbar turns to glass on the first scroll; an in-flow one shifts
     the page as it shrinks, so it holds off until 40px down. */
  useEffect(() => {
    const threshold = overlay ? 0 : 40;
    let frame = 0;
    function update() {
      frame = 0;
      const header = headerRef.current;
      if (!header) return;
      const y   = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      header.dataset.scrolled = y > threshold ? "true" : "false";
      progressRef.current?.style.setProperty("transform", `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [overlay]);

  /* The pill rests on the current page and slides to whatever is hovered */
  useEffect(() => {
    const pill = pillRef.current;
    if (pill) {
      pill.style.transition = "none";
      placeNavHighlight(pill, currentNavLink(navRef.current));
      void pill.offsetWidth;
      pill.style.transition = "";
    }
    const onResize = () => placeNavHighlight(pillRef.current, currentNavLink(navRef.current));
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize).catch(() => {});
    return () => window.removeEventListener("resize", onResize);
  }, [current]);

  /* Mobile menu: hold the page still while it is open */
  useEffect(() => {
    if (!menuOpen) return;
    const lenis = window.__lenis;
    const previousOverflow = document.body.style.overflow;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    function onResize() {
      if (window.innerWidth > 960) setMenuOpen(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      lenis?.start();
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  const restHighlight = () => placeNavHighlight(pillRef.current, currentNavLink(navRef.current));

  return (
    <>
      <style>{NAVBAR_CSS}</style>

      <header ref={headerRef} className="nox-navbar" data-overlay={overlay ? "true" : undefined} data-scrolled="false" data-menu={menuOpen ? "open" : "closed"}>
        {/* Logo */}
        <Link href="/en/focused" className="nox-brand" aria-label="NOX Studio home">
          <NoxLogo height={30} />
        </Link>

        {/* Center nav */}
        <nav
          ref={navRef}
          className="nox-nav"
          aria-label="Main"
          onMouseLeave={restHighlight}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) restHighlight();
          }}
        >
          <span ref={pillRef} className="nox-nav-pill" aria-hidden="true" />
          {NAV.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="nox-nav-link"
              aria-current={current === label ? "page" : undefined}
              onMouseEnter={(e) => placeNavHighlight(pillRef.current, e.currentTarget)}
              onFocus={(e) => placeNavHighlight(pillRef.current, e.currentTarget)}
            >{label}</Link>
          ))}
        </nav>

        {/* Right: lang + CTA (+ menu toggle on small screens) */}
        <div className="nox-actions">
          <HeaderLocaleControl theme="focused" className="nox-locale" />

          <button type="button" onClick={() => openContactFormPopup()} className="nox-cta">
            Let&apos;s talk
            <span className="nox-cta-icon"><ArrowUpRight size={13} /></span>
          </button>

          <button
            type="button"
            className="nox-burger"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="nox-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span /><span />
          </button>
        </div>

        <span ref={progressRef} className="nox-progress" aria-hidden="true" />
      </header>

      <div id="nox-mobile-menu" className="nox-menu" data-open={menuOpen ? "true" : "false"} inert={!menuOpen}>
        <p className="nox-menu-label">/ menu</p>
        <nav className="nox-menu-links" aria-label="Mobile">
          {MENU.map(({ label, href }, i) => (
            <Link
              key={label}
              href={href}
              className="nox-menu-link"
              aria-current={current === label ? "page" : undefined}
              style={{ transitionDelay: menuOpen ? `${140 + i * 60}ms` : "0ms" }}
              onClick={() => setMenuOpen(false)}
            >
              <span className="nox-menu-n">{String(i + 1).padStart(2, "0")}</span>
              {label}
            </Link>
          ))}
        </nav>
        <div className="nox-menu-foot">
          <HeaderLocaleControl theme="focused" className="nox-locale" />
          <button
            type="button"
            className="nox-cta"
            onClick={() => {
              setMenuOpen(false);
              openContactFormPopup();
            }}
          >
            Let&apos;s talk
            <span className="nox-cta-icon"><ArrowUpRight size={13} /></span>
          </button>
        </div>
      </div>

      <ContactFormPopup theme="focused" />
    </>
  );
}

/* ── Page intro (inner pages) ────────────────────────────────────────── */
export function NoxPageIntro({
  eyebrow,
  title,
  italic,
  lede,
}: {
  eyebrow: string;
  title: string;
  italic?: string;
  lede?: string;
}) {
  return (
    <section style={{
      padding:    "clamp(5rem, 9vw, 10rem) clamp(1.5rem, 4vw, 3.5rem) clamp(3rem, 5vw, 5rem)",
      textAlign:  "center",
      background: TK.ink,
    }}>
      <p style={{
        fontFamily:    SANS,
        fontSize:      "clamp(0.7rem, 0.9vw, 0.9rem)",
        letterSpacing: "0.22em",
        color:         TK.green,
        textTransform: "uppercase",
        marginBottom:  "clamp(1rem, 2vw, 1.5rem)",
      }}>{eyebrow}</p>
      <h1 style={{
        fontFamily:    SANS,
        fontWeight:    700,
        fontSize:      "clamp(3.5rem, 9vw, 9rem)",
        lineHeight:    0.95,
        color:         TK.paper,
        textTransform: "uppercase",
        letterSpacing: "-0.02em",
        margin:        0,
        marginBottom:  lede ? "clamp(1.5rem, 3vw, 2.5rem)" : 0,
      }}>
        {title}{italic && (
          <><br /><em style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 600, color: TK.green }}>{italic}</em></>
        )}
      </h1>
      {lede && (
        <p style={{
          fontFamily:  SANS,
          fontSize:    "clamp(0.9rem, 1.3vw, 1.3rem)",
          lineHeight:  1.5,
          color:       TK.green,
          maxWidth:    640,
          margin:      "0 auto",
        }}>{lede}</p>
      )}
    </section>
  );
}

/* ── Section heading ─────────────────────────────────────────────────── */
export function NoxSectionHead({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={{
      fontFamily:    SANS,
      fontWeight:    700,
      fontSize:      "clamp(2rem, 5vw, 5rem)",
      lineHeight:    1,
      color:         TK.paper,
      textTransform: "uppercase",
      textAlign:     "center",
      margin:        "0 0 clamp(2.5rem, 5vw, 5rem)",
      letterSpacing: "-0.01em",
    }}>{children}</h2>
  );
}

/* ── CTA bar ─────────────────────────────────────────────────────────── */
export function NoxCTABar({ label = "Start a project", href = "/en/focused/contact" }: { label?: string; href?: string }) {
  return (
    <section style={{
      background:      TK.ink,
      backgroundImage: `linear-gradient(rgba(70,209,42,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(70,209,42,0.055) 1px, transparent 1px)`,
      backgroundSize:  "22px 22px",
      borderTop:       `1px solid ${TK.line}`,
      borderBottom:    `1px solid ${TK.line}`,
      padding:         `clamp(1.6rem, 3vw, 2.8rem) clamp(1.5rem, 4vw, 3.5rem)`,
      display:         "flex",
      alignItems:      "center",
      justifyContent:  "space-between",
      gap:             "clamp(1.5rem, 4vw, 4rem)",
    }}>
      {/* Left: eyebrow + headline on one line */}
      <div style={{ display: "flex", alignItems: "center", gap: "clamp(1rem, 2.5vw, 2.5rem)", flexShrink: 1, minWidth: 0 }}>
        <span style={{
          fontFamily:    SANS,
          fontSize:      "clamp(0.6rem, 0.75vw, 0.75rem)",
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          color:         TK.green,
          opacity:       0.45,
          whiteSpace:    "nowrap",
          flexShrink:    0,
        }}>/ next step</span>
        <span style={{ width: 1, height: "1.6em", background: TK.line, flexShrink: 0 }} />
        <p style={{
          fontFamily:    SANS,
          fontWeight:    700,
          fontSize:      "clamp(1rem, 2vw, 2rem)",
          color:         TK.paper,
          margin:        0,
          lineHeight:    1.1,
          letterSpacing: "-0.01em",
          whiteSpace:    "nowrap",
        }}>Got an idea? Let&apos;s build it.</p>
      </div>

      {/* Right: CTA button */}
      <Link href={href} style={{
        display:        "inline-flex",
        alignItems:     "center",
        gap:            8,
        padding:        "0.6rem 1.4rem",
        background:     TK.green,
        color:          "#000",
        fontFamily:     SANS,
        fontWeight:     700,
        fontSize:       "clamp(0.65rem, 0.8vw, 0.8rem)",
        letterSpacing:  "0.12em",
        textTransform:  "uppercase",
        textDecoration: "none",
        whiteSpace:     "nowrap",
        flexShrink:     0,
        transition:     "background 200ms ease",
      }}
      onMouseEnter={e => (e.currentTarget.style.background = TK.greenHot)}
      onMouseLeave={e => (e.currentTarget.style.background = TK.green)}
      >
        {label}
        <svg width={10} height={10} viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 8L8 2M8 2H4M8 2v4"/>
        </svg>
      </Link>
    </section>
  );
}

/* ── Clients marquee ────────────────────────────────────────────────── */
const CLIENT_NAMES_FALLBACK = [
  "Guarantee", "Elia Clinic", "AKG Creative House", "Vera Reformer & Pilates",
  "Thrt Home Services", "DARQ Architects", "Sky Group", "MARSHES",
  "11vent Production", "Ida Bakery & Bistro", "Leaders Makers", "180 Degrees",
];

type ClientItem = { name: string; company: string | null; logo?: string | null };

function LogoSlot({ client }: { client: ClientItem }) {
  const [hov, setHov] = useState(false);
  const label = client.company || client.name;
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        width: "clamp(110px,13vw,180px)",
        height: "clamp(52px,6vw,80px)",
        flexShrink: 0,
        borderRight: `1px solid ${TK.borderFaint}`,
        padding: "0 clamp(1rem,2vw,2rem)",
        position: "relative",
        cursor: "default",
      }}
    >
      {client.logo ? (
        <>
          <img
            src={client.logo}
            alt={label}
            className="nox-client-logo"
            style={{
              height: "clamp(18px,2.2vw,32px)",
              width: "auto",
              maxWidth: "100%",
              objectFit: "contain",
              display: "block",
              filter: hov
                ? "brightness(0) saturate(100%) invert(55%) sepia(80%) saturate(400%) hue-rotate(65deg) brightness(0.9)"
                : "var(--nox-logo-filter, brightness(0) invert(1))",
              opacity: hov ? 1 : 0.38,
              transition: "opacity 220ms ease, filter 280ms ease",
              userSelect: "none",
            }}
          />
          {/* tooltip */}
          <span style={{
            position: "absolute",
            bottom: "calc(100% + 8px)",
            left: "50%",
            transform: `translateX(-50%) translateY(${hov ? 0 : 4}px)`,
            background: TK.green,
            color: "#000",
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: "0.6rem",
            letterSpacing: "0.08em",
            padding: "0.25rem 0.6rem",
            whiteSpace: "nowrap",
            opacity: hov ? 1 : 0,
            pointerEvents: "none",
            transition: "opacity 180ms ease, transform 180ms ease",
            zIndex: 10,
          }}>{label}</span>
        </>
      ) : (
        <span style={{
          fontFamily: SANS, fontWeight: 700,
          fontSize: "clamp(0.65rem,0.85vw,0.85rem)",
          letterSpacing: "0.05em",
          color: TK.green,
          opacity: hov ? 0.9 : 0.35,
          whiteSpace: "nowrap",
          transition: "opacity 220ms",
          textAlign: "center",
          lineHeight: 1.2,
        }}>{label}</span>
      )}
    </div>
  );
}

export function NoxClients({ clients }: { clients?: ClientItem[] }) {
  const withLogos = clients?.filter(c => c.logo) ?? [];
  const all: ClientItem[] = withLogos.length > 0
    ? withLogos
    : CLIENT_NAMES_FALLBACK.map(n => ({ name: n, company: n }));

  const mid = Math.ceil(all.length / 2);
  const row1 = all.slice(0, mid);
  const row2 = all.slice(mid);

  const r1 = [...row1, ...row1, ...row1];
  const r2 = [...row2, ...row2, ...row2];

  return (
    <section style={{ borderTop: `1px solid ${TK.line}`, borderBottom: `1px solid ${TK.line}`, background: TK.ink, overflow: "hidden" }}>
      <style>{`
        @keyframes nc-fwd { from { transform: translateX(0) } to { transform: translateX(-33.333%) } }
        @keyframes nc-rev { from { transform: translateX(-33.333%) } to { transform: translateX(0) } }
        .nc-row-fwd { display:flex; width:max-content; animation: nc-fwd 40s linear infinite; will-change:transform; }
        .nc-row-rev { display:flex; width:max-content; animation: nc-rev 48s linear infinite; will-change:transform; }
        .nc-row-fwd:hover, .nc-row-rev:hover { animation-play-state: paused; }
      `}</style>

      {/* header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "clamp(1rem,1.6vw,1.4rem) clamp(1.5rem,4vw,3.5rem)",
        borderBottom: `1px solid ${TK.borderFaint}`,
      }}>
        <span style={{ fontFamily: SANS, fontSize: "clamp(0.58rem,0.7vw,0.72rem)", letterSpacing: "0.26em", textTransform: "uppercase", color: TK.green, opacity: 0.38 }}>
          / Clients we have worked with
        </span>
        <span style={{ fontFamily: SANS, fontSize: "clamp(0.56rem,0.66vw,0.66rem)", letterSpacing: "0.14em", color: TK.green, opacity: 0.2 }}>
          {all.length} clients
        </span>
      </div>

      {/* rows container with edge fades */}
      <div style={{ position: "relative" }}>
        {/* left fade */}
        <div aria-hidden style={{
          position: "absolute", left: 0, top: 0, bottom: 0, width: "clamp(60px,8vw,120px)",
          background: `linear-gradient(to right, ${TK.ink}, transparent)`,
          zIndex: 2, pointerEvents: "none",
        }} />
        {/* right fade */}
        <div aria-hidden style={{
          position: "absolute", right: 0, top: 0, bottom: 0, width: "clamp(60px,8vw,120px)",
          background: `linear-gradient(to left, ${TK.ink}, transparent)`,
          zIndex: 2, pointerEvents: "none",
        }} />

        {/* row 1 — forward */}
        <div style={{ overflow: "hidden", borderBottom: `1px solid ${TK.borderFaint}` }}>
          <div className="nc-row-fwd">
            {r1.map((c, i) => <LogoSlot key={i} client={c} />)}
          </div>
        </div>

        {/* row 2 — reverse */}
        <div style={{ overflow: "hidden" }}>
          <div className="nc-row-rev">
            {r2.map((c, i) => <LogoSlot key={i} client={c} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Scrolling client logo strip (RAF-based) ────────────────────────── */
export function ClientCarousel({ clients }: { clients: ClientItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const rafRef   = useRef<number>(0);
  const posRef   = useRef(0);
  const pauseRef = useRef(false);
  const dragRef  = useRef({ startX: 0, startPos: 0, active: false, pointerId: -1 });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const trackEl = track;
    const half = track.scrollWidth / 2;
    function tick() {
      if (!pauseRef.current) {
        posRef.current += 0.5;
        if (posRef.current >= half) posRef.current -= half;
        if (posRef.current < 0) posRef.current += half;
        trackEl.style.transform = `translateX(-${posRef.current}px)`;
      }
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  function moveTo(clientX: number) {
    const track = trackRef.current;
    if (!track) return;
    const half = track.scrollWidth / 2;
    let next = dragRef.current.startPos - (clientX - dragRef.current.startX);
    if (next < 0) next += half;
    if (next >= half) next -= half;
    posRef.current = next;
    track.style.transform = `translateX(-${next}px)`;
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragRef.current = { startX: e.clientX, startPos: posRef.current, active: true, pointerId: e.pointerId };
    pauseRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.style.cursor = "grabbing";
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    moveTo(e.clientX);
  }

  function onPointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.active = false;
      dragRef.current.pointerId = -1;
    }
    pauseRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    e.currentTarget.style.cursor = "grab";
  }

  const doubled = [...clients, ...clients];
  return (
    <div
      style={{
        overflow: "hidden", padding: "clamp(2.5rem,4vw,4.5rem) 0", touchAction: "pan-y", cursor: "grab", userSelect: "none",
        /* logos fade in and out at the edges instead of being cut off */
        WebkitMaskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
        maskImage:       "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
      }}
      onMouseEnter={() => { pauseRef.current = true; }}
      onMouseLeave={() => { if (!dragRef.current.active) pauseRef.current = false; }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <div ref={trackRef} style={{ display: "flex", alignItems: "center", gap: "clamp(3rem,6vw,7rem)", width: "max-content", paddingLeft: "clamp(1.5rem,4vw,3.5rem)" }}>
        {doubled.map((cl, i) => {
          const label = cl.company ?? cl.name;
          return (
            <div key={i} className="cc-item" style={{
              flexShrink: 0, position: "relative",
              width: "clamp(100px,12vw,160px)", height: "clamp(40px,5vw,64px)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {cl.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cl.logo}
                  alt={label}
                  draggable={false}
                  style={{
                    maxWidth: "100%", maxHeight: "100%",
                    width: "auto", height: "auto",
                    objectFit: "contain",
                    filter: "brightness(0) saturate(100%) invert(55%) sepia(80%) saturate(400%) hue-rotate(65deg) brightness(0.85)",
                    opacity: 0.65,
                    transition: "opacity 220ms",
                    display: "block",
                  }}
                />
              ) : (
                <span style={{
                  fontFamily: SANS, fontWeight: 700, fontSize: "clamp(0.72rem,0.9vw,0.9rem)",
                  letterSpacing: "0.12em", textTransform: "uppercase",
                  color: TK.green, opacity: 0.55, whiteSpace: "nowrap",
                }}>{label}</span>
              )}
              <span className="cc-tip" style={{
                position: "absolute", bottom: "calc(100% + 10px)", left: "50%",
                transform: "translateX(-50%) translateY(4px)",
                fontFamily: SANS, fontSize: "0.56rem", letterSpacing: "0.18em", textTransform: "uppercase",
                color: "#000", background: TK.green,
                padding: "0.28rem 0.65rem", whiteSpace: "nowrap",
                pointerEvents: "none", opacity: 0,
                transition: "opacity 180ms ease, transform 180ms ease",
              }}>{label}</span>
            </div>
          );
        })}
      </div>
      <style>{`
        .cc-item:hover img { opacity: 1 !important; }
        .cc-item:hover .cc-tip { opacity: 1 !important; transform: translateX(-50%) translateY(0) !important; }
      `}</style>
    </div>
  );
}

/* ── MUSTs manifesto ────────────────────────────────────────────────── */
const MUSTS = [
  { n: "01", text: "Clarity.",  sub: "If people cannot understand it, it is not ready yet." },
  { n: "02", text: "Care.",     sub: "Small team means real attention — to the client, the users, and the little details that usually cause big headaches." },
  { n: "03", text: "Systems.",  sub: "A launch is not just a finish line. It is the moment your digital thing has to behave in public." },
  { n: "04", text: "Honesty.",  sub: "We suggest what makes sense, not what makes the invoice bigger." },
];

/* The outlined words fill with green as they scroll through the viewport —
   the home page drives background-size on .tk-must-word with a scrubbed tween. */
const MUSTS_CSS = `
  .nox-musts {
    background: ${TK.ink};
    border-top: 1px solid rgba(70,174,34,0.16);
  }
  .nox-musts-head {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 1.5rem;
    padding: clamp(2rem, 3.5vw, 3.5rem) clamp(1.25rem, 4vw, 3.5rem);
    border-bottom: 1px solid rgba(70,174,34,0.16);
  }
  .nox-musts-eyebrow,
  .nox-musts-count {
    font-family: ${MONO};
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    white-space: nowrap;
    color: ${TK.green};
  }
  .nox-musts-eyebrow {
    justify-self: start;
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
  }
  .nox-musts-eyebrow::before {
    content: "";
    width: 6px;
    height: 6px;
    background: ${TK.greenHot};
    box-shadow: 0 0 12px rgba(70,209,42,0.8);
  }
  .nox-musts-count { justify-self: end; opacity: 0.6; }
  .nox-musts-title {
    margin: 0;
    text-align: center;
    font-family: ${SANS};
    font-size: clamp(2rem, 5vw, 5rem);
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.025em;
    text-transform: uppercase;
    color: ${TK.paper};
  }

  .nox-must-row {
    position: relative;
    overflow: hidden;
    border-bottom: 1px solid rgba(70,174,34,0.16);
    cursor: default;
    transition: background-color 500ms ${EASE};
  }
  .nox-must-row:last-child { border-bottom: 0; }
  .nox-must-row:hover { background-color: ${TK.green}; }

  /* watermark number */
  .nox-must-mark {
    position: absolute;
    inset-inline-end: clamp(1rem, 3vw, 3rem);
    top: 50%;
    translate: 0 -50%;
    font-family: ${DISPLAY};
    font-style: italic;
    font-size: clamp(9rem, 24vw, 28rem);
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.04em;
    color: rgba(70,174,34,0.055);
    pointer-events: none;
    user-select: none;
    transition: color 500ms ease;
  }
  .nox-must-row:hover .nox-must-mark { color: rgba(0,0,0,0.08); }

  .nox-must-grid {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: clamp(32px, 3.5vw, 52px) 1fr clamp(170px, 26vw, 400px);
    align-items: center;
    gap: clamp(0.75rem, 2vw, 2.5rem);
    padding: clamp(2rem, 5vw, 5.5rem) clamp(1.25rem, 4vw, 3.5rem);
  }
  .nox-must-n {
    align-self: start;
    padding-top: 0.7em;
    font-family: ${MONO};
    font-size: 0.72rem;
    letter-spacing: 0.2em;
    color: ${TK.green};
    transition: color 300ms ease;
  }
  .nox-must-row:hover .nox-must-n { color: rgba(0,0,0,0.5); }

  /* big italic word — outline ghost that fills on scroll, solid ink on hover.
     background-clip: text only paints inside the box, so the padding (paid
     back by the negative margin) reaches the y's tail and the italic lean. */
  .nox-must-word {
    justify-self: start;
    display: inline-block;
    padding: 0.08em 0.22em 0.3em 0.06em;
    margin: -0.08em -0.22em -0.3em -0.06em;
    font-family: ${DISPLAY};
    font-style: italic;
    font-size: clamp(3.4rem, 11vw, 13rem);
    font-weight: 700;
    line-height: 0.9;
    letter-spacing: -0.03em;
    color: transparent;
    -webkit-text-stroke: 1.5px var(--must-stroke, color-mix(in srgb, var(--nox-paper, #fff) 40%, transparent));
    background-image: linear-gradient(90deg, ${TK.greenHot}, #46ae22);
    background-repeat: no-repeat;
    background-size: 0% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    transition: color 400ms ease, -webkit-text-stroke-color 400ms ease;
  }
  .nox-must-row:hover .nox-must-word {
    color: ${TK.ink};
    -webkit-text-stroke-color: transparent;
    background-image: none;
  }

  .nox-must-copy p {
    margin: 0;
    font-size: clamp(0.86rem, 1.05vw, 1.1rem);
    line-height: 1.65;
    color: color-mix(in srgb, var(--nox-paper, #fff) 66%, transparent);
    transition: color 300ms ease;
  }
  .nox-must-row:hover .nox-must-copy p { color: ${TK.ink}; }
  .nox-must-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.8rem;
    font-family: ${MONO};
    font-size: 0.66rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: ${TK.ink};
    opacity: 0;
    transform: translateY(6px);
    transition: opacity 280ms ease 60ms, transform 320ms ${EASE} 60ms;
  }
  .nox-must-pill i { width: 18px; height: 1px; background: currentColor; }
  .nox-must-row:hover .nox-must-pill { opacity: 1; transform: none; }

  @media (max-width: 860px) {
    .nox-musts-head { grid-template-columns: 1fr; justify-items: center; text-align: center; }
    .nox-musts-eyebrow, .nox-musts-count { justify-self: center; }
    .nox-must-grid { grid-template-columns: auto 1fr; row-gap: 1rem; }
    .nox-must-copy { grid-column: 1 / -1; }
  }
`;

export function NoxMusts() {
  return (
    <section className="tk-musts nox-musts">
      <style>{MUSTS_CSS}</style>

      {/* header row */}
      <div className="nox-musts-head">
        <span className="nox-musts-eyebrow">/ our musts</span>
        <h2 className="nox-musts-title">what we never compromise</h2>
        <span className="nox-musts-count">04 principles</span>
      </div>

      {/* principle rows */}
      <div>
        {MUSTS.map((m) => (
          <div key={m.n} className="tk-must-row nox-must-row">
            <span aria-hidden="true" className="nox-must-mark">{m.n}</span>
            <div className="nox-must-grid">
              <span className="nox-must-n">{m.n}</span>
              <em className="tk-must-word nox-must-word" dir="auto">{m.text}</em>
              <div className="nox-must-copy" dir="auto">
                <p>{m.sub}</p>
                <span className="nox-must-pill"><i aria-hidden="true" />principle {m.n}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Footer social icons ───────────────────────────────────────────── */
function LinkedInIcon() {
  return (
    <svg width={17} height={17} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/>
    </svg>
  );
}
function FacebookIcon() {
  return (
    <svg width={17} height={17} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22.68 0H1.32C.59 0 0 .59 0 1.32v21.36C0 23.41.59 24 1.32 24h11.5v-9.29H9.69V11.1h3.13V8.41c0-3.1 1.89-4.79 4.66-4.79 1.32 0 2.46.1 2.8.14v3.24h-1.92c-1.5 0-1.8.72-1.8 1.76v2.31h3.59l-.47 3.62h-3.12V24h6.12c.73 0 1.32-.59 1.32-1.32V1.32C24 .59 23.41 0 22.68 0Z"/>
    </svg>
  );
}
function InstagramIcon() {
  return (
    <svg width={17} height={17} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.2c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.42.56.21.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.22.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.22-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.26.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.22-.41-.56-.22-.96-.48-1.38-.9-.42-.42-.68-.82-.9-1.38-.16-.42-.36-1.06-.41-2.22-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.22.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.22-.41C8.42 2.21 8.8 2.2 12 2.2Zm0-2.2C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.13 1.38C1.35 2.68.93 3.35.63 4.14.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13.66.66 1.34 1.08 2.13 1.38.76.3 1.64.5 2.91.56C8.33 24 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56.79-.3 1.46-.72 2.13-1.38.66-.66 1.08-1.34 1.38-2.13.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91-.3-.79-.72-1.46-1.38-2.13C21.32 1.35 20.65.93 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.41-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z"/>
    </svg>
  );
}
function GitHubIcon() {
  return (
    <svg width={17} height={17} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .3C5.37.3 0 5.67 0 12.3c0 5.3 3.44 9.8 8.21 11.38.6.11.82-.26.82-.58 0-.28-.01-1.04-.02-2.04-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49 1 .11-.78.42-1.3.76-1.6-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.62-5.48 5.92.43.36.81 1.1.81 2.22 0 1.61-.02 2.9-.02 3.29 0 .32.22.7.83.58C20.56 22.09 24 17.6 24 12.3 24 5.67 18.63.3 12 .3Z"/>
    </svg>
  );
}

/* ── Footer ─────────────────────────────────────────────────────────── */
const FOOTER_PAGES: [string, string][] = [
  ["home",     ""],
  ["about us", "about"],
  ["services", "services"],
  ["our work", "work"],
  ["blog",     "blog"],
  ["contact",  "contact"],
];

const FOOTER_EMAIL = "hello@noxdevs.com";

const FOOTER_TEAM = [
  "tony@noxstudio.dev",
  "almotassem@noxstudio.dev",
  "rami@noxstudio.dev",
  "jossef@noxstudio.dev",
];

const FOOTER_SOCIALS: [string, string, React.ReactNode][] = [
  ["LinkedIn",  "#", <LinkedInIcon key="li" />],
  ["Facebook",  "#", <FacebookIcon key="fb" />],
  ["Instagram", "#", <InstagramIcon key="ig" />],
  ["GitHub",    "#", <GitHubIcon key="gh" />],
];

const FOOTER_CSS = `
  .nox-footer {
    --nxf-ink: ${TK.paper};
    --nxf-dim: ${TK.textMuted};
    --nxf-rule: ${TK.border};
    --nxf-pad: clamp(1.25rem, 4vw, 3.5rem);
    position: relative; overflow: hidden; background: ${TK.ink}; color: var(--nxf-ink);
    font-family: ${SANS}; border-top: 1px solid var(--nxf-rule);
  }
  .nox-footer { isolation: isolate; --nxf-mx: 50%; --nxf-my: 25%; }
  .nxf-atmosphere { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
  .nxf-dots, .nxf-pointer-light, .nxf-lit-dots { position: absolute; inset: 0; }
  .nxf-dots {
    background: radial-gradient(circle, color-mix(in srgb, ${TK.paper} 13%, transparent) 1px, transparent 1.4px) 50% 0 / 28px 28px;
    mask-image: linear-gradient(transparent, #000 8%, #000 75%, transparent);
  }
  .nxf-atmosphere::before, .nxf-atmosphere::after { content: ""; position: absolute; left: 50%; translate: -50% 0; width: min(1200px, 120%); height: 380px; background: radial-gradient(ellipse, rgba(70,209,42,.13), rgba(70,209,42,.035) 45%, transparent 70%); }
  .nxf-atmosphere::before { top: 5%; }
  .nxf-atmosphere::after { bottom: 0; height: 280px; opacity: .7; }
  .nxf-pointer-light { background: radial-gradient(560px circle at var(--nxf-mx) var(--nxf-my), rgba(70,209,42,.1), transparent 65%); }
  .nxf-lit-dots {
    background: radial-gradient(circle, rgba(70,209,42,.8) 1px, transparent 1.6px) 50% 0 / 28px 28px;
    mask-image: radial-gradient(240px circle at var(--nxf-mx) var(--nxf-my), #000, transparent 75%);
  }
  .nxf-pointer-light, .nxf-lit-dots { opacity: 0; transition: opacity 500ms ease; }
  .nox-footer[data-pointer] .nxf-pointer-light, .nox-footer[data-pointer] .nxf-lit-dots { opacity: 1; }
  .nxf-frame { position: absolute; inset: 22px var(--nxf-pad); pointer-events: none; }
  .nxf-frame i { position: absolute; width: 20px; height: 20px; border: 0 solid rgba(70,209,42,.5); }
  .nxf-frame i:nth-child(1) { top: 0; left: 0; border-top-width: 1px; border-left-width: 1px; }
  .nxf-frame i:nth-child(2) { top: 0; right: 0; border-top-width: 1px; border-right-width: 1px; }
  .nxf-frame i:nth-child(3) { bottom: 0; left: 0; border-bottom-width: 1px; border-left-width: 1px; }
  .nxf-frame i:nth-child(4) { bottom: 0; right: 0; border-bottom-width: 1px; border-right-width: 1px; }
  .nxf-band { position: relative; }
  .nxf-band::before { content: ""; position: absolute; height: 1px; top: -1px; inset-inline: 0; background: linear-gradient(90deg, transparent, rgba(70,209,42,.65), transparent); box-shadow: 0 4px 25px rgba(70,209,42,.2); pointer-events: none; }
  .nox-footer ::selection { background: ${TK.greenHot}; color: #000; }
  .nox-footer :is(a, button):focus-visible { outline: 2px solid ${TK.greenHot}; outline-offset: 5px; }
  .nxf-top { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 3rem; padding: clamp(3rem, 6vw, 6rem) var(--nxf-pad); }
  .nxf-intro { min-width: 0; }
  .nxf-kicker, .nxf-eyebrow { margin: 0 0 1.4rem; font-family: ${MONO}; font-size: .7rem; letter-spacing: .2em; text-transform: uppercase; color: ${TK.green}; }
  .nxf-kicker { display: flex; align-items: center; gap: .65rem; }
  .nxf-kicker::before { content: ""; width: 6px; height: 6px; background: ${TK.greenHot}; box-shadow: 0 0 12px rgba(70,209,42,.8); }
  .nxf-title { margin: 0; font-family: ${SANS}; font-size: clamp(2.3rem, 5.6vw, 5.6rem); font-weight: 700; line-height: 1; letter-spacing: -.028em; color: var(--nxf-ink); text-wrap: balance; }
  .nxf-title em { display: block; font-style: normal; color: ${TK.greenHot}; }
  .nxf-intro-note { max-width: 48ch; margin: 1.4rem 0 0; font-size: .95rem; line-height: 1.7; color: var(--nxf-dim); }
  .nxf-talk { display: inline-flex; align-items: center; gap: .9rem; height: 58px; padding: 0 6px 0 1.7rem; border: 0; border-radius: 999px; background: ${TK.greenHot}; color: #031000; cursor: pointer; font-family: ${SANS}; font-size: .95rem; font-weight: 700; white-space: nowrap; box-shadow: 0 14px 44px -14px rgba(70,209,42,.5); transition: transform 500ms ${EASE}, box-shadow 300ms ease; }
  .nxf-talk:hover { box-shadow: 0 18px 60px -12px rgba(70,209,42,.75); }
  .nxf-talk-arrow { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; background: #031000; color: ${TK.greenHot}; }
  .nxf-talk-arrow svg { width: 20px; height: 20px; transition: transform 400ms ${EASE}; }
  .nxf-talk:hover svg { transform: rotate(45deg); }
  .nxf-band { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: clamp(2rem, 5vw, 5rem); margin-inline: var(--nxf-pad); padding-block: 2.4rem; border-top: 1px solid var(--nxf-rule); border-bottom: 1px solid var(--nxf-rule); }
  .nxf-direct { min-width: 0; container-type: inline-size; }
  .nxf-direct-link { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding-bottom: 1rem; text-decoration: none; color: var(--nxf-ink); }
  .nxf-direct-text { font-size: clamp(1rem, 7cqi, 3.5rem); line-height: 1.2; font-weight: 600; letter-spacing: -.03em; }
  .nxf-direct-arrow { display: grid; place-items: center; flex-shrink: 0; width: 44px; height: 44px; border: 1px solid var(--nxf-rule); border-radius: 50%; color: ${TK.greenHot}; transition: background 250ms ease; }
  .nxf-direct-link:hover .nxf-direct-arrow { background: ${TK.greenHot}; color: #000; }
  .nxf-direct-arrow svg { width: 20px; height: 20px; }
  .nxf-note, .nxf-about { margin: 0; font-size: .88rem; line-height: 1.7; color: var(--nxf-dim); }
  .nxf-notes-link { display: inline-flex; align-items: center; gap: .7rem; margin-top: 1rem; color: var(--nxf-ink); text-decoration: none; font-size: .85rem; }
  .nxf-notes-link:hover { color: ${TK.greenHot}; }
  .nxf-grid { display: grid; grid-template-columns: 1.3fr .7fr 1fr 1fr; gap: clamp(1.5rem, 3vw, 3rem); padding: 2.8rem var(--nxf-pad) 1rem; }
  .nxf-col { min-width: 0; }
  .nxf-about { max-width: 36ch; margin-bottom: 1.2rem; }
  .nxf-socials { display: flex; gap: .55rem; }
  .nxf-social { display: grid; place-items: center; width: 38px; height: 38px; border: 1px solid var(--nxf-rule); border-radius: 50%; color: var(--nxf-ink); transition: color 250ms ease, border-color 250ms ease; }
  .nxf-social:hover { color: ${TK.greenHot}; border-color: ${TK.green}; }
  .nxf-links, .nxf-mails { display: flex; flex-direction: column; align-items: flex-start; gap: .45rem; }
  .nxf-link, .nxf-mail { display: inline-flex; align-items: center; gap: .5rem; color: var(--nxf-dim); font-size: .9rem; line-height: 1.5; text-decoration: none; overflow-wrap: anywhere; }
  .nxf-link { text-transform: capitalize; }
  .nxf-link svg { opacity: 0; transition: opacity 200ms ease; }
  .nxf-link:hover, .nxf-mail:hover { color: var(--nxf-ink); }
  .nxf-link:hover svg { opacity: 1; }
  .nxf-cross { display: block; margin-bottom: 1rem; color: ${TK.green}; }
  .nxf-city { margin: 0 0 .2rem; font-size: .95rem; font-weight: 600; }
  .nxf-phone { display: inline-block; margin-top: 1rem; font-family: ${MONO}; font-size: .8rem; color: var(--nxf-ink); text-decoration: none; }
  .nxf-mark { position: relative; margin: 0 var(--nxf-pad); padding-block: clamp(2rem, 5vw, 5rem); }
  .nxf-mark-inner { opacity: 0; transform: translateY(12%); transition: transform 1200ms ${EASE}, opacity 900ms ease; }
  .nxf-mark[data-shown="true"] .nxf-mark-inner { opacity: 1; transform: none; }
  .nxf-mark svg { display: block; width: 100% !important; height: auto !important; }
  .nxf-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-inline: var(--nxf-pad); padding-block: 1.4rem; border-top: 1px solid var(--nxf-rule); color: var(--nxf-dim); font: .62rem ${MONO}; letter-spacing: .08em; text-transform: uppercase; }
  .nxf-clock { display: inline-flex; align-items: center; gap: .55rem; }
  .nxf-clock i { width: 6px; height: 6px; background: ${TK.greenHot}; border-radius: 50%; }
  .nxf-up { display: inline-flex; align-items: center; gap: .6rem; padding: .5rem 0; background: none; border: 0; color: inherit; font: inherit; text-transform: inherit; cursor: pointer; }
  .nxf-up:hover { color: ${TK.greenHot}; }
  @media (max-width: 1100px) { .nxf-grid { grid-template-columns: 1fr 1fr; } }
  @media (max-width: 760px) {
    .nxf-top, .nxf-band { grid-template-columns: minmax(0, 1fr); }
    .nxf-top { gap: 1.8rem; }
    .nxf-grid { gap: 2rem 1.5rem; }
    .nxf-col:first-child, .nxf-col:last-child { grid-column: 1 / -1; }
    .nxf-bar { font-size: .58rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .nox-footer *, .nox-footer *::after { transition: none !important; animation: none !important; }
    .nxf-mark-inner { opacity: 1; transform: none; }
  }
`;

export function NoxFooter() {
  const [clock, setClock] = useState("");
  const markRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const year    = new Date().getFullYear();

  // Match the contact form's pointer lighting without React renders on movement.
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;
    let x = 0, y = 0;
    const clear = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      delete footer.dataset.pointer;
    };
    const move = (event: PointerEvent) => {
      if (motion.matches || !pointer.matches || event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const bounds = footer.getBoundingClientRect();
        footer.style.setProperty("--nxf-mx", `${x - bounds.left}px`);
        footer.style.setProperty("--nxf-my", `${y - bounds.top}px`);
        footer.dataset.pointer = "on";
      });
    };
    footer.addEventListener("pointermove", move);
    footer.addEventListener("pointerleave", clear);
    motion.addEventListener("change", clear);
    pointer.addEventListener("change", clear);
    return () => {
      clear();
      footer.removeEventListener("pointermove", move);
      footer.removeEventListener("pointerleave", clear);
      motion.removeEventListener("change", clear);
      pointer.removeEventListener("change", clear);
    };
  }, []);

  /* Studio clock — Damascus time */
  useEffect(() => {
    let format: Intl.DateTimeFormat;
    try {
      format = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Damascus", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    } catch {
      return;
    }
    const tick = () => setClock(format.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  /* The giant wordmark rises once the bottom of the page comes into view */
  useEffect(() => {
    const mark = markRef.current;
    if (!mark) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      mark.dataset.shown = "true";
      observer.disconnect();
    }, { threshold: 0.15 });
    observer.observe(mark);
    return () => observer.disconnect();
  }, []);

  function backToTop() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* Round CTA leans toward the cursor */
  function lean(e: React.MouseEvent<HTMLButtonElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const r  = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.2}px)`;
  }
  function settle(e: React.MouseEvent<HTMLButtonElement>) {
    e.currentTarget.style.transform = "";
  }

  return (
    <footer ref={footerRef} className="nox-footer">
      <style>{FOOTER_CSS}</style>
      <div className="nxf-atmosphere" aria-hidden="true">
        <div className="nxf-dots" />
        <div className="nxf-pointer-light" />
        <div className="nxf-lit-dots" />
      </div>

      {/* ── Headline + round CTA ── */}
      <div className="nxf-top">
        <span className="nxf-frame" aria-hidden="true"><i /><i /><i /><i /></span>
        <div className="nxf-intro">
          <p className="nxf-kicker">/ one more thing</p>
          <h2 className="nxf-title" dir="auto">
            Got an idea?<em>Let&apos;s build it.</em>
          </h2>
          <p className="nxf-intro-note">Tell us what you have in mind. We&apos;ll help you find the next smart step.</p>
        </div>
        <div className="nxf-talk-wrap">
          <button
            type="button"
            className="nxf-talk"
            aria-label="Let's talk"
            onClick={() => openContactFormPopup()}
            onMouseMove={lean}
            onMouseLeave={settle}
          >
            <span className="nxf-talk-label">Start a project</span>
            <span className="nxf-talk-arrow"><ArrowUpRight size={44} /></span>
          </button>
        </div>
      </div>

      {/* ── Direct line + studio notes ── */}
      <div className="nxf-band">
        <div className="nxf-direct">
          <p className="nxf-eyebrow">/ direct line</p>
          <a href={`mailto:${FOOTER_EMAIL}`} className="nxf-direct-link">
            <span className="nxf-direct-text">{FOOTER_EMAIL}</span>
            <span className="nxf-direct-arrow" aria-hidden="true"><ArrowUpRight size={28} /></span>
          </a>
          <p className="nxf-note nxf-direct-note" dir="auto">Replies within a day, usually the same one.</p>
        </div>

        <div>
          <p className="nxf-eyebrow">/ studio notes</p>
          <p className="nxf-note" dir="auto">
            Simple notes on websites, systems, UX, SEO, and the small digital mistakes everyone keeps pretending are normal.
          </p>
          <Link href="/en/focused/blog" className="nxf-notes-link">Explore the journal <ArrowUpRight size={16} /></Link>
        </div>
      </div>

      {/* ── about · pages · studio · team ── */}
      <div className="nxf-grid">
        <div className="nxf-col">
          <p className="nxf-eyebrow">/ about</p>
          <p className="nxf-about" dir="auto">
            NOX Studio designs and builds websites, brand systems, and digital products for founders and growing teams. We fix what&apos;s slow, unclear, or invisible to search — and ship work that actually performs.
          </p>
          <div className="nxf-socials">
            {FOOTER_SOCIALS.map(([label, href, icon]) => (
              <a key={label} href={href} aria-label={label} className="nxf-social">{icon}</a>
            ))}
          </div>
        </div>

        <div className="nxf-col">
          <p className="nxf-eyebrow">/ pages</p>
          <nav className="nxf-links" aria-label="Footer">
            {FOOTER_PAGES.map(([label, slug]) => (
              <a key={label} href={`/en/focused/${slug}`} className="nxf-link">
                {label}
                <ArrowUpRight size={12} />
              </a>
            ))}
          </nav>
        </div>

        <div className="nxf-col">
          <p className="nxf-eyebrow">/ studio</p>
          <svg className="nxf-cross" width={36} height={36} viewBox="0 0 42 42" fill="none" stroke="currentColor" strokeWidth={1.1} aria-hidden="true">
            <circle cx={21} cy={21} r={11}/>
            <line x1={21} y1={0}  x2={21} y2={9}/>
            <line x1={21} y1={33} x2={21} y2={42}/>
            <line x1={0}  y1={21} x2={9}  y2={21}/>
            <line x1={33} y1={21} x2={42} y2={21}/>
            <circle cx={21} cy={21} r={2.2} fill="currentColor" stroke="none"/>
          </svg>
          <p className="nxf-city" dir="auto">Based In Damascus-Syria.</p>
          <p className="nxf-note" dir="auto">Working worldwide.</p>
          <a href="tel:+963935154501" className="nxf-phone">+963 935 154 501</a>
        </div>

        <div className="nxf-col">
          <p className="nxf-eyebrow">/ the team</p>
          <div className="nxf-mails">
            {FOOTER_TEAM.map(addr => (
              <a key={addr} href={`mailto:${addr}`} className="nxf-mail">{addr}</a>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div ref={markRef} className="nxf-mark" aria-hidden="true">
        <div className="nxf-mark-inner">
          <NoxLogo height={200} />
        </div>
      </div>
      <div className="nxf-bar">
        <span suppressHydrationWarning>© {year} NOX Studio · Est. 2022</span>
        <span className="nxf-clock"><i aria-hidden="true" />Damascus · {clock || "--:--"} · UTC+3</span>
        <button type="button" className="nxf-up" onClick={backToTop}>
          Back to top
          <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      </div>

      {/* ── Giant NOX wordmark ── */}
    </footer>
  );
}
