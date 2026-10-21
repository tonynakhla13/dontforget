"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { NoxNavbar, NoxFooter, ArrowUpRight } from "./NoxShared";
import shared from "./AboutFocused.module.css";
import FocusedJournalCard, { type JournalPost } from "@/components/home/FocusedJournalCard";
import styles from "./BlogFocused.module.css";

export type FocusedPost = JournalPost;

export default function BlogFocused({ posts = [] }: { posts?: FocusedPost[] }) {
  const params = useParams();
  const locale = typeof params.lang === "string" ? params.lang : "en";
  const [topic, setTopic] = useState("");
  const topics = [...new Set(posts.flatMap(post => post.tags))];
  const visible = topic ? posts.filter(post => post.tags.includes(topic)) : posts;

  return <div className={`${shared.page} ${styles.page}`}>
    <NoxNavbar active="blog" overlay />
    <main>
      <section className={`${shared.hero} ${styles.hero}`} aria-labelledby="journal-title">
        <div className={shared.heroMeta}><p className={shared.label}><span />From the studio. For the curious.</p><span className={shared.meta}>THE NOX JOURNAL / IDEAS & INSIGHTS</span></div>
        <div className={styles.heroBody}>
          <div><h1 id="journal-title">Things we<br /><em>think about.</em></h1><p>Notes on design, technology, and the details that make a difference. A little perspective from the people behind the pixels.</p><a href="#articles" className={shared.button}>Find your next read <span>↓</span></a></div>
          <div className={styles.editorial} aria-hidden="true"><span>AN OPEN NOTEBOOK</span><div className={styles.star}>✳</div><strong>Stay curious.<br />Make better things.</strong><span>THOUGHTS, NOT JUST CONTENT. <b>↗</b></span></div>
        </div>
        <div className={shared.heroBottom}><span>GOOD QUESTIONS. FRESH PERSPECTIVES.</span><a href="#articles">EXPLORE THE JOURNAL <span>↓</span></a></div>
      </section>
      <section className={shared.section} id="articles" aria-labelledby="articles-title">
        <div className={shared.sectionTop}><p className={shared.label}><span />01 / The reading room</p><span className={shared.meta}>A LITTLE CURIOSITY GOES A LONG WAY</span></div>
        <div className={shared.sectionHeading}><h2 id="articles-title">Worth a read.<br /><em>Worth a thought.</em></h2><p>Ideas to take into your next project.<br />Or just your next conversation.</p></div>
        <div className={styles.toolbar}><div className={styles.filters} role="group" aria-label="Filter articles by topic"><button type="button" aria-pressed={!topic} onClick={() => setTopic("")}>All notes</button>{topics.map(item => <button key={item} type="button" aria-pressed={topic === item} onClick={() => setTopic(item)}>{item}</button>)}</div><span className={styles.count} role="status">{String(visible.length).padStart(2, "0")} {visible.length === 1 ? "ARTICLE" : "ARTICLES"}</span></div>
        {visible.length ? <div className={styles.grid}>{visible.map(post => <FocusedJournalCard key={post.id} post={post} index={posts.findIndex(item => item.id === post.id)} locale={locale} />)}</div> : <p className={styles.empty}>Fresh perspectives are on their way. Check back soon.</p>}
      </section>
      <section className={shared.cta}><p className={shared.label}><span />From a good thought to a great project</p><h2>Inspired by an idea?<br /><em>Let’s build on it.</em><span aria-hidden="true">↗</span></h2><Link className={shared.button} href={`/${locale}/focused/contact`}>Start a conversation <span><ArrowUpRight size={20} /></span></Link><p>Good people. Clear thinking. Something unforgettable.</p></section>
    </main>
    <NoxFooter />
  </div>;
}
