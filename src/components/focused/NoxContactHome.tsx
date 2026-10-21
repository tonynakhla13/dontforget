"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { TK, SANS, MONO } from "./NoxShared";

/* ─── Data ──────────────────────────────────────────────────────────── */
const SERVICES = [
  { id: "webdev", n: "01", title: "Web Dev",    tag: "Pages, apps & dashboards",          examples: ["Landing pages", "Commercial sites", "Blogs", "Portfolios", "Dashboards", "Web apps"] },
  { id: "uiux",   n: "02", title: "UI / UX",    tag: "Design systems, flows & prototypes", examples: ["Wireframes", "Design systems", "User flows", "Prototypes", "Usability tests", "Product UX"] },
  { id: "ecomm",  n: "03", title: "E-Commerce", tag: "Shopify, WooCommerce & custom",      examples: ["Shopify", "WooCommerce", "Salla", "Product pages", "Checkout", "Subscriptions"] },
  { id: "mobile", n: "04", title: "Mobile",     tag: "iOS, Android & React Native",        examples: ["iOS", "Android", "React Native", "Onboarding", "Push flows", "App systems"] },
  { id: "seo",    n: "05", title: "SEO",         tag: "Technical, AI search & content",    examples: ["Technical SEO", "Content plans", "AI search", "Local SEO", "Audits", "Reporting"] },
  { id: "crm",    n: "06", title: "CRM",         tag: "Bookings, pipelines & automations", examples: ["Bookings", "Pipelines", "Dashboards", "Automations", "Permissions", "Integrations"] },
];
const TIMELINES = ["ASAP", "1–3 months", "3–6 months", "Flexible"];
const BUDGETS   = ["< $5k", "$5–15k", "$15–50k", "$50k+"];
const PROMPTS   = [
  "I need a stronger website and better leads.",
  "We're launching and need a page, visuals, and strategy.",
  "Our brand feels unclear and needs a sharper digital presence.",
];

type ContactMethod = "whatsapp" | "phone" | "email";
type CD = { name: string; method: ContactMethod; value: string };
type VoiceClip = { id: string; blob: Blob; url: string; duration: number };
type GuidedData = { serviceIds: string[]; subServices: string[]; timeline: string; budget: string };
type GuidedRequestSelection = {
  serviceId?: string;
  serviceTitle?: string;
  deliverable?: string;
  deliverables?: string[];
};

const METHOD_LABELS: Record<ContactMethod, string> = { whatsapp: "WhatsApp", phone: "Phone", email: "Email" };

/* ─── Upload helper ─────────────────────────────────────────────────── */
async function uploadVoice(blob: Blob, i: number): Promise<string | null> {
  const fd = new FormData();
  fd.append("file", blob, `voice-note-${i + 1}.webm`);
  try {
    const res = await fetch("/api/inquiries/audio", { method: "POST", body: fd });
    if (!res.ok) return null;
    const d = await res.json() as { url?: string };
    return d.url ?? null;
  } catch { return null; }
}

async function uploadInquiryFile(file: File) {
  const fd = new FormData();
  fd.append("file", file, file.name);
  try {
    const res = await fetch("/api/inquiries/files", { method: "POST", body: fd });
    if (!res.ok) return null;
    const data = await res.json() as { name?: string; url?: string };
    return data.name && data.url ? { name: data.name, url: data.url } : null;
  } catch { return null; }
}

/* ─── Chip ──────────────────────────────────────────────────────────── */
function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} style={{
      padding:    "0.45rem 0.9rem",
      border:     `1px solid ${active ? TK.green : TK.line}`,
      background: active ? TK.green : "transparent",
      color:      active ? TK.ink   : TK.green,
      fontFamily: SANS,
      fontSize:   "clamp(0.72rem, 0.88vw, 0.88rem)",
      cursor:     "pointer",
      transition: "all 160ms ease",
    }}>{label}</button>
  );
}

/* ─── Label ─────────────────────────────────────────────────────────── */
function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <label style={{
      display:       "block",
      fontFamily:    SANS,
      fontSize:      "clamp(0.6rem, 0.75vw, 0.75rem)",
      letterSpacing: "0.22em",
      textTransform: "uppercase",
      color:         TK.green,
      opacity:       0.55,
      marginBottom:  "0.55rem",
    }}>{children}</label>
  );
}

/* ─── Input field ───────────────────────────────────────────────────── */
function Field({ label, value, onChange, type = "text", placeholder, autoComplete }: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder: string; autoComplete?: string;
}) {
  const [focused, setFocused] = useState(false);
  const id = `nox-field-${label.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <style>{`#${id}::placeholder{color:rgba(70,174,34,0.38)}`}</style>
      <input
        id={id}
        type={type} value={value} placeholder={placeholder}
        autoComplete={autoComplete} required
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width:        "100%",
          background:   focused ? "var(--nox-field-bg-focus)" : "var(--nox-field-bg)",
          border:       `1px solid ${focused ? TK.green : TK.line}`,
          outline:      "none",
          padding:      "0.75rem 0.9rem",
          fontFamily:   SANS,
          fontSize:     "clamp(0.88rem, 1.1vw, 1.05rem)",
          color:        TK.paper,
          transition:   "border-color 180ms ease, background 180ms ease",
          boxSizing:    "border-box",
        }}
      />
    </div>
  );
}

