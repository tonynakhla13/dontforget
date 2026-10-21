"use client";

import { useRef } from "react";
import styles from "./ServicesHeroVisual.module.css";

export default function ServicesHeroVisual() {
  const stage = useRef<HTMLDivElement>(null);
  return <div className={styles.scene} aria-label="From idea to digital experience" onPointerMove={event => {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    stage.current?.style.setProperty("--rx", `${-(event.clientY - rect.top - rect.height / 2) / 45}deg`);
    stage.current?.style.setProperty("--ry", `${(event.clientX - rect.left - rect.width / 2) / 45}deg`);
  }} onPointerLeave={() => { stage.current?.style.setProperty("--rx", "0deg"); stage.current?.style.setProperty("--ry", "0deg"); }}>
    <div className={styles.glow} aria-hidden="true" />
    <span className={styles.topline}><i /> THE MAKING OF SOMETHING GREAT</span>
    <div className={styles.stage} ref={stage}>
      <a href="#ui-ux-design" className={`${styles.panel} ${styles.design}`} aria-label="Explore UI and UX design">
        <div className={styles.bar}><span>01 / DESIGN</span><span>↗</span></div>
        <div className={styles.swatches}><i /><i /><i /><i /></div>
        <strong>Aa<span>↗</span></strong><p>Good taste.<br />Great intention.</p>
        <span className={styles.designFoot}>TYPE / COLOR / FEELING</span>
      </a>
      <a href="#web-development" className={`${styles.panel} ${styles.build}`} aria-label="Explore web development">
        <div className={styles.bar}><span><i /><i /><i /></span><span>02 / BUILD</span></div>
        <div className={styles.code}><span>const <b>nextBigThing</b> = &#123;</span><span>&nbsp; idea: <em>&quot;yours&quot;</em>,</span><span>&nbsp; possibilities: <em>Infinity</em>,</span><span>&nbsp; madeBy: <em>&quot;NOX&quot;</em></span><span>&#125;;</span><span className={styles.codeLast}>bringToLife(nextBigThing)<i /></span></div>
        <div className={styles.buildFoot}><i /> BUILT TO GO FURTHER <span>↗</span></div>
      </a>
      <a href="#services" className={`${styles.panel} ${styles.main}`} aria-label="Explore all services">
        <div className={styles.bar}><span>YOUR AMBITION. OUR OBSESSION.</span><span>✳</span></div>
        <div className={styles.mainCopy}><span>FROM WHAT IF</span><strong>To.<br /><em>Oh, wow.</em></strong></div>
        <div className={styles.mainFoot}><span>LET’S MAKE IT REAL</span><b>↗</b></div>
      </a>
      <a href="#seo-site-health" className={styles.growth} aria-label="Explore SEO and site health"><span className={styles.growthIcon}>↗</span><div><small>03 / GROW</small><strong>Made to move you.</strong></div><svg viewBox="0 0 64 30" fill="none" aria-hidden="true"><path d="M1 28 15 20 25 24 36 10 44 14 61 2" stroke="currentColor" strokeWidth="2" /><path d="M51 2h10v10" stroke="currentColor" strokeWidth="2" /></svg></a>
      <span className={styles.spark} aria-hidden="true">✳</span>
      <span className={styles.note} aria-hidden="true">a little obsession<br />goes a long way ↗</span>
    </div>
    <div className={styles.caption}><span>IDEA</span><i /><span>CRAFT</span><i /><span>IMPACT</span></div>
  </div>;
}
