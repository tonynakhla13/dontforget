"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { CAPABILITIES } from "./focusedCapabilities";
import styles from "./CompactCapabilityDial.module.css";

export default function CompactCapabilityDial() {
  const root = useRef<HTMLDivElement>(null);
  const hold = useRef(0);
  const [step, setStep] = useState(0);
  const active = ((step % 12) + 12) % 12;
  const current = CAPABILITIES[active];
  useEffect(() => {
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    if (root.current) observer.observe(root.current);
    const timer = window.setInterval(() => {
      if (visible && !document.hidden && Date.now() > hold.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) setStep(value => value + 1);
    }, 3000);
    return () => { observer.disconnect(); clearInterval(timer); };
  }, []);
  const select = useCallback((index: number) => {
    hold.current = Date.now() + 6000;
    setStep(value => value + ((index - ((value % 12 + 12) % 12) + 18) % 12 - 6));
  }, []);
  return <div ref={root} className={styles.wrapper} aria-label="Our capabilities">
    <div className={styles.dial}>
      <div className={styles.face} aria-hidden="true">
        <svg viewBox="0 0 200 200" fill="none"><circle cx="100" cy="100" r="99" stroke="currentColor" strokeWidth=".6" /><circle cx="100" cy="100" r="94" stroke="currentColor" strokeWidth="3" strokeDasharray=".5 9.343" /><circle cx="100" cy="100" r="93" stroke="currentColor" strokeWidth="5" strokeDasharray="1.2 47.49" /><circle cx="100" cy="100" r="62" stroke="currentColor" strokeWidth=".5" strokeDasharray="2 4" opacity=".4" /></svg>
        <span className={styles.hand} style={{ rotate: `${(step + 1) * 30}deg` }}><i /></span>
      </div>
      <div className={styles.core}><span>{String(active + 1).padStart(2, "0")}</span><strong>{current.text}</strong><p>{current.desc}</p></div>
      {CAPABILITIES.map((item, index) => {
        const angle = ((index + 1) * 30 - 90) * Math.PI / 180;
        const x = Math.cos(angle), y = Math.sin(angle);
        return <button key={item.text} className={styles.label} data-side={x > .1 ? "right" : x < -.1 ? "left" : "center"} aria-pressed={active === index} style={{ left: `${50 + x * 34}%`, top: `${50 + y * 40}%` }} onMouseEnter={() => select(index)} onFocus={() => select(index)} onClick={() => select(index)}><small>{String(index + 1).padStart(2, "0")}</small><span>{item.text}</span></button>;
      })}
    </div>
    <p className={styles.caption}><i /> BUILT WITH INTENTION. ENGINEERED TO PERFORM.</p>
  </div>;
}