/* ─── Contact method toggle ─────────────────────────────────────────── */
/* ─── Voice Recorder ────────────────────────────────────────────────── */
function NoxVoice({
  onRecorded,
  onRecordingChange,
}: {
  onRecorded: (blobs: Blob[]) => void;
  onRecordingChange?: (r: boolean) => void;
}) {
  const [state, setState] = useState<"idle" | "rec">("idle");
  const [secs, setSecs]   = useState(0);
  const [clips, setClips] = useState<VoiceClip[]>([]);
  const [err, setErr]     = useState(false);
  const mr       = useRef<MediaRecorder | null>(null);
  const buf      = useRef<Blob[]>([]);
  const ticker   = useRef<ReturnType<typeof setInterval> | null>(null);
  const secsRef  = useRef(0);
  const clipsRef = useRef<VoiceClip[]>([]);
  const r1 = useRef<HTMLDivElement>(null);
  const r2 = useRef<HTMLDivElement>(null);
  const r3 = useRef<HTMLDivElement>(null);
  const MAX = 3;
  const canRec = clips.length < MAX && state !== "rec";

  useEffect(() => { clipsRef.current = clips; }, [clips]);
  useEffect(() => { onRecordingChange?.(state === "rec"); }, [state, onRecordingChange]);
  useEffect(() => () => {
    if (ticker.current) clearInterval(ticker.current);
    clipsRef.current.forEach(c => URL.revokeObjectURL(c.url));
  }, []);

  function commit(next: VoiceClip[]) {
    clipsRef.current = next;
    setClips(next);
    onRecorded(next.map(c => c.blob));
  }

  useEffect(() => {
    [r1, r2, r3].forEach((r, i) => {
      if (!r.current) return;
      gsap.killTweensOf(r.current);
      if (state === "idle" && canRec) {
        gsap.fromTo(r.current, { scale: 1, opacity: 0.45 }, {
          scale: 2, opacity: 0, duration: 2.2, repeat: -1, ease: "power1.out", delay: i * 0.65,
        });
      } else if (state === "rec") {
        gsap.fromTo(r.current, { scale: 1, opacity: 0.6 }, {
          scale: 2.6, opacity: 0, duration: 1, repeat: -1, ease: "power2.out", delay: i * 0.3,
        });
      } else {
        gsap.set(r.current, { opacity: 0 });
      }
    });
  }, [state, canRec]);

  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  async function start() {
    if (!canRec) return;
    setErr(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      mr.current = rec; buf.current = [];
      rec.ondataavailable = e => { if (e.data.size > 0) buf.current.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(buf.current, { type: "audio/webm" });
        stream.getTracks().forEach(t => t.stop());
        if (!blob.size) { setState("idle"); setSecs(0); secsRef.current = 0; return; }
        const clip: VoiceClip = {
          id: `${Date.now()}`,
          blob,
          url: URL.createObjectURL(blob),
          duration: Math.max(1, secsRef.current),
        };
        if (clipsRef.current.length < MAX) commit([...clipsRef.current, clip]);
        else URL.revokeObjectURL(clip.url);
        setState("idle"); setSecs(0); secsRef.current = 0;
      };
      rec.start(); setState("rec"); setSecs(0); secsRef.current = 0;
      ticker.current = setInterval(() => { secsRef.current += 1; setSecs(secsRef.current); }, 1000);
    } catch { setErr(true); }
  }

  function stop() {
    mr.current?.stop();
    if (ticker.current) clearInterval(ticker.current);
  }

  function remove(id: string) {
    const t = clips.find(c => c.id === id);
    if (t) URL.revokeObjectURL(t.url);
    commit(clipsRef.current.filter(c => c.id !== id));
  }

  const rec = state === "rec";

  return (
    <div className="nx-voice" data-rec={rec || undefined}>
      {/* Mic button with pulse rings */}
      <div className="nx-voice-mic">
        <div ref={r1} className="nx-voice-ring" />
        <div ref={r2} className="nx-voice-ring" />
        <div ref={r3} className="nx-voice-ring" />
        <button
          type="button"
          className="nx-voice-btn"
          onClick={rec ? stop : start}
          disabled={!canRec && !rec}
          aria-label={rec ? "Stop recording" : "Record a voice note"}
        >
          {rec ? (
            <span className="nx-voice-stop" />
          ) : (
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="2" width="6" height="12" rx="3" />
              <path d="M5 10a7 7 0 0 0 14 0" />
              <line x1="12" y1="19" x2="12" y2="22" />
              <line x1="9" y1="22" x2="15" y2="22" />
            </svg>
          )}
        </button>
      </div>

      {/* Status + waveform + clips */}
      <div className="nx-voice-info">
        <p className="nx-voice-status" data-idle={!rec && clips.length === 0 ? true : undefined}>
          {rec ? `Recording — ${fmt(secs)}` :
           clips.length ? `${clips.length} / ${MAX} voice note${clips.length > 1 ? "s" : ""}` :
           "Record a voice note"}
        </p>

        {rec && (
          <div className="nx-voice-wave">
            {[4,7,12,9,17,11,6,14,8,10,15,7,5].map((h, i) => (
              <i key={i} style={{
                height: h,
                animation: `nwv ${0.45 + (i % 5) * 0.1}s ease-in-out infinite alternate`,
                animationDelay: `${i * 0.055}s`,
              }} />
            ))}
          </div>
        )}

        {!rec && clips.length > 0 && (
          <div className="nx-voice-clips">
            {clips.map((clip, i) => (
              <span key={clip.id} className="nx-voice-clip">
                Take {String(i + 1).padStart(2, "0")} — {fmt(clip.duration)}
                <button type="button" onClick={() => remove(clip.id)} aria-label={`Remove take ${i + 1}`}>
                  <svg width={9} height={9} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {err && <p className="nx-voice-err">Mic denied</p>}
      <style>{`@keyframes nwv{from{transform:scaleY(0.2)}to{transform:scaleY(1)}}`}</style>
    </div>
  );
}

function MiniVoiceButton({ onRecorded, count }: { onRecorded: (blob: Blob) => void; count: number }) {
  const [recording, setRecording] = useState(false);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function toggle() {
    if (recording) {
      mediaRef.current?.stop();
      return;
    }
    if (count >= 3) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRef.current = recorder;
      recorder.ondataavailable = event => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        if (blob.size) onRecorded(blob);
        setRecording(false);
      };
      recorder.start();
      setRecording(true);
    } catch {
      setRecording(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!recording && count >= 3}
      aria-label={recording ? "Stop recording" : "Record voice note"}
      style={{
        width: 34,
        height: 34,
        display: "grid",
        placeItems: "center",
        border: `1px solid ${recording ? "#ef4444" : TK.line}`,
        background: recording ? "rgba(239,68,68,0.12)" : "rgba(70,174,34,0.06)",
        color: recording ? "#ef4444" : TK.green,
        cursor: !recording && count >= 3 ? "default" : "pointer",
        opacity: !recording && count >= 3 ? 0.35 : 1,
      }}
    >
      {recording ? (
        <span style={{ width: 10, height: 10, borderRadius: 2, background: "currentColor" }} />
      ) : (
        <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <path d="M12 19v4" />
          <path d="M8 23h8" />
        </svg>
      )}
    </button>
  );
}

/* ─── Guided brief card ─────────────────────────────────────────────── */
function GuidedCard({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="nx-cx-guide" onClick={onClick}>
      <span className="nx-cx-guide-dot" aria-hidden="true" />
      <span className="nx-cx-guide-text" dir="auto">
        <strong>Not sure what you need?</strong>
        <span>We will walk you through it — 3 quick questions.</span>
      </span>
      <span className="nx-cx-guide-arrow" aria-hidden="true">
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </button>
  );
}

/* ─── 3-step guided brief modal ─────────────────────────────────────── */
function serviceOptionsForSelection(initialSelection?: GuidedRequestSelection) {
  return SERVICES.map(service => {
    if (service.id !== initialSelection?.serviceId) return service;
    const deliverables = initialSelection.deliverables?.filter(Boolean);
    if (!deliverables?.length) return service;
    return {
      ...service,
      title: initialSelection.serviceTitle || service.title,
      examples: Array.from(new Set(deliverables)),
    };
  });
}

export function FocusedGuidedBriefModal({
  onClose,
  initialSelection,
}: {
  onClose: () => void;
  initialSelection?: GuidedRequestSelection;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef   = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [step, setStep]   = useState(initialSelection?.serviceId ? 2 : 1);
  const [done, setDone]   = useState(false);
  const [sub, setSub]     = useState(false);
  const [err, setErr]     = useState(false);
  const serviceOptions = serviceOptionsForSelection(initialSelection);
  const [gd, setGd]       = useState<GuidedData>({
    serviceIds: initialSelection?.serviceId ? [initialSelection.serviceId] : [],
    subServices: initialSelection?.deliverable ? [initialSelection.deliverable] : [],
    timeline: "",
    budget: "",
  });
  const [cd, setCd]       = useState<CD>({ name: "", method: "email", value: "" });
  const [message, setMessage] = useState("");
  const [voice, setVoice] = useState<Blob[]>([]);
  const [assetFiles, setAssetFiles] = useState<File[]>([]);

  const selected = serviceOptions.filter(s => gd.serviceIds.includes(s.id));
  const examples = Array.from(new Set(selected.flatMap(s => s.examples)));

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    gsap.fromTo(overlayRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.22 });
    gsap.fromTo(panelRef.current, { autoAlpha: 0, y: 28, scale: 0.98 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.38, ease: "power3.out" });
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [mounted]);

  function close() {
    gsap.to(panelRef.current, { autoAlpha: 0, y: 16, scale: 0.98, duration: 0.2 });
    gsap.to(overlayRef.current, { autoAlpha: 0, duration: 0.22, onComplete: onClose });
  }

  const canAdvance =
    step === 1 ? gd.serviceIds.length > 0 :
    step === 2 ? gd.subServices.length > 0 && !!gd.timeline && !!gd.budget :
    step === 3 ? cd.name.trim().length > 1 && cd.value.trim().length > 3 : false;

  async function submit() {
    if (!canAdvance) return;
    setSub(true); setErr(false);
    try {
      const audioUploads = voice.length
        ? await Promise.all(voice.map((blob, index) => uploadVoice(blob, index)))
        : [];
      const audioUrls = audioUploads.filter((url): url is string => Boolean(url));
      const failedAudioCount = voice.length - audioUrls.length;
      const fileUploads = assetFiles.length
        ? await Promise.all(assetFiles.map(file => uploadInquiryFile(file)))
        : [];
      const uploadedFiles = fileUploads.filter((file): file is { name: string; url: string } => Boolean(file));
      const failedFileCount = assetFiles.length - uploadedFiles.length;
      const noteLine = message.trim() ? `\n\nMessage:\n${message.trim()}` : "";
      const voiceLine = voice.length
        ? `\n\nVoice notes: ${audioUrls.length} uploaded${failedAudioCount ? `, ${failedAudioCount} failed to upload` : ""}`
        : "";
      const fileLine = uploadedFiles.length
        ? `\n\nShared files:\n${uploadedFiles.map(file => `- ${file.name}: ${file.url}`).join("\n")}`
        : "";
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cd.name.trim(),
          email: cd.method === "email" ? cd.value : `${cd.method}@noxdevs.local`,
          projectType: `${selected.map(s => s.title).join(", ")} — ${gd.subServices.join(", ")}`,
          message: `Timeline: ${gd.timeline} | Budget: ${gd.budget}${noteLine}${voiceLine}${fileLine}`,
          contactMethod: cd.method,
          contactValue:  cd.value,
          source: "focused-home-guided",
          audioUrls,
          assetNames: uploadedFiles.map(file => file.name),
          metadata: {
            serviceIds: gd.serviceIds,
            subServices: gd.subServices,
            timeline: gd.timeline,
            budget: gd.budget,
            assetCount: uploadedFiles.length,
            failedFileCount,
            assetUrls: uploadedFiles,
            voiceCount: audioUrls.length,
            failedAudioCount,
          },
        }),
      });
      if (res.ok) setDone(true);
      else { setErr(true); setSub(false); }
    } catch { setErr(true); setSub(false); }
  }

  const STEP_LABELS = ["Services", "Scope", "Details"];

  if (!mounted) return null;

  return createPortal(
    <div ref={overlayRef}
      onClick={e => { if (e.target === overlayRef.current) close(); }}
      onWheel={e => e.stopPropagation()}
      style={{
        position: "fixed", inset: 0, zIndex: 100000,
        display: "grid", placeItems: "center",
        padding: "clamp(0.75rem, 2vw, 1.5rem)",
        background: "rgba(0,0,0,0.92)",
        backdropFilter: "blur(14px)",
        overscrollBehavior: "contain",
        opacity: 0,
        visibility: "hidden",
      }}>
      <div ref={panelRef}
        style={{
          width:         "min(760px, calc(100vw - 2rem))",
          maxHeight:     "calc(100dvh - 2rem)",
          display:       "flex",
          flexDirection: "column",
          overflow:      "hidden",
          background:    TK.ink,
          border:        `1px solid ${TK.line}`,
          opacity:       0,
          visibility:    "hidden",
          transform:     "translateY(28px) scale(0.98)",
        }}>

        {/* Header */}
        <div style={{
          display:        "flex",
          alignItems:     "center",
          justifyContent: "space-between",
          padding:        "clamp(1rem, 1.8vw, 1.4rem) clamp(1.2rem, 2vw, 1.8rem)",
          borderBottom:   `1px solid ${TK.line}`,
          flexShrink:     0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            {[1, 2, 3].map(n => (
              <div key={n} style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                <div style={{
                  width: 22, height: 22,
                  border:     `1px solid ${step >= n ? TK.green : TK.line}`,
                  background: step > n ? TK.green : "transparent",
                  display:    "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: SANS,
                  fontSize:   "0.55rem",
                  color:      step > n ? TK.ink : step === n ? TK.green : TK.line,
                }}>{n}</div>
                {n < 3 && <div style={{ width: 16, height: 1, background: step > n ? TK.green : TK.line }} />}
              </div>
            ))}
            <span style={{ fontFamily: SANS, fontSize: "clamp(0.6rem, 0.75vw, 0.75rem)", letterSpacing: "0.18em", textTransform: "uppercase", color: TK.green, opacity: 0.65, marginLeft: "0.5rem" }}>
              {STEP_LABELS[step - 1]}
            </span>
          </div>
          <button type="button" onClick={close} aria-label="Close"
            style={{ background: "none", border: `1px solid ${TK.line}`, color: TK.green, cursor: "pointer", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", padding: "clamp(1.5rem, 3vw, 2.5rem) clamp(1.2rem, 2vw, 1.8rem)", overscrollBehavior: "contain" }}>
          {done ? (
            <div style={{ textAlign: "center", padding: "clamp(2rem, 5vw, 4rem) 0" }}>
              <div style={{ width: 64, height: 64, border: `2px solid ${TK.green}`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto clamp(1.5rem, 3vw, 2rem)" }}>
                <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={TK.green} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <h3 style={{ fontFamily: SANS, fontWeight: 700, fontSize: "clamp(1.6rem, 3vw, 2.5rem)", color: TK.paper, lineHeight: 1, margin: "0 0 0.75rem" }}>Brief received.</h3>
              <p style={{ fontFamily: SANS, fontSize: "clamp(0.88rem, 1.1vw, 1.05rem)", color: TK.green, lineHeight: 1.6 }}>A real person will reply within 24 hours.</p>
            </div>

          ) : step === 1 ? (
            <div>
              <h3 style={{ fontFamily: SANS, fontWeight: 700, fontSize: "clamp(1.4rem, 2.5vw, 2rem)", color: TK.paper, lineHeight: 1, margin: "0 0 0.5rem" }}>What are you building?</h3>
              <p style={{ fontFamily: SANS, fontSize: "clamp(0.82rem, 1vw, 1rem)", color: TK.green, opacity: 0.7, margin: "0 0 clamp(1.5rem, 2.5vw, 2rem)" }}>Pick every service that belongs in the project.</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.65rem" }}>
                {serviceOptions.map(svc => {
                  const active = gd.serviceIds.includes(svc.id);
                  return (
                    <button key={svc.id} type="button"
                      onClick={() => setGd(d => ({
                        ...d,
                        serviceIds: active ? d.serviceIds.filter(id => id !== svc.id) : [...d.serviceIds, svc.id],
                        subServices: [],
                      }))}
                      style={{
                        display:       "flex",
                        flexDirection: "column",
                        alignItems:    "flex-start",
                        gap:           "0.3rem",
                        padding:       "clamp(0.9rem, 1.5vw, 1.2rem)",
                        border:        `1px solid ${active ? TK.green : TK.line}`,
                        background:    active ? "rgba(70,174,34,0.07)" : "transparent",
                        cursor:        "pointer",
                        textAlign:     "left",
                        transition:    "all 160ms ease",
                      }}>
                      <span style={{ fontFamily: SANS, fontSize: "clamp(0.55rem, 0.68vw, 0.68rem)", letterSpacing: "0.2em", color: active ? TK.green : TK.line }}>{svc.n}</span>
                      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: "clamp(0.88rem, 1.1vw, 1.1rem)", color: active ? TK.paper : TK.green, lineHeight: 1.1 }}>{svc.title}</span>
                      <span style={{ fontFamily: SANS, fontSize: "clamp(0.62rem, 0.78vw, 0.78rem)", color: active ? TK.green : TK.line, lineHeight: 1.35 }}>{svc.tag}</span>
                    </button>
                  );
                })}
              </div>
            </div>

          ) : step === 2 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "clamp(1.5rem, 2.5vw, 2rem)" }}>
              <div>
                <h3 style={{ fontFamily: SANS, fontWeight: 700, fontSize: "clamp(1.4rem, 2.5vw, 2rem)", color: TK.paper, lineHeight: 1, margin: "0 0 0.5rem" }}>What do you need?</h3>
                <p style={{ fontFamily: SANS, fontSize: "clamp(0.82rem, 1vw, 1rem)", color: TK.green, opacity: 0.7, margin: 0 }}>Select deliverables, timeline, and budget.</p>
              </div>
              <div>
                <FieldLabel>Deliverables</FieldLabel>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                  {examples.map(ex => (
                    <Chip key={ex} label={ex}
                      active={gd.subServices.includes(ex)}
                      onClick={() => setGd(d => ({
                        ...d,
                        subServices: d.subServices.includes(ex) ? d.subServices.filter(s => s !== ex) : [...d.subServices, ex],
                      }))} />
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "clamp(1rem, 2vw, 2rem)" }}>
                <div>
                  <FieldLabel>Timeline</FieldLabel>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    {TIMELINES.map(t => <Chip key={t} label={t} active={gd.timeline === t} onClick={() => setGd(d => ({ ...d, timeline: t }))} />)}
                  </div>
                </div>
                <div>
                  <FieldLabel>Budget</FieldLabel>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    {BUDGETS.map(b => <Chip key={b} label={b} active={gd.budget === b} onClick={() => setGd(d => ({ ...d, budget: b }))} />)}
                  </div>
                </div>
              </div>
            </div>

          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "clamp(1.2rem, 2vw, 1.8rem)" }}>
              <div>
                <h3 style={{ fontFamily: SANS, fontWeight: 700, fontSize: "clamp(1.4rem, 2.5vw, 2rem)", color: TK.paper, lineHeight: 1, margin: "0 0 0.5rem" }}>Last few details.</h3>
                <p style={{ fontFamily: SANS, fontSize: "clamp(0.82rem, 1vw, 1rem)", color: TK.green, opacity: 0.7, margin: 0 }}>We promise, that&apos;s it.</p>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "clamp(0.8rem, 1.5vw, 1.2rem)" }}>
                <Field label="Your name" value={cd.name} onChange={v => setCd(d => ({ ...d, name: v }))} placeholder="Full name" autoComplete="name" />
                <div>
                  <div style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "0.35rem",
                    minHeight: "calc(clamp(0.6rem, 0.75vw, 0.75rem) * 1.2 + 0.55rem)",
                    marginBottom: "0.55rem",
                  }}>
                    {(["email", "phone", "whatsapp"] as ContactMethod[]).map(method => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setCd(d => ({ ...d, method, value: "" }))}
                        style={{
                          border: `1px solid ${cd.method === method ? TK.green : TK.line}`,
                          background: cd.method === method ? TK.green : "transparent",
                          color: cd.method === method ? TK.ink : TK.green,
                          fontFamily: SANS,
                          fontSize: "0.62rem",
                          padding: "0.25rem 0.5rem",
                          cursor: "pointer",
                          lineHeight: 1,
                        }}
                      >
                        {METHOD_LABELS[method]}
                      </button>
                    ))}
                  </div>
                  <input
                    value={cd.value}
                    onChange={e => setCd(d => ({ ...d, value: e.target.value }))}
                    type={cd.method === "email" ? "email" : "tel"}
                    placeholder={cd.method === "email" ? "hello@you.com" : "+1 555 123 4567"}
                    autoComplete={cd.method === "email" ? "email" : "tel"}
                    required
                    style={{
                      width: "100%",
                      background: "var(--nox-field-bg)",
                      border: `1px solid ${TK.line}`,
                      outline: "none",
                      padding: "0.75rem 0.9rem",
                      fontFamily: SANS,
                      fontSize: "clamp(0.88rem, 1.1vw, 1.05rem)",
                      color: TK.paper,
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Message</FieldLabel>
                <style>{`#focused-guided-message::placeholder{color:rgba(70,174,34,0.38)}`}</style>
                <div
                  style={{
                    position: "relative",
                    background: "var(--nox-field-bg)",
                    border: `1px solid ${TK.line}`,
                  }}
                >
                  <textarea
                    id="focused-guided-message"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Add context, goals, links, constraints, or anything we should know."
                    style={{
                      width: "100%",
                      minHeight: 150,
                      resize: "vertical",
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      padding: "0.9rem 0.95rem 3.2rem",
                      fontFamily: SANS,
                      fontSize: "clamp(0.88rem, 1.1vw, 1.05rem)",
                      color: TK.paper,
                      lineHeight: 1.55,
                      boxSizing: "border-box",
                    }}
                  />
                  <div style={{
                    position: "absolute",
                    right: "0.75rem",
                    bottom: "0.75rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.45rem",
                  }}>
                    <label
                      aria-label="Attach files"
                      style={{
                        width: 34,
                        height: 34,
                        display: "grid",
                        placeItems: "center",
                        border: `1px solid ${TK.line}`,
                        background: "rgba(70,174,34,0.06)",
                        color: TK.green,
                        cursor: "pointer",
                      }}
                    >
                      <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                        <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                      </svg>
                      <input
                        type="file"
                        multiple
                        style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
                        onChange={e => {
                          const next = Array.from(e.target.files ?? []);
                          if (next.length) setAssetFiles(files => [...files, ...next].slice(0, 6));
                          e.currentTarget.value = "";
                        }}
                      />
                    </label>
                    <MiniVoiceButton onRecorded={blob => setVoice(items => [...items, blob].slice(0, 3))} count={voice.length} />
                  </div>
                </div>
                {(assetFiles.length > 0 || voice.length > 0) && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginTop: "0.65rem" }}>
                    {assetFiles.map((file, i) => (
                      <button
                        key={`${file.name}-${i}`}
                        type="button"
                        onClick={() => setAssetFiles(files => files.filter((_, index) => index !== i))}
                        style={{
                          border: `1px solid ${TK.line}`,
                          background: "transparent",
                          color: TK.green,
                          padding: "0.35rem 0.55rem",
                          fontFamily: SANS,
                          fontSize: "0.72rem",
                          cursor: "pointer",
                        }}
                      >
                        {file.name} x
                      </button>
                    ))}
                    {voice.map((_, i) => (
                      <button key={i} type="button" onClick={() => setVoice(items => items.filter((_, index) => index !== i))} style={{
                        border: `1px solid ${TK.line}`,
                        color: TK.green,
                        background: "transparent",
                        padding: "0.35rem 0.55rem",
                        fontFamily: SANS,
                        fontSize: "0.72rem",
                        cursor: "pointer",
                      }}>
                        Voice note {i + 1} x
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {err && <p style={{ fontFamily: SANS, fontSize: "0.82rem", color: "#ef4444" }}>Something went wrong. Try again.</p>}
            </div>
          )}
        </div>

        {/* Footer nav */}
        {!done && (
          <div style={{
            display:        "flex",
            alignItems:     "center",
            justifyContent: "space-between",
            padding:        "clamp(1rem, 1.8vw, 1.4rem) clamp(1.2rem, 2vw, 1.8rem)",
            borderTop:      `1px solid ${TK.line}`,
            flexShrink:     0,
          }}>
            {step > 1 ? (
              <button type="button" onClick={() => setStep(s => s - 1)} style={{
                background: "none", border: `1px solid ${TK.line}`, color: TK.green,
                fontFamily: SANS, fontSize: "clamp(0.78rem, 0.95vw, 0.95rem)",
                padding: "0.6rem 1.2rem", cursor: "pointer",
              }}>← Back</button>
            ) : <span />}
            <button type="button"
              disabled={!canAdvance || sub}
              onClick={step < 3 ? () => setStep(s => s + 1) : submit}
              style={{
                background: canAdvance ? TK.green : "transparent",
                color:      canAdvance ? TK.ink   : TK.green,
                border:     `1px solid ${canAdvance ? TK.green : TK.line}`,
                fontFamily: SANS, fontWeight: 700,
                fontSize:   "clamp(0.88rem, 1.1vw, 1.05rem)",
                padding:    "0.7rem clamp(1.5rem, 2.5vw, 2.5rem)",
                cursor:     canAdvance && !sub ? "pointer" : "default",
                opacity:    canAdvance ? 1 : 0.4,
                transition: "all 160ms ease",
              }}>
              {step === 3 ? (sub ? "Sending…" : "Send brief →") : "Continue →"}
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

/* ─── Styles — the section speaks the home page's language ─────────── */
const CONTACT_CSS = `
  .nx-contact {
    --mx: 50%;
    --my: 60%;
    position: relative;
    z-index: 3;
    overflow: hidden;
    isolation: isolate;
    background: var(--nox-ink);
  }

  /* the hero's dot field, lit under the pointer — the page ends where it began */
  .nx-contact-bg { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
  .nx-contact-dots {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(circle at center, color-mix(in srgb, var(--nox-paper) 13%, transparent) 1px, transparent 1.4px);
    background-size: 28px 28px;
    background-position: 50% 0;
    -webkit-mask-image: radial-gradient(ellipse 72% 64% at 50% 58%, #000 16%, transparent 76%);
    mask-image: radial-gradient(ellipse 72% 64% at 50% 58%, #000 16%, transparent 76%);
  }
  .nx-contact-dots--lit {
    background-image: radial-gradient(circle at center, rgba(70,209,42,0.95) 1.1px, transparent 1.6px);
    -webkit-mask-image: radial-gradient(260px circle at var(--mx) var(--my), #000 0%, rgba(0,0,0,0.35) 45%, transparent 72%);
    mask-image: radial-gradient(260px circle at var(--mx) var(--my), #000 0%, rgba(0,0,0,0.35) 45%, transparent 72%);
  }
  .nx-contact-spot {
    position: absolute;
    inset: 0;
    background: radial-gradient(680px circle at var(--mx) var(--my), rgba(70,209,42,0.09), transparent 60%);
  }
  .nx-contact-dots--lit,
  .nx-contact-spot { opacity: 0; transition: opacity 600ms ease; }
  .nx-contact[data-pointer] .nx-contact-dots--lit,
  .nx-contact[data-pointer] .nx-contact-spot { opacity: 1; }
  /* a low green horizon for the brief box to sit on */
  .nx-contact-horizon {
    position: absolute;
    left: 50%;
    bottom: -40%;
    width: min(1500px, 150%);
    aspect-ratio: 2.6;
    translate: -50% 0;
    background: radial-gradient(closest-side, rgba(70,209,42,0.17), rgba(70,209,42,0.05) 55%, transparent);
  }

  /* ── the brief box ── */
  .nx-cx-box {
    --cx-panel: rgba(7,13,8,0.86);
    position: relative;
    max-width: 920px;
    margin: 0 auto;
    border: 1px solid var(--nx-line-strong);
    background: var(--cx-panel);
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);
    box-shadow: 0 60px 140px -70px rgba(70,209,42,0.45);
    transition: border-color 400ms ease, box-shadow 600ms ease;
  }
  [data-nox-theme="light"] .nx-cx-box { --cx-panel: rgba(255,255,255,0.9); }
  .nx-cx-box:focus-within {
    border-color: rgba(70,209,42,0.62);
    box-shadow: 0 0 0 1px rgba(70,209,42,0.22), 0 60px 150px -60px rgba(70,209,42,0.6);
  }
  .nx-cx-box[data-rec] {
    border-color: rgba(239,68,68,0.6);
    box-shadow: 0 0 0 1px rgba(239,68,68,0.2), 0 60px 150px -60px rgba(239,68,68,0.5);
  }
  /* the edge catches the pointer's light */
  .nx-cx-box::before {
    content: "";
    position: absolute;
    inset: -1px;
    z-index: 1;
    padding: 1.5px;
    pointer-events: none;
    background: radial-gradient(380px circle at var(--gx, 50%) var(--gy, -40%), #9dff7a, var(--nx-hot) 22%, transparent 68%);
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
    opacity: 0;
    transition: opacity 500ms ease;
  }
  /* and a soft light inside, under the text */
  .nx-cx-box::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: radial-gradient(460px circle at var(--gx, 50%) var(--gy, -40%), rgba(70,209,42,0.11), transparent 62%);
    opacity: 0;
    transition: opacity 500ms ease;
  }
  .nx-contact[data-pointer] .nx-cx-box::before,
  .nx-contact[data-pointer] .nx-cx-box::after { opacity: 1; }
  .nx-cx-box[data-rec]::before { background: radial-gradient(380px circle at var(--gx, 50%) var(--gy, -40%), #ffc2c2, #ef4444 22%, transparent 68%); }
  .nx-cx-box[data-rec]::after  { background: radial-gradient(460px circle at var(--gx, 50%) var(--gy, -40%), rgba(239,68,68,0.1), transparent 62%); }

  /* viewfinder — it hunts while the box waits, and locks on once you click in */
  .nx-cx-corners { position: absolute; inset: 0; z-index: 2; pointer-events: none; }
  .nx-cx-corners i {
    position: absolute;
    width: 24px;
    height: 24px;
    border: 0 solid var(--nx-hot);
    opacity: 0.55;
    animation: nx-cx-hunt 3.2s ease-in-out infinite;
    transition: translate 700ms var(--nx-ease), opacity 400ms ease, border-color 300ms ease, filter 400ms ease;
  }
  .nx-cx-corners i:nth-child(1) { --hx: -1; --hy: -1; left: -14px;  top: -14px;    border-left-width: 2px;  border-top-width: 2px; }
  .nx-cx-corners i:nth-child(2) { --hx: 1;  --hy: -1; right: -14px; top: -14px;    border-right-width: 2px; border-top-width: 2px; }
  .nx-cx-corners i:nth-child(3) { --hx: -1; --hy: 1;  left: -14px;  bottom: -14px; border-left-width: 2px;  border-bottom-width: 2px; }
  .nx-cx-corners i:nth-child(4) { --hx: 1;  --hy: 1;  right: -14px; bottom: -14px; border-right-width: 2px; border-bottom-width: 2px; }
  @keyframes nx-cx-hunt {
    0%, 100% { translate: 0 0; }
    50%      { translate: calc(var(--hx) * 6px) calc(var(--hy) * 6px); }
  }
  .nx-cx-box:focus-within .nx-cx-corners i,
  .nx-cx-box[data-rec] .nx-cx-corners i {
    opacity: 1;
    animation: none;
    translate: calc(var(--hx) * -13px) calc(var(--hy) * -13px); /* onto the box's own corners */
    filter: drop-shadow(0 0 8px rgba(70,209,42,0.75));
  }
  .nx-cx-box[data-rec] .nx-cx-corners i { border-color: #ef4444; filter: drop-shadow(0 0 8px rgba(239,68,68,0.75)); }

  .nx-cx-field { position: relative; }
  .nx-cx-ta {
    display: block;
    width: 100%;
    min-height: clamp(180px, 26vh, 250px);
    padding: clamp(1.5rem, 2.6vw, 2.2rem) clamp(1.4rem, 2.6vw, 2.3rem) 4.4rem;
    resize: none;
    border: 0;
    outline: none;
    background: transparent;
    text-align: start;
    font-family: ${SANS};
    font-size: clamp(1.05rem, 1.55vw, 1.45rem);
    line-height: 1.55;
    color: var(--nx-paper);
    box-sizing: border-box;
  }
  .nx-cx-ta::placeholder { color: color-mix(in srgb, var(--nx-paper) 34%, transparent); }
  /* the example briefs type themselves in while the box is empty */
  .nx-cx-typer {
    position: absolute;
    top: clamp(1.5rem, 2.6vw, 2.2rem);
    inset-inline: clamp(1.4rem, 2.6vw, 2.3rem);
    margin: 0;
    text-align: start;
    font-family: ${SANS};
    font-size: clamp(1.05rem, 1.55vw, 1.45rem);
    line-height: 1.55;
    color: color-mix(in srgb, var(--nx-paper) 46%, transparent);
    pointer-events: none;
  }
  .nx-cx-caret {
    display: inline-block;
    width: 0.5em;
    height: 1.15em;
    margin-inline-start: 3px;
    vertical-align: -0.2em;
    background: var(--nx-hot);
    box-shadow: 0 0 12px rgba(70,209,42,0.7);
    animation: nx-cx-blink 1s steps(2, jump-none) infinite;
  }
  @keyframes nx-cx-blink { 50% { opacity: 0; } }

  .nx-cx-prompts {
    position: absolute;
    inset-inline: clamp(1.4rem, 2.6vw, 2.3rem);
    bottom: 1rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    opacity: 0;
    translate: 0 8px;
    pointer-events: none;
    transition: opacity 220ms ease, translate 300ms var(--nx-ease);
  }
  .nx-cx-prompts[data-show] { opacity: 1; translate: 0 0; pointer-events: auto; }
  .nx-cx-chip {
    padding: 0.42rem 0.8rem;
    border: 1px solid var(--nx-line-strong);
    border-radius: 999px;
    background: color-mix(in srgb, var(--nx-hot) 7%, transparent);
    color: var(--nx-green);
    font-family: ${SANS};
    font-size: clamp(0.72rem, 0.85vw, 0.82rem);
    line-height: 1.3;
    text-align: start;
    cursor: pointer;
    transition: border-color 200ms ease, color 200ms ease, background-color 200ms ease;
  }
  .nx-cx-chip:hover,
  .nx-cx-chip:focus-visible {
    border-color: var(--nx-hot);
    background: color-mix(in srgb, var(--nx-hot) 14%, transparent);
    color: var(--nx-paper);
    outline: none;
  }

  .nx-cx-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding-block: 0.8rem;
    padding-inline: clamp(0.9rem, 1.6vw, 1.3rem) 0.8rem;
    border-top: 1px solid var(--nx-line);
  }
  .nx-cx-send { flex-shrink: 0; height: 54px; border: 1px solid transparent; cursor: pointer; }
  .nx-cx-send .nx-btn-ic { width: 42px; height: 42px; }
  .nx-cx-send:not(:disabled) { animation: nx-cx-arm 650ms var(--nx-ease); }
  @keyframes nx-cx-arm { from { scale: 0.88; } }
  .nx-cx-send:disabled {
    border-color: var(--nx-line-strong);
    background: transparent;
    color: var(--nx-faint);
    box-shadow: none;
    cursor: default;
  }
  .nx-cx-send:disabled .nx-btn-ic { background: color-mix(in srgb, var(--nx-paper) 7%, transparent); color: var(--nx-faint); }
  .nx-cx-send:disabled .nx-btn-ic svg:first-child { transform: none; }
  .nx-cx-send:disabled .nx-btn-ic svg + svg { transform: translateX(-160%); }

  /* voice note */
  .nx-voice { display: flex; align-items: center; gap: 0.9rem; min-width: 0; }
  .nx-voice-mic { position: relative; flex-shrink: 0; display: grid; place-items: center; width: 48px; height: 48px; }
  .nx-voice-ring { position: absolute; inset: 0; border: 1px solid rgba(70,209,42,0.5); border-radius: 50%; pointer-events: none; }
  .nx-voice[data-rec] .nx-voice-ring { border-color: rgba(239,68,68,0.55); }
  .nx-voice-btn {
    position: relative;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 1px solid var(--nx-hot);
    border-radius: 50%;
    background: color-mix(in srgb, var(--nx-hot) 8%, transparent);
    color: var(--nx-hot);
    cursor: pointer;
    transition: background-color 250ms ease, color 250ms ease, border-color 250ms ease, box-shadow 350ms ease;
  }
  .nx-voice-btn:hover:not(:disabled),
  .nx-voice-btn:focus-visible { background: var(--nx-hot); color: #031000; box-shadow: 0 0 26px rgba(70,209,42,0.5); outline: none; }
  .nx-voice-btn:disabled { opacity: 0.3; cursor: default; }
  .nx-voice[data-rec] .nx-voice-btn { border-color: #ef4444; background: rgba(239,68,68,0.12); color: #ef4444; box-shadow: 0 0 26px rgba(239,68,68,0.35); }
  .nx-voice-stop { width: 13px; height: 13px; border-radius: 2px; background: currentColor; }
  .nx-voice-info { min-width: 0; }
  .nx-voice-status {
    margin: 0;
    font-family: ${MONO};
    font-size: 0.64rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--nx-green);
  }
  .nx-voice-status[data-idle] { color: var(--nx-muted); }
  .nx-voice[data-rec] .nx-voice-status { color: #ef4444; }
  .nx-voice-wave { display: flex; align-items: flex-end; gap: 2px; height: 18px; margin-top: 0.4rem; }
  .nx-voice-wave i { width: 2px; border-radius: 99px; background: #ef4444; transform-origin: bottom; }
  .nx-voice-clips { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.45rem; }
  .nx-voice-clip {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding-block: 0.24rem;
    padding-inline: 0.65rem 0.3rem;
    border: 1px solid var(--nx-line-strong);
    border-radius: 999px;
    font-family: ${MONO};
    font-size: 0.64rem;
    letter-spacing: 0.06em;
    color: var(--nx-green);
  }
  .nx-voice-clip button {
    display: grid;
    place-items: center;
    width: 18px;
    height: 18px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: inherit;
    cursor: pointer;
  }
  .nx-voice-clip button:hover { background: color-mix(in srgb, var(--nx-hot) 16%, transparent); }
  .nx-voice-err {
    margin: 0;
    flex-shrink: 0;
    font-family: ${MONO};
    font-size: 0.64rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #ef4444;
  }

  /* ── under the box: the reassurance, and the guided route ── */
  .nx-cx-foot {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 1.5rem clamp(2rem, 5vw, 4rem);
    max-width: 920px;
    margin: clamp(1.8rem, 3.4vw, 2.8rem) auto 0;
  }
  .nx-cx-note {
    max-width: 48ch;
    margin: 0;
    font-size: clamp(0.9rem, 1.02vw, 1.02rem);
    line-height: 1.7;
    color: var(--nx-muted);
  }
  .nx-cx-guide {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: flex;
    align-items: center;
    gap: 1rem;
    padding-block: 0.9rem;
    padding-inline: 1.25rem 0.9rem;
    border: 1px solid var(--nx-line-strong);
    background: transparent;
    color: var(--nx-paper);
    font: inherit;
    text-align: start;
    cursor: pointer;
    transition: color 250ms ease, border-color 250ms ease;
  }
  .nx-cx-guide::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    background: var(--nx-hot);
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform 500ms var(--nx-ease);
  }
  [dir="rtl"] .nx-cx-guide::before { transform-origin: right center; }
  .nx-cx-guide:hover,
  .nx-cx-guide:focus-visible { border-color: var(--nx-hot); color: #031000; outline: none; }
  .nx-cx-guide:hover::before,
  .nx-cx-guide:focus-visible::before { transform: scaleX(1); }
  .nx-cx-guide-dot {
    width: 7px;
    height: 7px;
    flex-shrink: 0;
    background: var(--nx-hot);
    box-shadow: 0 0 10px rgba(70,209,42,0.8);
    transition: background-color 250ms ease, box-shadow 250ms ease;
  }
  .nx-cx-guide:hover .nx-cx-guide-dot,
  .nx-cx-guide:focus-visible .nx-cx-guide-dot { background: #031000; box-shadow: none; }
  .nx-cx-guide-text { display: grid; gap: 0.3rem; }
  .nx-cx-guide-text strong {
    font-family: ${SANS};
    font-size: clamp(0.98rem, 1.2vw, 1.12rem);
    font-weight: 700;
    line-height: 1.15;
  }
  .nx-cx-guide-text span {
    font-family: ${MONO};
    font-size: 0.62rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--nx-green);
    transition: color 250ms ease;
  }
  .nx-cx-guide:hover .nx-cx-guide-text span,
  .nx-cx-guide:focus-visible .nx-cx-guide-text span { color: #183210; }
  .nx-cx-guide-arrow {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 40px;
    height: 40px;
    border: 1px solid var(--nx-line-strong);
    border-radius: 50%;
    color: var(--nx-hot);
    transition: background-color 250ms ease, border-color 250ms ease, translate 450ms var(--nx-ease);
  }
  .nx-cx-guide:hover .nx-cx-guide-arrow,
  .nx-cx-guide:focus-visible .nx-cx-guide-arrow { border-color: #031000; background: #031000; translate: 3px 0; }
  [dir="rtl"] .nx-cx-guide-arrow svg { scale: -1 1; }

  @media (max-width: 760px) {
    .nx-cx-foot { grid-template-columns: 1fr; }
    .nx-cx-guide-text { flex: 1; }
  }
  @media (max-width: 520px) {
    .nx-cx-corners i { width: 18px; height: 18px; }
    .nx-voice { gap: 0.6rem; }
    .nx-voice-status { font-size: 0.58rem; letter-spacing: 0.12em; }
    .nx-cx-send { height: 48px; padding-inline-start: 1.2rem; }
    .nx-cx-send .nx-btn-ic { width: 38px; height: 38px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .nx-cx-corners i,
    .nx-cx-caret,
    .nx-cx-send:not(:disabled) { animation: none; }
    .nx-cx-corners i,
    .nx-cx-guide::before,
    .nx-cx-guide-arrow,
    .nx-cx-prompts { transition: none; }
  }
`;

/* ─── Typewriter — the example briefs type themselves into the empty box ─── */
function useTypewriter(lines: string[], running: boolean) {
  const [text, setText] = useState("");
  // survives pauses, so the line picks up where it stopped
  const progress = useRef({ line: 0, char: 0, deleting: false });

  useEffect(() => {
    if (!running) return;
    let timer = 0;
    const tick = () => {
      const p = progress.current;
      const full = lines[p.line];
      if (!p.deleting) {
        p.char = Math.min(full.length, p.char + 1);
        setText(full.slice(0, p.char));
        if (p.char === full.length) {
          p.deleting = true;
          timer = window.setTimeout(tick, 2200);
          return;
        }
        timer = window.setTimeout(tick, 34 + Math.random() * 46);
      } else {
        p.char = Math.max(0, p.char - 1);
        setText(full.slice(0, p.char));
        if (p.char === 0) {
          p.deleting = false;
          p.line = (p.line + 1) % lines.length;
          timer = window.setTimeout(tick, 420);
          return;
        }
        timer = window.setTimeout(tick, 16);
      }
    };
    timer = window.setTimeout(tick, 600);
    return () => window.clearTimeout(timer);
  }, [lines, running]);

  return text;
}

/* ─── Heading words — the home page's word-by-word reveal markup ────── */
function RevealWords({ text, accent = false }: { text: string; accent?: boolean }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="nx-wm"><span className={accent ? "nx-w nx-accent" : "nx-w"}>{word}</span></span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/* ─── Main ──────────────────────────────────────────────────────────── */
export default function NoxContactHome() {
  const sectionRef = useRef<HTMLElement>(null);
  const boxRef     = useRef<HTMLDivElement>(null);
  const [message, setMessage]     = useState("");
  const [voice, setVoice]         = useState<Blob[]>([]);
  const [isRec, setIsRec]         = useState(false);
  const [taFocused, setTaFocused] = useState(false);
  const [stepModal, setStepModal] = useState(false);
  const [live, setLive]           = useState(false); // on screen, and motion is welcome

  const hasMsg     = message.trim().length > 0;
  const hasVoice   = voice.length > 0;
  const hasPayload = hasMsg || hasVoice;
  const typing     = live && !hasMsg && !taFocused && !isRec;
  const typed      = useTypewriter(PROMPTS, typing);

  // the example briefs only type while the box is on screen
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => setLive(Boolean(entry?.isIntersecting) && !still.matches));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // the dot field lights up under the pointer, and the box's edge catches the light
  useEffect(() => {
    const section = sectionRef.current;
    const box = boxRef.current;
    if (!section || !box) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0, px = 0, py = 0;
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const s = section.getBoundingClientRect();
        const b = box.getBoundingClientRect();
        section.style.setProperty("--mx", `${px - s.left}px`);
        section.style.setProperty("--my", `${py - s.top}px`);
        box.style.setProperty("--gx", `${px - b.left}px`);
        box.style.setProperty("--gy", `${py - b.top}px`);
        section.dataset.pointer = "on";
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      delete section.dataset.pointer;
    };
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, []);

  return (
    <section ref={sectionRef} className="tk-contact-home nx-section nx-contact">
      <style>{CONTACT_CSS}</style>
      <div className="nx-contact-bg" aria-hidden="true">
        <div className="nx-contact-dots" />
        <div className="nx-contact-dots nx-contact-dots--lit" />
        <div className="nx-contact-spot" />
        <div className="nx-contact-horizon" />
      </div>

      <div className="nx-head">
        <p className="nx-eyebrow nx-fade">/ get in touch</p>
        <h2 className="nx-h2 nx-reveal" dir="auto">
          <RevealWords text="Have something you" />{" "}
          <RevealWords text="want to build?" accent />
        </h2>
        <p className="nx-lede nx-fade" dir="auto">
          No pressure. No confusing sales performance. Just a useful conversation.
        </p>
      </div>

      {/* The brief box — type it or say it */}
      <div ref={boxRef} className="nx-cx-box" data-rec={isRec || undefined}>
        <span className="nx-cx-corners" aria-hidden="true"><i /><i /><i /><i /></span>

        <div className="nx-cx-field">
          <textarea
            id="nox-main-ta"
            className="nx-cx-ta"
            dir="auto"
            value={message}
            onChange={e => setMessage(e.target.value)}
            onFocus={() => setTaFocused(true)}
            onBlur={() => setTaFocused(false)}
            aria-label="Describe the project, idea, or problem."
            placeholder={typing ? "" : "Describe the project, idea, or problem."}
          />
          {typing && <p className="nx-cx-typer" dir="auto" aria-hidden="true">{typed}<b className="nx-cx-caret" /></p>}

          {/* Quick prompts — only while the box is focused and empty */}
          <div className="nx-cx-prompts" data-show={taFocused && !hasMsg && !isRec ? true : undefined}>
            {PROMPTS.map(p => (
              <button key={p} type="button" className="nx-cx-chip"
                onMouseDown={e => e.preventDefault()}
                onClick={() => setMessage(p)}
              >{p}</button>
            ))}
          </div>
        </div>

        <div className="nx-cx-bar">
          <NoxVoice onRecorded={setVoice} onRecordingChange={setIsRec} />
          <button
            type="button"
            className="nx-btn nx-btn--primary nx-cx-send"
            disabled={!hasPayload || isRec}
            onClick={() => setStepModal(true)}
          >
            Send
            <span className="nx-btn-ic" aria-hidden="true">
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </span>
          </button>
        </div>
      </div>

      <div className="nx-cx-foot">
        <p className="nx-cx-note" dir="auto">
          Clear brief? Great. Messy idea? Also great. Tell us what you are trying to create, fix, launch, or finally understand — and we will help you find the next smart step.
        </p>
        <GuidedCard onClick={() => setStepModal(true)} />
      </div>

      {stepModal && <FocusedGuidedBriefModal onClose={() => setStepModal(false)} />}
    </section>
  );
}
