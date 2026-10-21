"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@/components/focused/NoxShared";
import styles from "./FocusedJournalCarousel.module.css";
export type JournalPost = { id: string; slug: string; title: string; tags: string[]; excerpt: string | null; coverImage: string | null };

function Cover({ post, index }: { post: JournalPost; index: number }) {
  const [failed, setFailed] = useState(false);
  return post.coverImage && !failed ? (
    // Article covers may be hosted by any configured media provider.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={post.coverImage} alt="" loading="lazy" onError={() => setFailed(true)} />
  ) : <div className={styles.art} aria-hidden="true"><i /><i /><i /><span>Ideas worth<br /><em>your time.</em></span><b>{String(index + 1).padStart(2, "0")}</b></div>;
}

export default function FocusedJournalCard({ post, index, locale = "en", slideCount }: { post: JournalPost; index: number; locale?: string; slideCount?: number }) {
  return <article className={styles.card} aria-roledescription={slideCount ? "slide" : undefined} aria-label={slideCount ? `${index + 1} of ${slideCount}` : undefined}>
    <Link href={`/${locale}/focused/blog/${post.slug}`} className={styles.link}>
      <div className={styles.cover}><Cover post={post} index={index} /><span className={styles.tag}>{post.tags[0] || "Studio notes"}</span><span className={styles.issue}>NOX / {String(index + 1).padStart(2, "0")}</span></div>
      <div className={styles.content}><div className={styles.meta}><span>THE STUDIO JOURNAL</span><span aria-hidden="true">↗</span></div><h3 dir="auto">{post.title}</h3>{post.excerpt && <p dir="auto">{post.excerpt}</p>}<div className={styles.bottom}><span>Read the story</span><span className={styles.arrow}><ArrowUpRight size={21} /></span></div></div>
    </Link>
  </article>;
}