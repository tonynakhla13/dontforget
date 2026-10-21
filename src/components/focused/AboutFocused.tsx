"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import FocusedTeamCarousel from "./FocusedTeamCarousel";
import { useParams } from "next/navigation";
import { NoxNavbar, NoxFooter, ClientCarousel, NoxLogo, ArrowUpRight } from "./NoxShared";
import type { PublicClient } from "@/lib/public-content";

import styles from "./AboutFocused.module.css";

export type FocusedTeamMember = {
  name: string; role: string; photo?: string | null;
  linkedinUrl?: string | null; twitterUrl?: string | null; instagramUrl?: string | null;
};

const PROCESS = [
  { title: "Listen first.", label: "01 / Intake", body: "Every good project starts with a real conversation. We get to know your ambitions, your audience, and what success means to you.", deliverable: "A shared understanding" },
  { title: "Find the signal.", label: "02 / Discovery", body: "We explore your market, challenge assumptions, and uncover the opportunities that will make your experience stand apart.", deliverable: "Research & opportunity mapping" },
  { title: "Make a plan.", label: "03 / Strategy", body: "A clear direction before a single pixel moves. We connect your business goals to the structure, message, and creative approach.", deliverable: "A focused creative roadmap" },
  { title: "Obsess over it.", label: "04 / Build", body: "Design and engineering work together from day one. We refine every interaction and build for speed, clarity, and the long run.", deliverable: "Design & development" },
  { title: "Make it real.", label: "05 / Launch", body: "We test the details, polish the experience, and launch with care. Then we make sure your team has everything it needs to move forward.", deliverable: "Testing, launch & handover" },
];

function Label({ children }: { children: React.ReactNode }) {
  return <p className={styles.label}><span />{children}</p>;
}

