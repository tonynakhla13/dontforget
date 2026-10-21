"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "./NoxShared";
import styles from "./ServiceShowcase.module.css";

type Service = { n: string; slug: string; title: string; tag: string; body: string; delivers: string[]; tech: string[] };
const WORDS = ["BUILD.", "FEEL.", "SELL.", "MOVE.", "RISE.", "CONNECT."];
export default function ServiceShowcase({ services, base }: { services: Service[]; base: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        (entry.target as HTMLElement).dataset.visible = String(entry.isIntersecting);
      });
    }, { rootMargin: "100px" });
    root.current?.querySelectorAll("[data-service-stage]").forEach(stage => observer.observe(stage));
    return () => observer.disconnect();
  }, []);
  return <div className={styles.showcase} ref={root}>
    {services.map((s, index) => <section key={s.slug} id={s.slug} className={styles.serviceSection} aria-labelledby={`title-${s.slug}`}>
          <div className={styles.intro}><span className={styles.eyebrow}>THE DISCIPLINE / {s.n}</span><h3 id={`title-${s.slug}`}>{s.title}</h3><p>{s.body}</p><div className={styles.actions}><Link href={`${base}/services/${s.slug}`}>Explore the discipline <ArrowUpRight size={20} /></Link><Link href={`${base}/contact`}>Start a project ↗</Link></div></div>
        <div className={styles.stage} data-kind={index} data-service-stage>
          <div className={styles.stageMeta}><span>{s.n} / SIX DISCIPLINES. ZERO LIMITS.</span><span>{s.tag}</span></div>
          <div className={styles.art} aria-hidden="true"><div className={styles.aura} /><div className={styles.orb}>{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}</div><span className={styles.satellite} /><span className={styles.cross}>+</span></div>
          <span className={styles.word} aria-hidden="true">{WORDS[index]}</span>
          <div className={styles.stageBottom}><span>THINK BIGGER.<br />MAKE IT REAL.</span><span>NOX / {s.n}<br />BUILT WITH OBSESSION</span></div>
        </div>
        <div className={styles.supporting}>
          <div className={styles.scope}><h4>What we deliver</h4><ul>{s.delivers.map((d, i) => <li key={d}><small>0{i + 1}</small><span>{d}</span><span>↗</span></li>)}</ul><h4>Made with</h4><p>{s.tech.join(" / ")}</p></div>
        </div>
    </section>)}
  </div>;
}
