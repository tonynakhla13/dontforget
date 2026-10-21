"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TK, SANS, DISPLAY } from "./NoxShared";
import { TEAM_CARDS, type TeamCardData } from "@/components/about/teamCards";
const C = {
  bg:          TK.ink,
  panel:       TK.panel,
  panelSoft:   TK.panel,
  border:      TK.border,
  text:        TK.paper,
  muted:       TK.textMuted,
  faint:       TK.textFaint,
  accent:      TK.green,
  accentRgb:   "70,174,34",
  accentHot:   TK.greenHot,
} as const;

const P   = "clamp(1.5rem,4vw,3.5rem)";
const MAX = "1400px";

function logicalIndex(position: number, count: number) {
  return ((position % count) + count) % count;
}

function TeamCard({ card, active }: { card: TeamCardData; active: boolean }) {
  const isFounder = card.type === "founder";
  const title = isFounder ? card.name : card.role;
  const role = isFounder ? card.role : "Open position";
  const body = isFounder ? card.bio : card.note;

  return (
    <article
      className="ab-team-card"
      data-active={active}
      style={{
        margin: 0,
        position: "relative",
        width: "clamp(270px,32vw,430px)",
        height: "clamp(520px,58vw,640px)",
        overflow: "hidden",
        border: `1px solid ${active ? `rgba(${C.accentRgb},0.8)` : C.border}`,
        background: C.panel,
        boxShadow: active
          ? `0 0 0 1px rgba(${C.accentRgb},0.28), 0 34px 90px rgba(0,0,0,0.55), 0 0 70px rgba(${C.accentRgb},0.16)`
          : "none",
        transition: "border-color 520ms ease, box-shadow 520ms ease",
      }}
    >
      {/* media fills the card */}
      <div style={{ position: "absolute", inset: 0, background: "#070707" }}>
        {isFounder ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={card.image} alt={`${card.name} - ${card.role}`} draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", filter: active ? "grayscale(0.06) brightness(0.92) contrast(1.04)" : "grayscale(1) brightness(0.5)", transform: active ? "scale(1.06)" : "scale(1.02)", transition: "filter 520ms ease, transform 520ms ease" }} />
        ) : (
          <div style={{ height: "100%", display: "grid", placeItems: "center", background: `radial-gradient(ellipse 70% 55% at 50% 36%, rgba(${C.accentRgb},0.12), transparent 64%), #060807` }}>
            <span style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 700, fontSize: "clamp(6rem,11vw,10rem)", color: active ? `rgba(${C.accentRgb},0.55)` : `rgba(${C.accentRgb},0.18)`, transition: "color 520ms ease" }}>?</span>
          </div>
        )}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(180deg, rgba(7,7,7,0.12) 0%, rgba(7,7,7,0) 28%, rgba(7,7,7,0.72) 60%, rgba(7,7,7,0.97) 100%)" }} />
      </div>

      {/* HUD top row */}
      <span style={{ position: "absolute", top: 18, left: 18, zIndex: 2, fontFamily: SANS, fontSize: "0.52rem", letterSpacing: "0.28em", textTransform: "uppercase", color: active ? C.accent : C.faint, transition: "color 520ms ease" }}>{card.num} / {String(TEAM_CARDS.length).padStart(2, "0")}</span>
      <span style={{ position: "absolute", top: 18, right: 18, zIndex: 2, fontFamily: SANS, fontSize: "0.46rem", letterSpacing: "0.22em", textTransform: "uppercase", color: active ? C.accent : C.faint, padding: "0.26rem 0.6rem", border: `1px solid ${active ? `rgba(${C.accentRgb},0.6)` : C.border}`, borderRadius: 999, background: active ? `rgba(${C.accentRgb},0.12)` : "transparent", transition: "color 520ms ease, border-color 520ms ease, background 520ms ease" }}>{isFounder ? "Founder" : "We're hiring"}</span>

      {/* info overlaid at the bottom */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 2, padding: "clamp(1.2rem,2vw,1.8rem)", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
        <p style={{ margin: 0, fontFamily: SANS, fontSize: "0.56rem", letterSpacing: "0.24em", textTransform: "uppercase", color: active ? C.accent : `rgba(${C.accentRgb},0.5)`, transition: "color 520ms ease" }}>{role}</p>
        <h3 style={{ margin: 0, fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 700, fontSize: "clamp(1.9rem,3.2vw,3rem)", lineHeight: 0.98, color: active ? C.text : "rgba(240,236,227,0.6)", transition: "color 520ms ease" }}>{title}</h3>

        <div className="ab-team-detail">
          <div>
            <p style={{ margin: "0.8rem 0 0", color: C.muted, fontFamily: SANS, fontSize: "0.9rem", lineHeight: 1.65 }}>{body}</p>
            {isFounder && (
              <div style={{ display: "flex", gap: "1.4rem", marginTop: "1.1rem" }}>
                {card.stats.map((stat) => (
                  <div key={stat.label}>
                    <strong style={{ display: "block", fontFamily: DISPLAY, fontStyle: "italic", fontSize: "1.8rem", color: C.text, lineHeight: 1 }}>{stat.value}</strong>
                    <span style={{ fontFamily: SANS, fontSize: "0.48rem", letterSpacing: "0.2em", textTransform: "uppercase", color: C.faint }}>{stat.label}</span>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: "1.1rem" }}>
              {card.tags.map((tag) => (
                <span key={tag} style={{ border: `1px solid rgba(${C.accentRgb},0.35)`, color: C.accent, fontFamily: SANS, fontSize: "0.48rem", letterSpacing: "0.18em", textTransform: "uppercase", padding: "0.32rem 0.55rem" }}>{tag}</span>
              ))}
            </div>
            {isFounder ? (
              <p style={{ margin: "1.1rem 0 0", fontFamily: SANS, fontSize: "0.5rem", letterSpacing: "0.24em", textTransform: "uppercase", color: C.faint }}>{card.location}</p>
            ) : (
              <a href="mailto:hello@dontforget.studio" onClick={(e) => e.stopPropagation()} style={{ display: "inline-block", marginTop: "1.1rem", color: C.accent, fontFamily: SANS, fontSize: "0.56rem", letterSpacing: "0.22em", textTransform: "uppercase", textDecoration: "none" }}>Apply for this seat →</a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function TeamCarousel() {
  const count = TEAM_CARDS.length;
  const [position, setPosition] = useState(count);
  const [transitioning, setTransitioning] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [cardWidth, setCardWidth] = useState(360);
  const [viewportWidth, setViewportWidth] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef(count);
  const pausedRef = useRef(false);
  const hoveredRef = useRef(false);
  const dragRef = useRef<{ active: boolean; startX: number; moved: boolean }>({ active: false, startX: 0, moved: false });
  const active = logicalIndex(position, count);

  const goToPosition = useCallback((next: number) => {
    setTransitioning(true);
    positionRef.current = next;
    setPosition(next);
    if (next < count || next >= count * 2) {
      window.setTimeout(() => {
        const normalized = count + logicalIndex(next, count);
        setTransitioning(false);
        positionRef.current = normalized;
        setPosition(normalized);
        window.requestAnimationFrame(() => setTransitioning(true));
      }, 560);
    }
  }, [count]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!pausedRef.current && !dragRef.current.active) goToPosition(positionRef.current + 1);
    }, 3200);
    return () => window.clearInterval(id);
  }, [goToPosition]);

  useEffect(() => {
    const measure = () => {
      setCardWidth(cardRef.current?.offsetWidth ?? 360);
      setViewportWidth(viewportRef.current?.offsetWidth ?? 0);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  function goToCard(nextActive: number) {
    let delta = nextActive - logicalIndex(positionRef.current, count);
    if (delta > count / 2) delta -= count;
    if (delta < -count / 2) delta += count;
    goToPosition(positionRef.current + delta);
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pausedRef.current = true;
    setDragging(true);
    dragRef.current = { active: true, startX: e.clientX, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.style.cursor = "grabbing";
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    if (trackRef.current) trackRef.current.style.setProperty("--drag-x", `${dx}px`);
  }

  function onPointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    dragRef.current.active = false;
    setDragging(false);
    if (trackRef.current) trackRef.current.style.setProperty("--drag-x", "0px");
    if (Math.abs(dx) > 55) goToPosition(positionRef.current + (dx < 0 ? 1 : -1));
    pausedRef.current = hoveredRef.current;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    e.currentTarget.style.cursor = "grab";
  }

  const loopedCards = [0, 1, 2].flatMap((rep) => TEAM_CARDS.map((card, index) => ({ card, rep, index })));
  const gap = 28;
  const offset = position * (cardWidth + gap) - (viewportWidth - cardWidth) / 2;

  return (
    <div
      onMouseEnter={() => { hoveredRef.current = true; pausedRef.current = true; }}
      onMouseLeave={() => { hoveredRef.current = false; pausedRef.current = false; }}
    >
      <div
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        style={{ overflow: "hidden", cursor: "grab", touchAction: "pan-y", userSelect: "none" }}
      >
        <div
          ref={trackRef}
          style={{
            display: "flex",
            gap,
            padding: `0 0 clamp(1rem,2vw,2rem)`,
            transform: `translate3d(calc(${-offset}px + var(--drag-x, 0px)),0,0)`,
            transition: transitioning && !dragging ? "transform 560ms cubic-bezier(0.22,1,0.36,1)" : "none",
            willChange: "transform",
          }}
        >
          {loopedCards.map(({ card, rep, index }) => {
            const cardPosition = rep * count + index;
            const d = cardPosition - position;
            const ad = Math.abs(d);
            const dir = Math.sign(d);
            const rotateY = dir * Math.min(ad, 2) * 16;
            const z = -Math.min(ad, 3) * 88;
            const scale = ad === 0 ? 1 : Math.max(0.82, 1 - ad * 0.11);
            const opacity = ad === 0 ? 1 : Math.max(0.3, 1 - ad * 0.4);
            return (
              <div
                key={`${rep}-${card.num}`}
                ref={cardPosition === 0 ? cardRef : undefined}
                style={{
                  flexShrink: 0,
                  cursor: "pointer",
                  willChange: "transform, opacity",
                  transform: `perspective(1400px) translateZ(${z}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  transition: transitioning && !dragging
                    ? "transform 600ms cubic-bezier(0.22,1,0.36,1), opacity 600ms ease"
                    : "none",
                }}
                onClick={() => { if (!dragRef.current.moved) goToPosition(cardPosition); }}
              >
                <TeamCard card={card} active={cardPosition === position} />
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1.5rem", maxWidth: MAX, margin: "0 auto", padding: `1.6rem ${P} 0` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {TEAM_CARDS.map((card, index) => (
            <button
              key={card.num}
              type="button"
              aria-label={`Go to team card ${index + 1}`}
              onClick={() => goToCard(index)}
              style={{
                width: index === active ? 34 : 8,
                height: 8,
                border: 0,
                borderRadius: 999,
                background: index === active ? C.accent : C.border,
                transition: "width 260ms ease, background 260ms ease",
                cursor: "pointer",
              }}
            />
          ))}
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button type="button" aria-label="Previous" onClick={() => goToPosition(positionRef.current - 1)} style={arrowStyle(C, false)}>←</button>
          <button type="button" aria-label="Next" onClick={() => goToPosition(positionRef.current + 1)} style={arrowStyle(C, true)}>→</button>
        </div>
      </div>
      <style>{`
        .ab-team-detail { display: grid; grid-template-rows: 0fr; opacity: 0;
          transition: grid-template-rows .55s cubic-bezier(.22,1,.36,1), opacity .45s ease; }
        .ab-team-detail > div { overflow: hidden; min-height: 0; }
        .ab-team-card[data-active="true"] .ab-team-detail { grid-template-rows: 1fr; opacity: 1; }
      `}</style>
    </div>
  );
}

function arrowStyle(C: { accent: string; accentRgb: string; text: string; border: string }, primary: boolean): React.CSSProperties {
  return {
    width: 48, height: 48, borderRadius: "50%",
    display: "grid", placeItems: "center", fontSize: "1rem", cursor: "pointer",
    color: primary ? C.accent : C.text,
    border: `1px solid ${primary ? `rgba(${C.accentRgb},0.5)` : "rgba(255,255,255,0.15)"}`,
    background: primary ? `rgba(${C.accentRgb},0.12)` : "rgba(255,255,255,0.04)",
    transition: "transform .3s ease, border-color .3s ease, background .3s ease",
  };
}


