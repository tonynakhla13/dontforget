"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import Link from "next/link";
import { NoxNavbar, NoxFooter, ClientCarousel, NoxMusts, NoxLogo, ArrowUpRight, TK, SANS, DISPLAY, MONO, useShapeParallax } from "@/components/focused/NoxShared";
import NoxContactHome from "@/components/focused/NoxContactHome";
import FocusedJournalCarousel from "./FocusedJournalCarousel";
import { FOCUSED_HOME_PROJECTS as PROJECTS, type FocusedHomeProject } from "./focusedHomeProjects";

/* ── data ─────────────────────────────────────────────────────────── */
// The twelve capabilities — one per marking on the dial, clockwise from the top.
import { CAPABILITIES } from "@/components/focused/focusedCapabilities";

// The hero H3, word for word — only the separators are styled
const SERVICE_LINE = [
  "E-Commerce Development",
  "Custom App Development",
  "Enterprise CMS Development Services",
  "UI/UX Design for Digital Products",
  "Search Engine Optimization Services",
  "GEO & AEO Optimization Services",
];

const SERVICES = [
  { n: "01", slug: "web-development",  icon: "webdev",  title: "Custom Web Development",             body: "Building secure, performant, and responsive web platforms that turn visitors into users. We architect clean-code solutions engineered for seamless scalability and flawless performance." },
  { n: "02", slug: "ui-ux-design",     icon: "uiux",   title: "UI / UX & Product Design",             body: "Crafting intuitive interfaces that drive engagement and foster user loyalty. Our user-centric design approach ensures that every interaction is smooth, memorable, and conversion-focused." },
  { n: "03", slug: "ecommerce",        icon: "ecom",   title: "Strategic E-Commerce Platforms",       body: "Creating frictionless digital storefronts designed for maximum revenue generation. From seamless checkouts to personalized customer journeys, we build platforms that scale your online business." },
  { n: "04", slug: "mobile-apps",      icon: "mobile", title: "Cross-Platform Mobile Apps",           body: "Developing feature-rich, high-performance iOS and Android applications. We utilize modern tech stacks to deliver apps that are robust, secure, and deliver an exceptional native-like experience." },
  { n: "05", slug: "seo-site-health",  icon: "seo",    title: "Technical & Strategic SEO (GEO/AEO Ready)", body: "Dominating search results and AI-driven answer engines. We optimize your technical foundation and content architecture to maximize visibility, traffic, and sustainable authority in your niche." },
  { n: "06", slug: "crm-systems",      icon: "crm",    title: "Custom CRM & Platform Solutions",      body: "Architecting scalable CRM systems tailored to your unique operational workflow. Streamline data, automate client management, and empower your teams with data-driven insights." },
];

/* ── service icons ───────────────────────────────────────────────── */
const SZ = 46;
const IC: Record<string, React.ReactNode> = {
  webdev: (
    <svg width={SZ} height={SZ} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2"/>
      <path d="M8 21h8M12 17v4"/>
      <polyline points="9 9 6 12 9 15"/>
      <polyline points="15 9 18 12 15 15"/>
    </svg>
  ),
  uiux: (
    <svg width={SZ} height={SZ} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7"/>
      <polyline points="2 17 12 22 22 17"/>
      <polyline points="2 12 12 17 22 12"/>
    </svg>
  ),
  ecom: (
    <svg width={SZ} height={SZ} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
      <line x1="3" y1="6" x2="21" y2="6"/>
      <path d="M16 10a4 4 0 01-8 0"/>
    </svg>
  ),
  mobile: (
    <svg width={SZ} height={SZ} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="2" width="14" height="20" rx="2"/>
      <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth={2.5}/>
    </svg>
  ),
  seo: (
    <svg width={SZ} height={SZ} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/>
      <line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  crm: (
    <svg width={SZ} height={SZ} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="3"/>
      <circle cx="6" cy="12" r="3"/>
      <circle cx="18" cy="19" r="3"/>
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
    </svg>
  ),
};

function ArrowRight({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/* ── pointer helpers ──────────────────────────────────────────────── */
// buttons lean toward the cursor
function magnetMove(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
}
function magnetLeave(e: React.MouseEvent<HTMLElement>) {
  e.currentTarget.style.transform = "";
}
// service cards: the spotlight follows the pointer
function trackSpot(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--x", `${e.clientX - r.left}px`);
  el.style.setProperty("--y", `${e.clientY - r.top}px`);
}

// The hero entrance waits until the intro / page-transition loader has lifted
function loaderActive() {
  const intro = document.querySelector<HTMLElement>('[role="status"][aria-label="Loading"]');
  if (intro && intro.style.opacity !== "0") return true;
  return document.querySelector(".theme-loading-screen:not(.theme-loading-screen--leaving)") !== null;
}

/* ── pixel decorations ────────────────────────────────────────────── */
function PxTri({ style, className }: { style: React.CSSProperties; className?: string }) {
  return (
    <div className={className} style={{ position: "absolute", width: 32, height: 48, pointerEvents: "none", ...style }}>
      <span style={{ position: "absolute", left: 0,  top: 0,  width: 16, height: 16, background: TK.green }} />
      <span style={{ position: "absolute", left: 8,  top: 16, width: 16, height: 16, background: TK.green }} />
      <span style={{ position: "absolute", left: 16, top: 32, width: 16, height: 16, background: TK.green }} />
    </div>
  );
}
function PxTriR({ style, className }: { style: React.CSSProperties; className?: string }) {
  return (
    <div className={className} style={{ position: "absolute", width: 32, height: 48, pointerEvents: "none", ...style }}>
      <span style={{ position: "absolute", left: 16, top: 0,  width: 16, height: 16, background: TK.green }} />
      <span style={{ position: "absolute", left: 8,  top: 16, width: 16, height: 16, background: TK.green }} />
      <span style={{ position: "absolute", left: 0,  top: 32, width: 16, height: 16, background: TK.green }} />
    </div>
  );
}
function PxPair({ style, className }: { style: React.CSSProperties; className?: string }) {
  return (
    <div className={className} style={{ position: "absolute", width: 24, height: 32, pointerEvents: "none", ...style }}>
      <span style={{ position: "absolute", left: 0,  top: 0,  width: 16, height: 16, background: TK.green }} />
      <span style={{ position: "absolute", left: 8,  top: 16, width: 16, height: 16, background: TK.green }} />
    </div>
  );
}

/* ── word-by-word reveal: each word rides up inside its own mask ──── */
function Words({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <React.Fragment key={i}>
          <span className="nx-wm"><span className={className ? `nx-w ${className}` : "nx-w"}>{word}</span></span>
          {i < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </>
  );
}

/* Viewfinder corners — the "focused" frame used across the page */
function Frame({ hover = false }: { hover?: boolean }) {
  return <span className={hover ? "nx-frame nx-frame--hover" : "nx-frame"} aria-hidden="true"><i /><i /><i /><i /></span>;
}

/* ── project visual: typographic cover, real media fades in on top ── */
function ProjectVisual({ project, index, cover }: { project: FocusedHomeProject; index: number; cover?: string }) {
  const imageRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [imageReady, setImageReady] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const poster = cover ?? project.visual;

  // Media can finish loading before hydration attaches the handlers
  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth > 0) setImageReady(true);
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    if (video.readyState >= 2) setVideoReady(true);
    video.play().catch(() => {});
  }, []);

  return (
    <div className="tk-proj-image nx-proj-visual">
      <div className="nx-proj-art" aria-hidden="true">
        <span className="nx-proj-art-cat">{project.category}</span>
        <span className="nx-proj-art-n">{String(index + 1).padStart(2, "0")}</span>
        <span className="nx-proj-art-name">{project.name}</span>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imageRef}
        className="nx-proj-media"
        src={poster}
        alt=""
        aria-hidden="true"
        data-ready={imageReady}
        onLoad={() => setImageReady(true)}
      />
      <video
        ref={videoRef}
        className="nx-proj-media"
        src={project.gif}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        data-ready={videoReady}
        onLoadedData={() => setVideoReady(true)}
      />
    </div>
  );
}

/* ── blog thumbnail with a designed fallback for missing/broken covers ── */
const pad2 = (n: number) => String(n).padStart(2, "0");

// Clock positions: capability n sits at n o'clock — 12 top centre, 3 and 9 mid
// sides, 6 bottom centre (rounded so server and client render identical styles)
const DIAL = CAPABILITIES.map((cap, i) => {
  const angle = (((i + 1) * 30 - 90) * Math.PI) / 180;
  const cos = Number(Math.cos(angle).toFixed(4));
  const sin = Number(Math.sin(angle).toFixed(4));
  const side = cos > 0.1 ? "r" : cos < -0.1 ? "l" : sin < 0 ? "t" : "b";
  return { ...cap, cos, sin, side };
});