export default function AboutFocused({ clients }: { team: FocusedTeamMember[]; clients: PublicClient[] }) {
  const root = useRef<HTMLDivElement>(null);
  const params = useParams();
  const base = `/${typeof params.lang === "string" ? params.lang : "en"}/focused`;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.setAttribute("data-visible", "true");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    root.current?.querySelectorAll("[data-reveal]").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} className={styles.page}>
      <NoxNavbar active="about" overlay />
      <main>
        <section className={styles.hero} aria-labelledby="about-title">
          <div className={styles.heroMeta}><Label>Independent minds. Shared obsession.</Label><span className={styles.meta}>THE STUDIO / EST. 2022</span></div>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <h1 id="about-title">Small studio.<br />Big <span className={styles.impact}>impact<span className={styles.period}>.</span></span></h1>
              <p>We’re the people behind the pixels. A focused digital studio turning ambitious ideas into things people don’t forget.</p>
              <div className={styles.actions}><Link className={styles.button} href={`${base}/contact`}>Let’s create <span><ArrowUpRight size={19} /></span></Link><a className={styles.textLink} href="#our-story">Meet the studio <span>↓</span></a></div>
            </div>
            <div className={styles.emblem} aria-hidden="true">
              <div className={styles.cornerFrame} />
              <span className={styles.emblemTop}>CREATIVE INSTINCT × TECHNICAL PRECISION</span>
              <div className={styles.orbit}><i /><i /><i /></div>
              <div className={styles.emblemLogo}><NoxLogo height={95} /></div>
              <span className={styles.orbitTag}>BUILT TO BE REMEMBERED</span>
              <span className={styles.emblemBottom}><i /> ALL SYSTEMS FOCUSED <span>↗</span></span>
            </div>
          </div>
          <div className={styles.heroBottom}><span>GOOD PEOPLE. UNREASONABLY HIGH STANDARDS.</span><a href="#our-story">SCROLL TO DISCOVER <span>↓</span></a></div>
        </section>

        <div className={styles.ticker} aria-label="Strategy, design, development, and a little obsession"><div aria-hidden="true">{[0, 1, 2, 3].map(i => <span key={i}>STRATEGY <b>✳</b> DESIGN <b>✳</b> DEVELOPMENT <b>✳</b> A LITTLE OBSESSION <b>✳</b></span>)}</div></div>

        <section id="our-story" className={styles.section}>
          <div className={styles.sectionTop}><Label>01 / The way we see it</Label><span className={styles.meta}>PURPOSE OVER NOISE</span></div>
          <div className={styles.storyGrid} data-reveal>
            <h2>Great work starts<br />with giving<br /><em>a damn.</em><span className={styles.star} aria-hidden="true">✳</span></h2>
            <div className={styles.storyCopy}><p className={styles.lead}>The internet has enough forgettable.<br />We’re here to make something matter.</p><p>NOX started in 2022 with a simple conviction: thoughtful design and serious engineering belong together. A beautiful website should work beautifully, too.</p><p>We keep our studio small on purpose. You work directly with the people thinking, designing, and building your project. Every detail gets our attention. Every decision has a reason.</p><Link className={styles.textLink} href={`${base}/work`}>See what that looks like <ArrowUpRight size={18} /></Link></div>
          </div>
          <div className={styles.stats} data-reveal>{[{ n: "14+", text: "Projects brought to life" }, { n: "06", text: "Countries connected" }, { n: "2022", text: "The year it all started" }, { n: "100%", text: "Committed to the details" }].map(stat => <div key={stat.n}><strong>{stat.n}</strong><span>{stat.text}</span></div>)}</div>
        </section>

        <section className={`${styles.section} ${styles.valuesSection}`}>
          <div className={styles.sectionTop}><Label>02 / Our DNA</Label><span className={styles.meta}>WHAT NEVER CHANGES</span></div>
          <div className={styles.sectionHeading} data-reveal><h2>Different skills.<br /><em>Same standards.</em></h2><p>The principles behind every decision,<br />every conversation, and every line of code.</p></div>
          <div className={styles.values} data-reveal>{[
            { n: "01", icon: "↗", title: "Make it mean something.", body: "Good design earns its place. We connect every visual, interaction, and feature to a real purpose." },
            { n: "02", icon: "⌘", title: "Care about the invisible.", body: "The clean code. The fast load. The effortless flow. The things you feel, even when you can’t see them." },
            { n: "03", icon: "✳", title: "Keep it human.", body: "Honest conversations, shared ownership, and people you actually enjoy working with. That’s our kind of partnership." },
          ].map(value => <article key={value.n} className={styles.valueCard}><div><span>{value.n} / PRINCIPLE</span><ArrowUpRight size={19} /></div><span className={styles.valueIcon} aria-hidden="true">{value.icon}</span><h3>{value.title}</h3><p>{value.body}</p></article>)}</div>
        </section>

        <section className={styles.teamSection} id="people">
          <div className={styles.teamHeading}>
            <div><Label>/ the team</Label><h2>small team,<br /><em>serious taste.</em></h2></div>
            <p>A focused studio model built around senior thinking, lean execution, and carefully chosen collaborators.</p>
          </div>
          <p className={styles.dragHint}>← drag to browse →</p>
          <FocusedTeamCarousel />
        </section>
        <section className={`${styles.section} ${styles.processSection}`}>
          <div className={styles.sectionTop}><Label>04 / From spark to shipped</Label><span className={styles.meta}>CLEAR PROCESS. BETTER WORK.</span></div>
          <div className={styles.sectionHeading} data-reveal><h2>From first spark.<br /><em>To something real.</em></h2><p>You always know where we are,<br />what comes next, and why it matters.</p></div>
          <ol className={styles.processJourney}>
            {PROCESS.map((item, index) => (
              <li key={item.label} className={styles.journeyStep} data-reveal>
                <div className={styles.journeyMarker}><span>0{index + 1}</span><i /></div>
                <div className={styles.journeyBody}>
                  <span className={styles.journeyLabel}>{item.label.split(" / ")[1]}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                  <span className={styles.journeyDeliverable}><ArrowUpRight size={14} />{item.deliverable}</span>
                </div>
              </li>
            ))}
          </ol>
        </section>
        {clients.length > 0 && <section className={styles.clients} aria-label="Our clients"><Label>Good company. Great collaborations.</Label><ClientCarousel clients={clients} /></section>}
        <section className={styles.cta} data-reveal><Label>The next good thing starts with a conversation</Label><h2>Got a big idea?<br /><em>We’re all in.</em><span aria-hidden="true">↗</span></h2><Link className={styles.button} href={`${base}/contact`}>Let’s make it happen <span><ArrowUpRight size={20} /></span></Link><p>Good people. Clear thinking. Something unforgettable.</p></section>
      </main>
      <NoxFooter />
    </div>
  );
}