// gear outline as polygon points in a 100×100 box
function gearPoints(teeth: number, outer: number, inner: number) {
  const step = (Math.PI * 2) / teeth;
  const points: string[] = [];
  for (let t = 0; t < teeth; t++) {
    for (const [r, f] of [[inner, 0], [outer, 0.12], [outer, 0.42], [inner, 0.54]]) {
      const a = (t + f) * step;
      points.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`);
    }
  }
  return points.join(" ");
}
const GEAR_BIG   = gearPoints(14, 48, 41);
const GEAR_SMALL = gearPoints(9, 48, 39);

function Gear({ points }: { points: string }) {
  return (
    <svg viewBox="0 0 100 100">
      <polygon points={points} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
      <circle cx="50" cy="50" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="50" cy="50" r="2.5" fill="currentColor" />
    </svg>
  );
}

/* Clockwork either side of the dial — meshing gears on the left, a pendulum
   keeping time on the right, a few loose parts in between */
function DialShapes() {
  const layerRef = useRef<HTMLDivElement>(null);
  useShapeParallax(layerRef);

  return (
    <div ref={layerRef} className="nx-ds" aria-hidden="true">
      <div className="nx-ds-shape nx-ds-gear--big" data-depth="0.5"><Gear points={GEAR_BIG} /></div>
      <div className="nx-ds-shape nx-ds-gear--small" data-depth="0.5"><Gear points={GEAR_SMALL} /></div>
      <div className="nx-ds-shape nx-ds-plus" data-depth="0.9">
        <svg viewBox="0 0 40 40"><path d="M20 3v34M3 20h34" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
      </div>
      <div className="nx-ds-shape nx-ds-dots" data-depth="0.3" />
      <div className="nx-ds-shape nx-ds-pixels" data-depth="1.1"><i /><i /><i /></div>

      <div className="nx-ds-shape nx-ds-pendulum" data-depth="0.7">
        <span><i className="nx-ds-rod" /><i className="nx-ds-bob" /></span>
      </div>
      <div className="nx-ds-shape nx-ds-tri" data-depth="1">
        <svg viewBox="0 0 100 90"><path d="M50 4 96 86H4Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
      </div>
      <div className="nx-ds-shape nx-ds-dot" data-depth="1.3" />
      <div className="nx-ds-shape nx-ds-pulse" data-depth="0.6"><i /><i /><i /></div>
    </div>
  );
}

/* ── MINDSET — the twelve capabilities as markings on a dial. A hand sweeps
   from one to the next on its own; the face reads out whatever it points at. ── */
function MindsetSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const activeRef  = useRef(0);
  const angleRef   = useRef(30);
  const hoverRef   = useRef(false);
  const holdRef    = useRef(0);
  const [active, setActive] = useState(0);
  const [angle, setAngle]   = useState(30);
  const current = DIAL[active];

  const select = useCallback((i: number) => {
    activeRef.current = i;
    // turn the short way round so the hand never unwinds a full circle
    angleRef.current += (((((i + 1) * 30 - angleRef.current) % 360) + 540) % 360) - 180;
    setActive(i);
    setAngle(angleRef.current);
  }, []);

  // a tap or keyboard focus holds the dial there for a moment
  const hold = useCallback((i: number) => {
    holdRef.current = Date.now() + 6000;
    select(i);
  }, [select]);

  // The dial renders fully drawn. Once running, if it is still below the fold it
  // is set back ("false") so it can draw itself in when it arrives ("true").
  // The hand sweeps on its own only while the dial is on screen.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    let armed = false;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (!entry) return;
      if (entry.intersectionRatio < 0.35) {
        if (!armed && !still && section.dataset.on !== "true") section.dataset.on = "false";
        armed = true;
        return;
      }
      armed = true;
      section.dataset.on = "true";
      if (still) return;
      timer = window.setInterval(() => {
        if (hoverRef.current || Date.now() < holdRef.current) return;
        select((activeRef.current + 1) % DIAL.length);
      }, 2800);
    }, { threshold: [0, 0.35] });
    observer.observe(section);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [select]);

  return (
    <section ref={sectionRef} className="tk-wsua nx-wsua">
      <div className="nx-wsua-head">
        <p className="nx-eyebrow nx-fade">/ our mindset</p>
        <h2 className="nx-h2 nx-reveal" dir="auto">
          <Words text="Why Our Solutions Deliver" />{" "}
          <Words text="Superior Results" className="nx-accent" />
        </h2>
        <p className="nx-wsua-sub nx-fade" dir="auto">Our Mission Is Different!</p>
      </div>

      <DialShapes />

      <div className="nx-dial">
        <span className="nx-dial-orbits" aria-hidden="true"><i /></span>
        <div className="nx-dial-face" aria-hidden="true">
          <span className="nx-dial-glow" />
          <span className="nx-dial-sweep" style={{ rotate: `${angle}deg` }} />
          <svg viewBox="0 0 200 200">
            <circle className="nx-dial-ring" cx="100" cy="100" r="99" pathLength="1" />
            <circle className="nx-dial-ticks" cx="100" cy="100" r="94" strokeWidth="3" strokeDasharray="0.5 9.343" strokeDashoffset="0.25" />
            <circle className="nx-dial-ticks nx-dial-ticks--major" cx="100" cy="100" r="93" strokeWidth="5" strokeDasharray="1.2 47.49" strokeDashoffset="0.6" />
            <circle className="nx-dial-inner" cx="100" cy="100" r="62" />
          </svg>
          <span className="nx-dial-hand" style={{ rotate: `${angle}deg` }}><i /></span>
        </div>

        {/* the face reads out whatever the hand points at */}
        <div className="nx-dial-core" aria-hidden="true">
          <div key={active} className="nx-dial-read">
            <span className="nx-dial-big">{pad2(active + 1)}</span>
            <strong>{current.text}</strong>
            <p>{current.desc}</p>
          </div>
        </div>

        {DIAL.map((cap, i) => (
          <div
            key={cap.text}
            className={i === active ? "nx-dial-label is-active" : "nx-dial-label"}
            data-side={cap.side}
            style={{ "--cos": cap.cos, "--sin": cap.sin, "--i": i } as React.CSSProperties}
            onMouseEnter={() => { hoverRef.current = true; select(i); }}
            onMouseLeave={() => { hoverRef.current = false; }}
            onClick={() => hold(i)}
          >
            <span className="nx-dial-n">{pad2(i + 1)}</span>
            <h3 dir="auto"><button type="button" onFocus={() => hold(i)}>{cap.text}</button></h3>
            <p className="nx-sr">{cap.desc}</p>
          </div>
        ))}
      </div>

      <p className="nx-dial-hint" aria-hidden="true">
        <b />Scanning ·
        <span className="nx-hint-fine">hover a capability to lock on</span>
        <span className="nx-hint-touch">tap a number to lock on</span>
      </p>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   HOME
═══════════════════════════════════════════════════════════════════ */
type BlogPreview = { id: string; slug: string; title: string; tags: string[]; excerpt: string | null; coverImage: string | null };

export default function HomeFocused({
  clients,
  posts,
  projectCovers,
}: {
  clients?:       { name: string; company: string | null; logo?: string | null }[];
  posts?:         BlogPreview[];
  projectCovers?: Record<string, string>;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia(root);

    mm.add(
      {
        motion:  "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 861px)",
        fine:    "(hover: hover) and (pointer: fine)",
      },
      (context) => {
        const { motion, desktop, fine } = (context.conditions ?? {}) as Record<string, boolean>;
        // Reduced motion: everything is already in place, nothing to stage
        if (!motion) return;
        const cleanups: (() => void)[] = [];

        // ── Hero — staged entrance, played once the loader lifts ───────
        const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
        intro
          .from(".nx-hero-eyebrow",       { y: 20, autoAlpha: 0, duration: 1 })
          .from(".tk-logo-hero .nox-l",   { y: 150, autoAlpha: 0, duration: 1.5, stagger: 0.12 }, 0.12)
          .from(".nx-hero-title .nx-w",   { yPercent: 120, duration: 1.2, stagger: 0.026 }, 0.7)
          .from(".nx-hero-ctas",          { y: 24, autoAlpha: 0, duration: 1.1 }, 1.05)
          .from(".nx-hero-foot",          { y: 14, autoAlpha: 0, duration: 1.2, ease: "power2.out" }, 1.2)
          .from(".tk-px-deco",            { autoAlpha: 0, scale: 0.3, duration: 0.7, stagger: 0.08, ease: "back.out(2.2)" }, 1.1);

        const waitStart = performance.now();
        const waitTimer = window.setInterval(() => {
          if (loaderActive() && performance.now() - waitStart < 9000) return;
          window.clearInterval(waitTimer);
          intro.play();
        }, 90);
        cleanups.push(() => window.clearInterval(waitTimer));

        // the logo stage sinks back as the page scrolls past it
        gsap.to(".nx-stage", {
          yPercent: 14, scale: 0.92, autoAlpha: 0.2, ease: "none",
          scrollTrigger: { trigger: ".nx-hero", start: "top top", end: "bottom top", scrub: true },
        });

        // spotlight + lit dot grid follow the pointer, and only show while it is
        // over the hero — at rest nothing glows behind the logo
        const hero = root.querySelector<HTMLElement>(".nx-hero");
        if (fine && hero) {
          let frame = 0, px = 0, py = 0;
          const onMove = (e: PointerEvent) => {
            const r = hero.getBoundingClientRect();
            px = e.clientX - r.left;
            py = e.clientY - r.top;
            if (frame) return;
            frame = requestAnimationFrame(() => {
              frame = 0;
              hero.style.setProperty("--mx", `${px}px`);
              hero.style.setProperty("--my", `${py}px`);
              hero.dataset.pointer = "on";
            });
          };
          const onLeave = () => {
            cancelAnimationFrame(frame);
            frame = 0;
            delete hero.dataset.pointer;
          };
          hero.addEventListener("pointermove", onMove);
          hero.addEventListener("pointerleave", onLeave);
          cleanups.push(() => {
            hero.removeEventListener("pointermove", onMove);
            hero.removeEventListener("pointerleave", onLeave);
            onLeave();
            hero.style.removeProperty("--mx");
            hero.style.removeProperty("--my");
          });
        }

        // ── Section headings rise word by word; eyebrows/ledes fade up ──
        gsap.utils.toArray<HTMLElement>(".nx-reveal").forEach((heading) => {
          gsap.from(heading.querySelectorAll(".nx-w"), {
            yPercent: 120, duration: 1.15, ease: "expo.out", stagger: 0.04,
            scrollTrigger: { trigger: heading, start: "top 86%", once: true },
          });
        });
        gsap.utils.toArray<HTMLElement>(".nx-fade").forEach((el) => {
          gsap.from(el, {
            y: 22, autoAlpha: 0, duration: 1, ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        // ── Projects — the green mask slides off to reveal each case ─────
        gsap.utils.toArray<HTMLElement>(".tk-proj-row").forEach((row) => {
          const card    = row.querySelector<HTMLElement>(".tk-proj-card");
          const mask    = row.querySelector<HTMLElement>(".tk-proj-mask");
          const image   = row.querySelector<HTMLElement>(".tk-proj-image");
          const details = row.querySelector<HTMLElement>(".tk-proj-details");
          const kicker  = row.querySelector<HTMLElement>(".tk-proj-kicker");
          if (!card || !mask || !image || !details || !kicker) return;

          if (!desktop) {
            gsap.from(card, {
              y: 60, autoAlpha: 0, duration: 1, ease: "power3.out",
              scrollTrigger: { trigger: row, start: "top 88%", once: true },
            });
            return;
          }

          gsap.set(card,    { autoAlpha: 0.18, y: 120, scale: 0.94 });
          gsap.set(image,   { xPercent: -12, scale: 1.2, filter: "saturate(0.72) contrast(1.18) brightness(0.56)" });
          gsap.set(mask,    { xPercent: 0, backgroundColor: "#46ae22" });
          gsap.set(details, { autoAlpha: 0, y: 28 });
          gsap.set(kicker,  { autoAlpha: 1, y: 0 });

          gsap.timeline({
            scrollTrigger: { trigger: row, start: "top 86%", end: "center 36%", scrub: 1 },
          })
            .to(card,    { autoAlpha: 1, y: 0, scale: 1, ease: "none" }, 0)
            .to(image,   { xPercent: 0, scale: 1, filter: "saturate(1) contrast(1) brightness(1)", ease: "none" }, 0.04)
            .to(mask,    { xPercent: 62, backgroundColor: "#0b160d", ease: "none" }, 0.16)
            .to(kicker,  { autoAlpha: 0, y: -18, ease: "none" }, 0.24)
            .to(details, { autoAlpha: 1, y: 0, duration: 0.2, ease: "none" }, 0.42);
        });

        gsap.fromTo(".tk-proj-more", { scale: 0.86, y: 28, autoAlpha: 0 }, {
          scale: 1.08, y: 0, autoAlpha: 1, ease: "none",
          scrollTrigger: { trigger: ".tk-proj-more-wrap", start: "top 90%", end: "bottom 62%", scrub: 0.8 },
        });

        // "View" cursor over the case studies
        const cursor = root.querySelector<HTMLElement>(".nx-cursor");
        if (fine && desktop && cursor) {
          gsap.set(cursor, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 1 });
          const xTo = gsap.quickTo(cursor, "x", { duration: 0.45, ease: "power3" });
          const yTo = gsap.quickTo(cursor, "y", { duration: 0.45, ease: "power3" });
          const follow = (e: PointerEvent) => { xTo(e.clientX); yTo(e.clientY); };
          const show = () => gsap.to(cursor, { scale: 1, duration: 0.5, ease: "back.out(1.7)", overwrite: "auto" });
          const hide = () => gsap.to(cursor, { scale: 0, duration: 0.3, ease: "power2.in", overwrite: "auto" });
          const cards = gsap.utils.toArray<HTMLElement>(".tk-proj-card");
          window.addEventListener("pointermove", follow);
          cards.forEach((card) => {
            card.addEventListener("pointerenter", show);
            card.addEventListener("pointerleave", hide);
          });
          cleanups.push(() => {
            window.removeEventListener("pointermove", follow);
            cards.forEach((card) => {
              card.removeEventListener("pointerenter", show);
              card.removeEventListener("pointerleave", hide);
            });
          });
        }

        // ── Services ─────────────────────────────────────────────────────
        gsap.from(".tk-svc-item", {
          y: 50, autoAlpha: 0, scale: 0.96, duration: 0.9, ease: "power3.out", stagger: 0.09,
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: ".nx-svc-grid", start: "top 80%", once: true },
        });

        // ── Musts — rows rise in, the outlined words fill as they pass ───
        gsap.utils.toArray<HTMLElement>(".tk-must-row").forEach((row) => {
          gsap.from(row, {
            y: 48, autoAlpha: 0, duration: 0.9, ease: "power3.out",
            clearProps: "transform,opacity,visibility",
            scrollTrigger: { trigger: row, start: "top 88%", once: true },
          });
        });
        gsap.utils.toArray<HTMLElement>(".tk-must-word").forEach((word) => {
          // fill sweeps in while the outline warms from grey to green
          gsap.fromTo(word, {
            backgroundSize:  "0% 100%",
            "--must-stroke": "rgba(255,255,255,0.4)",
          }, {
            backgroundSize:  "100% 100%",
            "--must-stroke": "rgba(70,209,42,0.95)",
            ease: "none",
            scrollTrigger: { trigger: word, start: "top 82%", end: "top 36%", scrub: 0.6 },
          });
        });

        // ── Contact section entrance ─────────────────────────────────────
        gsap.from(".tk-contact-home", {
          y: 90, autoAlpha: 0, duration: 1.1, ease: "power3.out",
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: ".tk-contact-home", start: "top 88%", once: true },
        });

        // ── Blog ─────────────────────────────────────────────────────────
        // Syne arrives after first paint and shifts every trigger below it
        document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});

        return () => cleanups.forEach((fn) => fn());
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} className="nx-home" style={{ background: TK.ink, color: TK.green, fontFamily: SANS, overflowX: "clip" }}>
      <style>{HOME_CSS}</style>
      <div className="nx-grain" aria-hidden="true" />

      <NoxNavbar active="home" overlay />

      {/* ════════════════ HERO ════════════════ */}
      <section className="nx-hero">
        <div className="nx-hero-bg" aria-hidden="true">
          <div className="nx-hero-dots" />
          <div className="nx-hero-dots nx-hero-dots--lit" />
          <div className="nx-hero-spot" />
        </div>

        <div className="nx-hero-px" aria-hidden="true">
          <PxTri  className="tk-px-deco nx-px" style={{ left: "7%",  top: "14%" }} />
          <PxTriR className="tk-px-deco nx-px" style={{ right: "9%", top: "24%", animationDelay: "-2.5s" }} />
          <PxPair className="tk-px-deco nx-px" style={{ left: "15%", bottom: "30%", animationDelay: "-4s" }} />
          <PxPair className="tk-px-deco nx-px" style={{ right: "17%", bottom: "27%", animationDelay: "-1.2s" }} />
        </div>

        <div className="nx-hero-inner">
          <p className="nx-hero-eyebrow">
            <span className="nx-pulse" aria-hidden="true" />
            Digital studio for founders &amp; growing teams
          </p>

          {/* NOX animated logo — the eye watches the cursor; nothing sits behind it */}
          <div className="nx-stage">
            <h1 className="tk-logo-hero nx-logo" aria-label="NOX">
              <NoxLogo height={200} />
            </h1>
          </div>

          <h2 className="nx-hero-title" dir="auto">
            <Words text="NOX DEVs" className="nx-accent" />{" "}
            <Words text="— Crafting High-Performance Websites, E-Commerce & Apps Built with Custom SEO" />
          </h2>

          <div className="nx-hero-ctas">
            <Link href="/en/focused/contact" className="nx-btn nx-btn--primary" onMouseMove={magnetMove} onMouseLeave={magnetLeave}>
              Let&apos;s Create
              <span className="nx-btn-ic" aria-hidden="true"><ArrowRight /><ArrowRight /></span>
            </Link>
            <Link href="/en/focused/work" className="nx-btn nx-btn--ghost" onMouseMove={magnetMove} onMouseLeave={magnetLeave}>
              View our work
            </Link>
          </div>
        </div>

        <div className="nx-hero-foot">
          <div className="nx-hero-meta" aria-hidden="true">
            <span className="nx-scroll-cue">Scroll<i /></span>
            <span>Est. 2022</span>
          </div>
          <div className="nx-ticker">
            <div className="nx-ticker-track">
              {[0, 1, 2, 3].map((copy) => {
                const line = SERVICE_LINE.map((service, i) => (
                  <React.Fragment key={service}>
                    {i > 0 && <span className="nx-sep"> - </span>}
                    {service}
                  </React.Fragment>
                ));
                return (
                  <div key={copy} className="nx-ticker-unit" aria-hidden={copy > 0 ? true : undefined}>
                    {copy === 0 ? <h3 className="nx-ticker-text">{line}</h3> : <span className="nx-ticker-text">{line}</span>}
                    <span className="nx-sep" aria-hidden="true">✦</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════ WHAT SETS US APART ════════════════ */}
      <MindsetSection />

      {/* ════════════════ PROJECTS ════════════════ */}
      <section className="tk-projects nx-section">
        <div className="nx-head">
          <p className="nx-eyebrow nx-fade">/ our work</p>
          <h2 className="nx-h2 nx-reveal" dir="auto">
            <Words text="Things we helped" />{" "}
            <Words text="bring to life." className="nx-accent" />
          </h2>
          <p className="nx-lede nx-fade" dir="auto">
            A few public projects from a wider list of websites, stores, systems, and digital tools we have built. Some work is private, some is under NDA, and some is quietly doing its job without asking for attention.
          </p>
        </div>

        <div className="nx-proj-list">
          {PROJECTS.map((p, i) => {
            const n = String(i + 1).padStart(2, "0");
            return (
              <Link key={p.slug} href={`/en/focused/work/${p.slug}`} className="tk-proj-row nx-proj-row">
                <div className="tk-proj-card nx-proj-card">
                  <ProjectVisual project={p} index={i} cover={projectCovers?.[p.slug]} />

                  {/* full-card mask — slides right to reveal the work, leaves a panel on the right */}
                  <div className="tk-proj-mask nx-proj-mask">
                    {/* shown before the reveal */}
                    <span className="tk-proj-kicker nx-proj-kicker" dir="auto">
                      <small>{n} / {p.category}</small>
                      <b>{p.name}</b>
                    </span>

                    {/* details: constrained to the 38% of the mask that stays in view */}
                    <div className="tk-proj-details nx-proj-details" dir="auto">
                      <span className="nx-proj-cat">{n} — {p.category}</span>
                      <strong className="nx-proj-name">{p.name}</strong>
                      <p className="nx-proj-desc">{p.description}</p>
                      <div>
                        <span className="nx-proj-label">What we did</span>
                        <div className="nx-chips">
                          {p.did.map((d) => <span key={d} className="nx-chip">{d}</span>)}
                        </div>
                      </div>
                      <div>
                        <span className="nx-proj-label">Built with</span>
                        <div className="nx-chips">
                          {p.tech.map((t) => <span key={t} className="nx-chip nx-chip--solid">{t}</span>)}
                        </div>
                      </div>
                      <span className="nx-proj-open">View project <ArrowUpRight size={12} /></span>
                    </div>
                  </div>

                  <Frame hover />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="tk-proj-more-wrap nx-more-wrap">
          <Link href="/en/focused/work" className="tk-proj-more nx-more">
            View more
            <span className="nx-more-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* ════════════════ SERVICES ════════════════ */}
      <section className="tk-services nx-section">
        <div className="nx-head">
          <p className="nx-eyebrow nx-fade">/ our capabilities</p>
          <h2 className="nx-h2 nx-reveal" dir="auto">
            <Words text="From Vision to Scalable" />{" "}
            <Words text="Digital Infrastructure" className="nx-accent" />
          </h2>
          <p className="nx-lede nx-fade" dir="auto">
            Websites, apps, stores, SEO, CRMs, booking systems — the service name matters less than the problem we are solving. Tell us what needs to work better, and we will help you choose the right path.
          </p>
        </div>

        <div className="nx-svc-grid">
          {SERVICES.map((s) => (
            <Link key={s.n} href={`/en/focused/services/${s.slug}`} className="tk-svc-item nx-svc" dir="auto" onMouseMove={trackSpot}>
              <div className="nx-svc-top">
                <span className="nx-svc-icon">{IC[s.icon]}</span>
                <span className="nx-svc-n">{s.n}</span>
              </div>
              <h3 className="nx-svc-title">{s.title}</h3>
              <p className="nx-svc-body">{s.body}</p>
              <span className="nx-svc-cta">View Service <span aria-hidden="true"><ArrowUpRight size={18} /></span></span>
            </Link>
          ))}
        </div>
      </section>

      {/* ════════════════ CLIENTS ════════════════ */}
      {clients && clients.length > 0 && (
        <section className="nx-clients">
          <div className="nx-clients-head">
            <span className="nx-eyebrow">Trusted by founders &amp; growing teams</span>
            <span className="nx-clients-line" aria-hidden="true" />
            <span className="nx-clients-count">{String(clients.length).padStart(2, "0")} clients</span>
          </div>
          <ClientCarousel clients={clients} />
        </section>
      )}

      <NoxMusts />
      <NoxContactHome />

      {/* ════════════════ BLOG ════════════════ */}
      {posts && posts.length > 0 && (
        <section className="tk-blog-home nx-section">
          <div className="nx-blog-head">
            <div>
              <p className="nx-eyebrow nx-fade">/ from the studio</p>
              <h2 className="nx-h2 nx-reveal" dir="auto">
                <Words text="Things we" />{" "}
                <Words text="think about." className="nx-accent" />
              </h2>
            </div>
            <Link href="/en/focused/blog" className="nx-link-arrow nx-fade">
              View all posts <ArrowRight size={16} />
            </Link>
          </div>

          <FocusedJournalCarousel posts={posts} />
        </section>
      )}

      <NoxFooter />

      <div className="nx-cursor" aria-hidden="true">View <ArrowUpRight size={12} /></div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   STYLES
═══════════════════════════════════════════════════════════════════ */
const GRAIN = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E";

const HOME_CSS = `
  .nx-home {
    --nx-hot:         #46d12a;
    --nx-green:       ${TK.green};
    --nx-ink:         ${TK.ink};
    --nx-paper:       ${TK.paper};
    --nx-muted:       color-mix(in srgb, var(--nx-paper) 62%, transparent);
    --nx-faint:       color-mix(in srgb, var(--nx-paper) 36%, transparent);
    --nx-line:        rgba(70,174,34,0.16);
    --nx-line-strong: rgba(70,174,34,0.34);
    --nx-pad:         clamp(1.25rem, 4vw, 3.5rem);
    --nx-ease:        cubic-bezier(0.22, 1, 0.36, 1);
    --nx-nav-h:       clamp(72px, 7vw, 88px); /* navbar height at rest */
    position: relative;
  }
  .nx-home ::selection { background: var(--nx-hot); color: #031000; }

  /* film grain over the whole canvas */
  .nx-grain {
    position: fixed;
    inset: 0;
    z-index: 90;
    pointer-events: none;
    opacity: 0.06;
    background-image: url("${GRAIN}");
  }

  /* ── shared type ─────────────────────────────────────────────── */
  .nx-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
    margin: 0 0 clamp(1rem, 1.6vw, 1.4rem);
    font-family: ${MONO};
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--nx-green);
  }
  .nx-eyebrow::before {
    content: "";
    width: 6px;
    height: 6px;
    flex-shrink: 0;
    background: var(--nx-hot);
    box-shadow: 0 0 12px rgba(70,209,42,0.8);
  }
  .nx-h2 {
    margin: 0;
    font-family: ${SANS};
    font-size: clamp(2.3rem, 5.6vw, 5.6rem);
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.028em;
    color: var(--nx-paper);
    text-wrap: balance;
  }
  .nx-accent { color: var(--nx-hot); }
  .nx-wm {
    display: inline-block;
    overflow: hidden;
    vertical-align: top;
    padding: 0.04em 0.06em 0.16em;
    margin: -0.04em -0.06em -0.16em;
  }
  .nx-w { display: inline-block; }
  .nx-section {
    position: relative;
    padding: clamp(5rem, 10vw, 10rem) var(--nx-pad);
    border-top: 1px solid var(--nx-line);
  }
  .nx-head {
    display: flex;
    flex-direction: column;
    align-items: center;
    max-width: 1200px;
    margin: 0 auto clamp(3rem, 6vw, 6rem);
    text-align: center;
  }
  .nx-lede {
    max-width: 60ch;
    margin: clamp(1.1rem, 2vw, 1.6rem) auto 0;
    font-size: clamp(0.95rem, 1.1vw, 1.1rem);
    line-height: 1.7;
    color: var(--nx-muted);
  }

  /* viewfinder corners */
  .nx-frame { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
  .nx-frame i {
    position: absolute;
    width: 22px;
    height: 22px;
    border: 0 solid var(--nx-hot);
    transition: transform 500ms var(--nx-ease), opacity 400ms ease;
  }
  .nx-frame i:nth-child(1) { left: 0;  top: 0;    border-left-width: 1.5px;  border-top-width: 1.5px; }
  .nx-frame i:nth-child(2) { right: 0; top: 0;    border-right-width: 1.5px; border-top-width: 1.5px; }
  .nx-frame i:nth-child(3) { left: 0;  bottom: 0; border-left-width: 1.5px;  border-bottom-width: 1.5px; }
  .nx-frame i:nth-child(4) { right: 0; bottom: 0; border-right-width: 1.5px; border-bottom-width: 1.5px; }
  .nx-frame--hover { inset: 12px; }
  .nx-frame--hover i { opacity: 0; }
  .nx-frame--hover i:nth-child(1) { transform: translate(-10px, -10px); }
  .nx-frame--hover i:nth-child(2) { transform: translate(10px, -10px); }
  .nx-frame--hover i:nth-child(3) { transform: translate(-10px, 10px); }
  .nx-frame--hover i:nth-child(4) { transform: translate(10px, 10px); }
  .nx-svc:hover .nx-frame--hover i,
  .nx-proj-card:hover .nx-frame--hover i { opacity: 1; transform: none; }

  /* ── HERO ────────────────────────────────────────────────────── */
  /* runs up under the overlay navbar, which stays transparent until the first scroll */
  .nx-hero {
    --mx: 50%;
    --my: 42%;
    position: relative;
    isolation: isolate;
    min-height: 100svh;
    padding-top: var(--nx-nav-h);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .nx-hero-bg { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
  .nx-hero-dots {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(circle at center, rgba(255,255,255,0.13) 1px, transparent 1.4px);
    background-size: 28px 28px;
    background-position: 50% 50%;
    -webkit-mask-image: radial-gradient(ellipse 64% 60% at 50% 46%, #000 18%, transparent 76%);
    mask-image: radial-gradient(ellipse 64% 60% at 50% 46%, #000 18%, transparent 76%);
  }
  .nx-hero-dots--lit {
    background-image: radial-gradient(circle at center, rgba(70,209,42,0.95) 1.1px, transparent 1.6px);
    -webkit-mask-image: radial-gradient(260px circle at var(--mx) var(--my), #000 0%, rgba(0,0,0,0.35) 45%, transparent 72%);
    mask-image: radial-gradient(260px circle at var(--mx) var(--my), #000 0%, rgba(0,0,0,0.35) 45%, transparent 72%);
  }
  .nx-hero-spot {
    position: absolute;
    inset: 0;
    background: radial-gradient(680px circle at var(--mx) var(--my), rgba(70,209,42,0.1), transparent 60%);
  }
  .nx-hero-dots--lit,
  .nx-hero-spot { opacity: 0; transition: opacity 600ms ease; }
  .nx-hero[data-pointer] .nx-hero-dots--lit,
  .nx-hero[data-pointer] .nx-hero-spot { opacity: 1; }
  /* pixel decorations stay placed within the area below the navbar */
  .nx-hero-px { position: absolute; inset: var(--nx-nav-h) 0 0; pointer-events: none; }
  .nx-px { z-index: 1; animation: nx-float 7s ease-in-out infinite; }
  @keyframes nx-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -12px; } }

  .nx-hero-inner {
    position: relative;
    z-index: 2;
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: clamp(2rem, 5vh, 4rem) var(--nx-pad) clamp(1.5rem, 4vh, 3rem);
    text-align: center;
  }
  .nx-hero-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 0.7rem;
    margin: 0;
    padding: 0.55rem 1rem 0.55rem 0.85rem;
    border-radius: 999px;
    border: 1px solid var(--nx-line-strong);
    background: rgba(70,209,42,0.05);
    font-family: ${MONO};
    font-size: 0.68rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: color-mix(in srgb, var(--nx-paper) 80%, transparent);
  }
  .nx-pulse {
    position: relative;
    width: 7px;
    height: 7px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--nx-hot);
    box-shadow: 0 0 10px var(--nx-hot);
  }
  .nx-pulse::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 1px solid var(--nx-hot);
    animation: nx-ping 2.4s var(--nx-ease) infinite;
  }
  @keyframes nx-ping { 0% { transform: scale(1); opacity: 0.9; } 80%, 100% { transform: scale(3.2); opacity: 0; } }

  /* logo stage — the wordmark sits straight on the page background */
  .nx-stage {
    position: relative;
    width: clamp(280px, min(88vw, calc((100svh - 460px) * 3.4)), 1000px);
    margin: clamp(1.6rem, 4vh, 2.8rem) 0 clamp(1.8rem, 4.5vh, 3.2rem);
  }
  .nx-logo { position: relative; margin: 0; line-height: 0; }
  .nx-logo svg { width: 100% !important; height: auto !important; overflow: visible; }

  .nx-hero-title {
    max-width: 34em;
    margin: 0 auto clamp(1.8rem, 4vh, 2.6rem);
    font-family: ${SANS};
    font-size: clamp(1.05rem, 1.9vw, 1.85rem);
    font-weight: 500;
    line-height: 1.32;
    letter-spacing: -0.01em;
    color: var(--nx-paper);
    text-wrap: balance;
  }
  .nx-hero-ctas { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.8rem; }
  .nx-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.9rem;
    height: 58px;
    border-radius: 999px;
    font-family: ${SANS};
    font-size: 0.95rem;
    font-weight: 700;
    letter-spacing: 0.01em;
    white-space: nowrap;
    text-decoration: none;
    transition: transform 500ms var(--nx-ease), background-color 300ms ease, color 300ms ease, border-color 300ms ease, box-shadow 500ms ease;
  }
  .nx-btn--primary {
    padding: 0 6px 0 1.7rem;
    background: var(--nx-hot);
    color: #031000;
    box-shadow: 0 14px 44px -14px rgba(70,209,42,0.75), inset 0 1px 0 rgba(255,255,255,0.35);
  }
  .nx-btn--primary:hover { box-shadow: 0 18px 60px -12px rgba(70,209,42,0.95), inset 0 1px 0 rgba(255,255,255,0.35); }
  .nx-btn-ic {
    position: relative;
    width: 46px;
    height: 46px;
    overflow: hidden;
    border-radius: 50%;
    background: #031000;
    color: var(--nx-hot);
  }
  .nx-btn-ic svg {
    position: absolute;
    left: 50%;
    top: 50%;
    margin: -9px 0 0 -9px;
    transition: transform 550ms var(--nx-ease);
  }
  .nx-btn-ic svg + svg { transform: translateX(-160%); }
  .nx-btn:hover .nx-btn-ic svg:first-child { transform: translateX(160%); }
  .nx-btn:hover .nx-btn-ic svg + svg { transform: none; }
  [dir="rtl"] .nx-btn-ic { scale: -1 1; }
  .nx-btn--ghost {
    padding: 0 1.7rem;
    color: var(--nx-paper);
    border: 1px solid color-mix(in srgb, var(--nx-paper) 22%, transparent);
    background: color-mix(in srgb, var(--nx-ink) 50%, transparent);
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
  }
  .nx-btn--ghost:hover { color: var(--nx-hot); border-color: rgba(70,209,42,0.6); }

  .nx-hero-foot { position: relative; z-index: 2; }
  .nx-hero-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 var(--nx-pad) 1rem;
    font-family: ${MONO};
    font-size: 0.64rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--nx-faint);
  }
  .nx-scroll-cue { display: inline-flex; align-items: center; gap: 0.8rem; }
  .nx-scroll-cue i {
    position: relative;
    width: 48px;
    height: 1px;
    overflow: hidden;
    background: var(--nx-line-strong);
  }
  .nx-scroll-cue i::after {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--nx-hot);
    animation: nx-cue 2.6s var(--nx-ease) infinite;
  }
  @keyframes nx-cue { 0% { transform: translateX(-100%); } 55%, 100% { transform: translateX(100%); } }
  .nx-ticker {
    overflow: hidden;
    padding: 1.15rem 0;
    border-top: 1px solid var(--nx-line);
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
    mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
  }
  .nx-ticker-track { display: flex; width: max-content; animation: nx-marquee 90s linear infinite; }
  .nx-ticker:hover .nx-ticker-track { animation-play-state: paused; }
  .nx-ticker-unit { display: flex; align-items: center; flex-shrink: 0; }
  .nx-ticker-text {
    margin: 0;
    white-space: nowrap;
    font-family: ${MONO};
    font-size: 0.76rem;
    font-weight: 400;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--nx-muted);
  }
  .nx-sep { padding: 0 1.3rem; color: var(--nx-hot); }
  @keyframes nx-marquee { to { transform: translateX(-50%); } }

  /* ── MINDSET — a capability dial: twelve markings, one sweeping hand ─ */
  .nx-wsua {
    position: relative;
    padding: clamp(5rem, 10vw, 9rem) var(--nx-pad) clamp(3.5rem, 7vw, 6rem);
    border-top: 1px solid var(--nx-line);
    overflow: hidden;
  }
  .nx-wsua-head {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .nx-wsua-sub {
    margin: clamp(0.9rem, 1.5vw, 1.3rem) 0 0;
    font-family: ${MONO};
    font-size: 0.76rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--nx-hot);
  }
  .nx-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  .nx-dial {
    --r: clamp(170px, 15.5vw, 225px);
    --R: calc(var(--r) + 44px);
    position: relative;
    width: min(1180px, 100%);
    height: calc(2 * var(--R) + 110px);
    margin: clamp(1.5rem, 3vw, 2.5rem) auto 0;
  }
  /* faint sensor grid behind the dial */
  .nx-dial::before {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image:
      linear-gradient(var(--nx-line) 1px, transparent 1px),
      linear-gradient(90deg, var(--nx-line) 1px, transparent 1px);
    background-size: 64px 64px;
    background-position: center;
    -webkit-mask-image: radial-gradient(circle at 50% 50%, #000 15%, transparent 62%);
    mask-image: radial-gradient(circle at 50% 50%, #000 15%, transparent 62%);
  }
  .nx-dial-face {
    position: absolute;
    left: 50%;
    top: 50%;
    width: calc(2 * var(--r));
    aspect-ratio: 1;
    translate: -50% -50%;
    border-radius: 50%;
  }
  .nx-dial-face svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; color: var(--nx-hot); }
  .nx-dial-glow {
    position: absolute;
    inset: 8%;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(70,209,42,0.13), rgba(70,209,42,0.03) 55%, transparent 72%);
  }
  .nx-dial-ring {
    fill: none;
    stroke: currentColor;
    stroke-width: 0.6;
    opacity: 0.7;
    stroke-dasharray: 1;
    stroke-dashoffset: 0;
    transition: stroke-dashoffset 1800ms var(--nx-ease);
  }
  .nx-dial-ticks {
    fill: none;
    stroke: currentColor;
    opacity: 0.4;
    transition: opacity 900ms ease 400ms;
  }
  .nx-dial-ticks--major { opacity: 0.9; }
  .nx-dial-inner { fill: none; stroke: var(--nx-line-strong); stroke-width: 0.5; stroke-dasharray: 2 3; }
  /* armed for the entrance: undrawn until the dial scrolls into view */
  .nx-wsua[data-on="false"] .nx-dial-ring { stroke-dashoffset: 1; }
  .nx-wsua[data-on="false"] .nx-dial-ticks { opacity: 0; }

  /* radar wedge trailing the hand */
  .nx-dial-sweep {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: conic-gradient(from -60deg, transparent 0deg, rgba(70,209,42,0.14) 56deg, rgba(70,209,42,0.3) 60deg, transparent 60.4deg);
    -webkit-mask-image: radial-gradient(circle, transparent 30%, #000 72%);
    mask-image: radial-gradient(circle, transparent 30%, #000 72%);
    transition: rotate 900ms var(--nx-ease), opacity 800ms ease;
  }
  .nx-dial-hand {
    position: absolute;
    left: 50%;
    top: 50%;
    z-index: 2;
    width: 0;
    height: 0;
    transition: rotate 900ms var(--nx-ease), opacity 800ms ease;
  }
  .nx-dial-hand i {
    position: absolute;
    left: -1px;
    bottom: 0;
    width: 2px;
    height: var(--r);
    background: linear-gradient(to top, rgba(70,209,42,0) 50%, var(--nx-hot));
  }
  .nx-dial-hand i::after {
    content: "";
    position: absolute;
    left: 50%;
    top: -6px;
    width: 12px;
    height: 12px;
    margin-left: -6px;
    border-radius: 50%;
    background: var(--nx-hot);
    box-shadow: 0 0 16px var(--nx-hot), 0 0 0 5px rgba(70,209,42,0.18);
  }
  .nx-wsua[data-on="false"] .nx-dial-hand,
  .nx-wsua[data-on="false"] .nx-dial-sweep { opacity: 0; }

  /* readout in the middle of the face */
  .nx-dial-core {
    position: absolute;
    left: 50%;
    top: 50%;
    z-index: 3;
    width: calc(var(--r) * 1.3);
    translate: -50% -50%;
    text-align: center;
    pointer-events: none;
  }
  .nx-dial-read { animation: nx-read-in 650ms var(--nx-ease); }
  @keyframes nx-read-in { from { opacity: 0; transform: translateY(12px); filter: blur(6px); } }
  .nx-dial-big {
    display: block;
    font-family: ${DISPLAY};
    font-size: calc(var(--r) * 0.42);
    font-style: italic;
    font-weight: 800;
    line-height: 0.9;
    color: transparent;
    -webkit-text-stroke: 1px rgba(70,209,42,0.5);
  }
  .nx-dial-read strong {
    display: block;
    margin: 0.4rem 0 0.55rem;
    font-family: ${SANS};
    font-size: calc(var(--r) * 0.105);
    font-weight: 700;
    letter-spacing: -0.01em;
    color: var(--nx-hot);
  }
  .nx-dial-read p {
    max-width: 30ch;
    margin: 0 auto;
    font-size: clamp(0.78rem, 0.85vw, 0.9rem);
    line-height: 1.5;
    color: var(--nx-muted);
  }

  /* the twelve markings, placed around the ring */
  .nx-dial-label {
    position: absolute;
    left: calc(50% + var(--cos) * var(--R));
    top: calc(50% + var(--sin) * var(--R));
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 0.6rem;
    white-space: nowrap;
    translate: calc(-50% + var(--cos) * 50%) calc(-50% + var(--sin) * 50%);
    transition:
      opacity 600ms ease calc(var(--i) * 70ms + 300ms),
      transform 800ms var(--nx-ease) calc(var(--i) * 70ms + 300ms);
    cursor: pointer;
  }
  .nx-dial-label[data-side="l"] { flex-direction: row-reverse; }
  .nx-dial-label[data-side="t"] { flex-direction: column-reverse; gap: 0.3rem; }
  .nx-dial-label[data-side="b"] { flex-direction: column; gap: 0.3rem; }
  .nx-wsua[data-on="false"] .nx-dial-label { opacity: 0; transform: scale(0.9); }
  .nx-dial-n {
    font-family: ${MONO};
    font-size: 0.66rem;
    letter-spacing: 0.14em;
    color: var(--nx-faint);
    transition: color 300ms ease;
  }
  .nx-dial-label h3 { margin: 0; font: inherit; }
  .nx-dial-label button {
    padding: 0.25rem 0.1rem;
    border: 0;
    background: none;
    cursor: pointer;
    font-family: ${SANS};
    font-size: clamp(0.9rem, 1.05vw, 1.1rem);
    font-weight: 600;
    letter-spacing: -0.01em;
    color: color-mix(in srgb, var(--nx-paper) 58%, transparent);
    transition: color 300ms ease, text-shadow 300ms ease;
  }
  .nx-dial-label:hover button,
  .nx-dial-label button:focus-visible { color: var(--nx-paper); outline: none; }
  .nx-dial-label.is-active .nx-dial-n { color: var(--nx-hot); }
  .nx-dial-label.is-active button { color: var(--nx-hot); text-shadow: 0 0 24px rgba(70,209,42,0.45); }

  .nx-dial-hint {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.55rem;
    margin: 1.4rem 0 0;
    font-family: ${MONO};
    font-size: 0.62rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--nx-faint);
  }
  .nx-dial-hint b {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--nx-hot);
    box-shadow: 0 0 8px var(--nx-hot);
    animation: nx-blink 1.1s steps(2, jump-none) infinite;
  }
  @keyframes nx-blink { 50% { opacity: 0.2; } }
  .nx-hint-touch { display: none; }
  @media (hover: none), (pointer: coarse) {
    .nx-hint-fine { display: none; }
    .nx-hint-touch { display: inline; }
  }

  /* a faint orbit round the dial — masked so only its sides show */
  .nx-dial-orbits {
    position: absolute;
    left: 50%;
    top: 50%;
    width: calc(2 * var(--R) + 340px);
    aspect-ratio: 1;
    translate: -50% -50%;
    pointer-events: none;
    -webkit-mask-image: linear-gradient(to bottom, transparent 18%, #000 38%, #000 62%, transparent 82%);
    mask-image: linear-gradient(to bottom, transparent 18%, #000 38%, #000 62%, transparent 82%);
  }
  .nx-dial-orbits i {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 1px dashed rgba(70,209,42,0.3);
    animation: nx-ds-spin 90s linear infinite;
  }
  .nx-dial-orbits i::before,
  .nx-dial-orbits i::after {
    content: "";
    position: absolute;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--nx-hot);
    box-shadow: 0 0 12px var(--nx-hot);
  }
  .nx-dial-orbits i::before { right: -4px; top: 50%; margin-top: -4px; }
  .nx-dial-orbits i::after  { left: -4px; top: 50%; margin-top: -4px; }

  /* clockwork either side of the dial */
  .nx-ds {
    --ds-l: clamp(24px, 3vw, 70px);
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }
  .nx-ds-shape { position: absolute; color: var(--nx-hot); }
  .nx-ds-shape svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .nx-ds-gear--big   { left: var(--ds-l); top: 44%; width: 130px; aspect-ratio: 1; opacity: 0.55; }
  .nx-ds-gear--small { left: calc(var(--ds-l) + 96px); top: calc(44% + 84px); width: 84px; aspect-ratio: 1; opacity: 0.75; }
  .nx-ds-gear--big svg   { animation: nx-ds-spin 42s linear infinite; }
  .nx-ds-gear--small svg { animation: nx-ds-spin 27s linear infinite reverse; }
  .nx-ds-plus { left: calc(var(--ds-l) + 40px); top: 66%; width: 34px; aspect-ratio: 1; opacity: 0.7; }
  .nx-ds-plus svg { animation: nx-ds-spin 16s linear infinite; }
  .nx-ds-dots {
    left: calc(var(--ds-l) - 8px);
    bottom: 7%;
    width: 112px;
    aspect-ratio: 1;
    opacity: 0.45;
    background-image: radial-gradient(circle, var(--nx-hot) 1.4px, transparent 1.8px);
    background-size: 20px 20px;
  }
  .nx-ds-pixels { left: calc(var(--ds-l) + 150px); top: 37%; width: 36px; height: 36px; }
  .nx-ds-pixels i { position: absolute; width: 12px; height: 12px; background: var(--nx-green); }
  .nx-ds-pixels i:nth-child(2) { left: 12px; top: 12px; }
  .nx-ds-pixels i:nth-child(3) { left: 24px; top: 24px; }

  .nx-ds-pendulum { right: calc(var(--ds-l) + 46px); top: 30%; width: 40px; height: 230px; }
  .nx-ds-pendulum::before {
    content: "";
    position: absolute;
    left: 50%;
    top: -4px;
    width: 8px;
    height: 8px;
    margin-left: -4px;
    border-radius: 50%;
    background: var(--nx-hot);
  }
  .nx-ds-pendulum > span {
    position: absolute;
    left: 50%;
    top: 0;
    width: 0;
    height: 100%;
    transform-origin: 0 0;
    animation: nx-ds-swing 1.8s ease-in-out infinite alternate;
  }
  .nx-ds-rod {
    position: absolute;
    left: -0.75px;
    top: 0;
    width: 1.5px;
    height: calc(100% - 26px);
    background: linear-gradient(to bottom, rgba(70,209,42,0.15), var(--nx-hot));
  }
  .nx-ds-bob {
    position: absolute;
    left: -13px;
    bottom: 0;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 1.5px solid var(--nx-hot);
    box-shadow: 0 0 18px rgba(70,209,42,0.45);
  }
  .nx-ds-bob::after { content: ""; position: absolute; inset: 7px; border-radius: 50%; background: var(--nx-hot); }
  .nx-ds-tri { right: calc(var(--ds-l) + 8px); top: 72%; width: 64px; aspect-ratio: 100 / 90; opacity: 0.6; }
  .nx-ds-tri svg { animation: nx-ds-spin 34s linear infinite reverse; }
  .nx-ds-dot {
    right: calc(var(--ds-l) + 170px);
    top: 44%;
    width: 12px;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--nx-hot);
    box-shadow: 0 0 20px rgba(70,209,42,0.8);
    animation: nx-ds-float 6s ease-in-out infinite;
  }
  .nx-ds-pulse { right: calc(var(--ds-l) + 150px); bottom: 11%; width: 74px; aspect-ratio: 1; }
  .nx-ds-pulse i {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 1.5px solid var(--nx-hot);
    animation: nx-ds-pulse 3s ease-out infinite;
  }
  .nx-ds-pulse i:nth-child(2) { animation-delay: 1s; }
  .nx-ds-pulse i:nth-child(3) { animation-delay: 2s; }
  @keyframes nx-ds-spin  { to { rotate: 360deg; } }
  @keyframes nx-ds-swing { from { rotate: -14deg; } to { rotate: 14deg; } }
  @keyframes nx-ds-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
  @keyframes nx-ds-pulse { 0% { transform: scale(0.25); opacity: 0.9; } 100% { transform: scale(1); opacity: 0; } }

  /* the side parts need room beside the dial's labels */
  @media (max-width: 1240px) {
    .nx-ds, .nx-dial-orbits { display: none; }
  }
  /* narrower screens: the markings show their numbers, the face does the talking */
  @media (max-width: 1000px) {
    .nx-dial { --r: min(33vw, 170px); --R: calc(var(--r) + 26px); height: calc(2 * var(--R) + 70px); }
    .nx-dial-label,
    .nx-dial-label[data-side] { flex-direction: row; }
    .nx-dial-label h3 {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    .nx-dial-n { padding: 0.4rem; font-size: 0.72rem; color: var(--nx-muted); }
    .nx-dial-big { font-size: calc(var(--r) * 0.36); }
    .nx-dial-read strong { font-size: clamp(0.95rem, 4vw, 1.2rem); }
    .nx-dial-read p { max-width: 23ch; font-size: clamp(0.72rem, 3vw, 0.85rem); }
    .nx-dial-hint { flex-wrap: wrap; padding: 0 1.5rem; text-align: center; }
  }

  /* ── PROJECTS ────────────────────────────────────────────────── */
  .nx-proj-list { display: flex; flex-direction: column; gap: clamp(2.5rem, 5vw, 5rem); }
  .nx-proj-row {
    min-height: clamp(520px, 82vh, 760px);
    display: flex;
    align-items: center;
    justify-content: center;
    text-decoration: none;
  }
  .nx-proj-card {
    position: sticky;
    top: clamp(4.5rem, 12vh, 8rem);
    width: min(1180px, 100%);
    min-height: clamp(560px, 62vh, 680px);
    aspect-ratio: 16 / 8.5;
    overflow: hidden;
    isolation: isolate;
    background: #030503;
    border: 1px solid var(--nx-line);
    border-radius: 22px;
    will-change: transform, opacity;
  }
  @media (hover: hover) and (pointer: fine) {
    .nx-proj-card { cursor: none; }
  }
  .nx-proj-visual {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 62%;
    overflow: hidden;
    will-change: transform, filter;
  }
  .nx-proj-art {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(90% 80% at 12% 110%, rgba(70,209,42,0.24), transparent 60%),
      radial-gradient(60% 60% at 92% -5%, rgba(70,209,42,0.1), transparent 60%),
      linear-gradient(160deg, #07130a 0%, #020402 70%);
  }
  .nx-proj-art::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(70,174,34,0.1) 1px, transparent 1px),
      linear-gradient(90deg, rgba(70,174,34,0.1) 1px, transparent 1px);
    background-size: 56px 56px;
    -webkit-mask-image: linear-gradient(180deg, #000, transparent 92%);
    mask-image: linear-gradient(180deg, #000, transparent 92%);
  }
  .nx-proj-art-cat {
    position: absolute;
    left: 6%;
    top: 8%;
    padding: 0.4rem 0.7rem;
    border: 1px solid var(--nx-line-strong);
    background: rgba(0,0,0,0.35);
    font-family: ${MONO};
    font-size: 0.73rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--nx-hot);
  }
  .nx-proj-art-n {
    position: absolute;
    right: 6%;
    top: 5%;
    font-family: ${DISPLAY};
    font-size: clamp(4rem, 11vw, 11rem);
    font-style: italic;
    font-weight: 800;
    line-height: 0.85;
    color: transparent;
    -webkit-text-stroke: 1px rgba(70,209,42,0.4);
  }
  .nx-proj-art-name {
    position: absolute;
    left: 6%;
    right: 6%;
    bottom: 8%;
    font-family: ${DISPLAY};
    font-size: clamp(2.4rem, 5.6vw, 5.8rem);
    font-style: italic;
    font-weight: 800;
    line-height: 0.9;
    letter-spacing: -0.035em;
    color: transparent;
    -webkit-text-stroke: 1px color-mix(in srgb, var(--nx-paper) 30%, transparent);
  }
  .nx-proj-media {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity 900ms ease;
  }
  .nx-proj-media[data-ready="true"] { opacity: 1; }
  .nx-proj-mask {
    position: absolute;
    inset: 0;
    z-index: 2;
    overflow: hidden;
    background: #0b160d;
    will-change: transform, background-color;
  }
  .nx-proj-kicker {
    position: absolute;
    left: clamp(1.3rem, 3vw, 3.2rem);
    right: clamp(1.3rem, 3vw, 3.2rem);
    bottom: clamp(1.3rem, 3vw, 3.2rem);
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    color: #062100;
  }
  .nx-proj-kicker small {
    font-family: ${MONO};
    font-size: 0.72rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    opacity: 0.75;
  }
  .nx-proj-kicker b {
    font-family: ${SANS};
    font-size: clamp(3rem, 8vw, 8.5rem);
    font-weight: 800;
    line-height: 0.86;
    letter-spacing: -0.04em;
  }
  .nx-proj-details {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 38%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: clamp(0.8rem, 1.2vw, 1.2rem);
    overflow: hidden;
    padding: clamp(1.4rem, 2.6vw, 2.6rem) clamp(1.1rem, 2.2vw, 2.2rem);
    color: #fff;
  }
  .nx-proj-cat {
    font-family: ${MONO};
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: #9dcc8f;
  }
  .nx-proj-name {
    display: block;
    font-family: ${SANS};
    font-size: clamp(2rem, 3.4vw, 3.5rem);
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: -0.02em;
    color: #fff;
  }
  .nx-proj-desc {
    margin: 0;
    font-size: clamp(0.9rem, 1.05vw, 1rem);
    line-height: 1.75;
    color: #c6cfc4;
  }
  .nx-proj-label {
    display: block;
    margin-bottom: 0.45rem;
    font-family: ${MONO};
    font-size: 0.67rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #a4b0a1;
  }
  .nx-chips { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .nx-chip {
    padding: 0.35rem 0.65rem;
    border-radius: 6px;
    border: 1px solid rgba(70,212,42,0.45);
    background: rgba(70,174,34,0.14);
    font-size: 0.72rem;
    font-weight: 500;
    color: #8dff6a;
  }
  .nx-chip--solid { border-color: rgba(255,255,255,0.13); background: rgba(255,255,255,0.055); color: #d8dfd6; }
  .nx-proj-open {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    margin-top: 0.4rem;
    padding-top: 1rem;
    border-top: 1px solid rgba(255,255,255,0.12);
    justify-content: space-between;
    font-family: ${MONO};
    font-size: 0.73rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--nx-hot);
  }
  .nx-proj-open svg { transition: transform 400ms var(--nx-ease); }
  .nx-proj-card:hover .nx-proj-open svg { transform: translate(2px, -2px); }
  .nx-proj-card .nx-frame--hover { inset: 16px; }

  .nx-more-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: clamp(8rem, 16vw, 14rem);
    margin-top: clamp(3rem, 5vw, 5rem);
  }
  .nx-more {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: clamp(0.5rem, 1vw, 1rem);
    padding: 0.2em 0;
    font-family: ${SANS};
    font-size: clamp(1.9rem, 4.4vw, 5.2rem);
    font-weight: 700;
    line-height: 0.95;
    color: var(--nx-paper);
    text-decoration: none;
    transition: color 350ms ease;
  }
  .nx-more::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background: var(--nx-hot);
    transform: scaleX(0);
    transform-origin: right center;
    transition: transform 700ms var(--nx-ease);
  }
  .nx-more:hover { color: var(--nx-hot); }
  .nx-more:hover::after { transform: scaleX(1); transform-origin: left center; }
  .nx-more-arrow { display: inline-block; transition: transform 500ms var(--nx-ease); }
  .nx-more:hover .nx-more-arrow { transform: translateX(0.25em); }

  /* ── SERVICES ────────────────────────────────────────────────── */
  .nx-svc-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: clamp(0.75rem, 1.2vw, 1.2rem);
    max-width: 1400px;
    margin: 0 auto;
  }
  .nx-svc {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    min-height: clamp(300px, 27vw, 380px);
    padding: clamp(1.6rem, 2.6vw, 2.6rem);
    overflow: hidden;
    border: 1px solid color-mix(in srgb, var(--nx-paper) 12%, transparent);
    border-radius: 16px;
    background: linear-gradient(145deg, #111510, #080a08 75%);
    text-decoration: none;
    /* hover lift uses translate — transform belongs to the GSAP entrance */
    transition: border-color 400ms ease, translate 500ms var(--nx-ease), box-shadow 500ms ease;
  }
  .nx-svc::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    opacity: 0;
    background: radial-gradient(380px circle at var(--x, 50%) var(--y, 0%), rgba(70,209,42,0.09), transparent 60%);
    transition: opacity 400ms ease;
  }
  .nx-svc:is(:hover, :focus-visible) {
    translate: 0 -5px;
    border-color: rgba(70,209,42,0.42);
    box-shadow: 0 20px 45px -24px rgba(0,0,0,0.8);
  }
  .nx-svc:is(:hover, :focus-visible)::before { opacity: 1; }
  .nx-svc-top { display: flex; align-items: flex-start; justify-content: space-between; }
  .nx-svc-icon {
    width: 54px;
    height: 54px;
    display: grid;
    place-items: center;
    border: 1px solid rgba(70,209,42,0.2);
    border-radius: 14px;
    background: rgba(70,174,34,0.06);
    color: var(--nx-green);
    transition: background-color 400ms ease, color 400ms ease, border-color 400ms ease, box-shadow 400ms ease;
  }
  .nx-svc-icon svg { width: 28px; height: 28px; }
  .nx-svc:is(:hover, :focus-visible) .nx-svc-icon {
    background: var(--nx-hot);
    border-color: var(--nx-hot);
    color: #031000;
    box-shadow: 0 4px 20px rgba(70,209,42,0.12);
  }
  .nx-svc-n {
    font-family: ${MONO};
    font-size: 0.72rem;
    letter-spacing: 0.16em;
    color: var(--nx-faint);
  }
  .nx-svc-title {
    margin: 0 0 1rem;
    padding-top: 2rem;
    font-family: ${SANS};
    font-size: clamp(1.35rem, 2.1vw, 2.2rem);
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.015em;
    color: var(--nx-paper);
  }
  .nx-svc-body {
    margin: 0 0 1.7rem;
    font-size: clamp(0.82rem, 0.92vw, 0.95rem);
    line-height: 1.62;
    color: var(--nx-muted);
  }
  .nx-svc-cta {
    margin-top: auto;
    padding-top: 1.15rem;
    border-top: 1px solid color-mix(in srgb, var(--nx-paper) 10%, transparent);
    justify-content: space-between;
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    font-family: ${MONO};
    font-size: 0.68rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--nx-green);
    transition: color 300ms ease;
  }
  .nx-svc-cta svg { transition: transform 350ms var(--nx-ease); }
  .nx-svc:is(:hover, :focus-visible) .nx-svc-cta { color: var(--nx-hot); }
  .nx-svc:is(:hover, :focus-visible) .nx-svc-cta svg { transform: translate(3px, -3px); }
  .nx-svc:focus-visible { outline: 2px solid var(--nx-hot); outline-offset: 4px; }
  @media (prefers-reduced-motion: reduce) {
    .nx-svc, .nx-svc::before, .nx-svc-icon, .nx-svc-cta, .nx-svc-cta svg { transition: none; }
    .nx-svc:is(:hover, :focus-visible) { translate: none; }
    .nx-svc:is(:hover, :focus-visible) .nx-svc-cta svg { transform: none; }
  }

  /* ── CLIENTS ─────────────────────────────────────────────────── */
  .nx-clients { border-top: 1px solid var(--nx-line); border-bottom: 1px solid var(--nx-line); }
  .nx-clients-head {
    display: flex;
    align-items: center;
    gap: 1.2rem;
    padding: clamp(1.4rem, 2.2vw, 2.2rem) var(--nx-pad);
    border-bottom: 1px solid color-mix(in srgb, var(--nx-paper) 6%, transparent);
  }
  .nx-clients-head .nx-eyebrow { flex-shrink: 0; margin: 0; }
  .nx-clients-line { flex: 1; height: 1px; background: linear-gradient(90deg, var(--nx-line-strong), transparent); }
  .nx-clients-count {
    flex-shrink: 0;
    font-family: ${MONO};
    font-size: 0.66rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--nx-faint);
  }

  /* ── BLOG ────────────────────────────────────────────────────── */
  .nx-blog-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1.5rem;
    margin-bottom: clamp(2.5rem, 5vw, 5rem);
  }
  .nx-link-arrow {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.7rem 1.2rem;
    border-radius: 999px;
    border: 1px solid var(--nx-line-strong);
    font-family: ${MONO};
    font-size: 0.7rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--nx-green);
    text-decoration: none;
    transition: color 300ms ease, border-color 300ms ease, background-color 300ms ease;
  }
  .nx-link-arrow svg { transition: transform 450ms var(--nx-ease); }
  .nx-link-arrow:hover { color: #031000; border-color: var(--nx-hot); background: var(--nx-hot); }
  .nx-link-arrow:hover svg { transform: translateX(3px); }
  .nx-blog-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(1rem, 1.8vw, 2rem); }
  .nx-post { display: flex; flex-direction: column; text-decoration: none; }
  .nx-post-thumb {
    position: relative;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    margin-bottom: 1.2rem;
    border: 1px solid var(--nx-line);
    background: #040704;
  }
  .nx-post-thumb img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: saturate(0.85) brightness(0.82);
    transition: transform 900ms var(--nx-ease), filter 600ms ease;
  }
  .nx-post:hover .nx-post-thumb img { transform: scale(1.06); filter: saturate(1) brightness(1); }
  .nx-post-art {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    background:
      radial-gradient(80% 70% at 20% 100%, rgba(70,209,42,0.22), transparent 60%),
      linear-gradient(160deg, #07130a, #020402 70%);
  }
  .nx-post-art::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(70,174,34,0.1) 1px, transparent 1px),
      linear-gradient(90deg, rgba(70,174,34,0.1) 1px, transparent 1px);
    background-size: 40px 40px;
    -webkit-mask-image: radial-gradient(ellipse at center, #000 20%, transparent 75%);
    mask-image: radial-gradient(ellipse at center, #000 20%, transparent 75%);
  }
  .nx-post-art span {
    position: relative;
    font-family: ${DISPLAY};
    font-size: clamp(3rem, 6vw, 6rem);
    font-style: italic;
    font-weight: 800;
    letter-spacing: -0.04em;
    color: transparent;
    -webkit-text-stroke: 1px rgba(70,209,42,0.5);
    transition: transform 900ms var(--nx-ease);
  }
  .nx-post:hover .nx-post-art span { transform: scale(1.08); }
  .nx-post-tag {
    position: absolute;
    left: 0.8rem;
    top: 0.8rem;
    z-index: 1;
    padding: 0.32rem 0.6rem;
    border: 1px solid var(--nx-line-strong);
    background: rgba(0,0,0,0.6);
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
    font-family: ${MONO};
    font-size: 0.6rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--nx-hot);
  }
  .nx-post-title {
    margin: 0 0 0.6rem;
    font-family: ${SANS};
    font-size: clamp(1.05rem, 1.5vw, 1.5rem);
    font-weight: 700;
    line-height: 1.2;
    color: var(--nx-paper);
    transition: color 300ms ease;
  }
  .nx-post:hover .nx-post-title { color: var(--nx-hot); }
  .nx-post-excerpt {
    display: -webkit-box;
    margin: 0 0 1.1rem;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    font-size: clamp(0.82rem, 0.95vw, 0.95rem);
    line-height: 1.6;
    color: var(--nx-muted);
  }
  .nx-post-read {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    margin-top: auto;
    font-family: ${MONO};
    font-size: 0.66rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--nx-green);
  }
  .nx-post-read i { width: 18px; height: 1px; background: currentColor; transition: width 450ms var(--nx-ease); }
  .nx-post:hover .nx-post-read { color: var(--nx-hot); }
  .nx-post:hover .nx-post-read i { width: 38px; }

  /* ── "View" cursor over case studies ─────────────────────────── */
  .nx-cursor {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 95;
    width: 96px;
    height: 96px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.3rem;
    border-radius: 50%;
    background: var(--nx-hot);
    color: #031000;
    font-family: ${MONO};
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    pointer-events: none;
    visibility: hidden;
    box-shadow: 0 10px 40px -8px rgba(70,209,42,0.7);
  }

  /* ── responsive ──────────────────────────────────────────────── */
  @media (max-width: 1100px) {
    .nx-svc-grid { grid-template-columns: repeat(2, 1fr); }
    .nx-blog-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 860px) {
    .nx-px, .nx-hero-meta span:last-child { display: none; }
    .nx-wsua { padding-top: clamp(4.5rem, 14vw, 6rem); padding-bottom: clamp(2.5rem, 8vw, 3.5rem); }
    .nx-proj-row { min-height: 0; }
    .nx-proj-card {
      position: relative;
      top: auto;
      display: flex;
      flex-direction: column;
      aspect-ratio: auto;
      min-height: 0;
    }
    .nx-proj-visual { position: relative; width: 100%; aspect-ratio: 16 / 10; }
    .nx-proj-mask { position: relative; inset: auto; }
    .nx-proj-kicker { display: none; }
    .nx-proj-details { position: relative; width: 100%; padding: 1.4rem 1.2rem 1.6rem; }
    .nx-proj-desc { font-size: 0.95rem; }
    .nx-chip { font-size: 0.72rem; }
    .nx-proj-art-n { font-size: clamp(3.5rem, 18vw, 6rem); }
    .nx-proj-art-name { font-size: clamp(2rem, 11vw, 3.6rem); }
  }
  @media (max-width: 640px) {
    .nx-svc-grid, .nx-blog-grid { grid-template-columns: 1fr; }
    .nx-btn { height: 52px; font-size: 0.9rem; }
    .nx-btn-ic { width: 40px; height: 40px; }
    .nx-clients-count { display: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    .nx-px,
    .nx-ticker-track,
    .nx-pulse::after,
    .nx-scroll-cue i::after,
    .nx-dial-read,
    .nx-dial-hint b,
    .nx-dial-orbits i,
    .nx-ds-shape,
    .nx-ds-shape svg,
    .nx-ds-pendulum > span,
    .nx-ds-pulse i { animation: none; }
    .nx-dial-hand, .nx-dial-sweep, .nx-dial-label, .nx-dial-ring { transition: none; }
  }
`;
