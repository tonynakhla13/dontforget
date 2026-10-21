"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import FocusedJournalCard, { type JournalPost } from "./FocusedJournalCard";

import styles from "./FocusedJournalCarousel.module.css";

export default function FocusedJournalCarousel({ posts }: { posts: JournalPost[] }) {
  const track = useRef<HTMLDivElement>(null);
  const id = useId();
  const animation = useRef<number | null>(null);
  const [position, setPosition] = useState({ index: 0, start: true, end: posts.length < 2 });

  const cancelSlide = useCallback(() => {
    if (animation.current !== null) cancelAnimationFrame(animation.current);
    animation.current = null;
    if (track.current) track.current.style.scrollSnapType = "";
  }, []);

  const slideTo = useCallback((target: number) => {
    const element = track.current;
    if (!element) return;
    cancelSlide();
    const start = element.scrollLeft;
    const end = Math.max(0, Math.min(target, element.scrollWidth - element.clientWidth));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.scrollTo({ left: end, behavior: "instant" });
      return;
    }
    element.style.scrollSnapType = "none";
    const started = performance.now();
    const frame = (now: number) => {
      const progress = Math.min((now - started) / 1100, 1);
      const eased = progress * progress * progress * (progress * (progress * 6 - 15) + 10);
      element.scrollTo({ left: start + (end - start) * eased, behavior: "instant" });
      if (progress < 1) animation.current = requestAnimationFrame(frame);
      else {
        animation.current = null;
        element.style.scrollSnapType = "";
      }
    };
    animation.current = requestAnimationFrame(frame);
  }, [cancelSlide]);

  useEffect(() => {
    const element = track.current;
    element?.addEventListener("pointerdown", cancelSlide);
    element?.addEventListener("wheel", cancelSlide, { passive: true });
    return () => {
      cancelSlide();
      element?.removeEventListener("pointerdown", cancelSlide);
      element?.removeEventListener("wheel", cancelSlide);
    };
  }, [cancelSlide]);
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => {
      const cards = Array.from(element.children) as HTMLElement[];
      const left = element.getBoundingClientRect().left;
      const index = cards.reduce((best, card, i) => Math.abs(card.getBoundingClientRect().left - left) < Math.abs(cards[best].getBoundingClientRect().left - left) ? i : best, 0);
      const start = element.scrollLeft < 4;
      const end = element.scrollLeft >= element.scrollWidth - element.clientWidth - 4;
      setPosition(previous => previous.index === index && previous.start === start && previous.end === end ? previous : { index, start, end });
    };
    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => { element.removeEventListener("scroll", update); observer.disconnect(); };
  }, [posts.length]);

  useEffect(() => {
    const element = track.current;
    const region = element?.parentElement;
    if (!element || !region || posts.length < 2) return;
    let visible = false;

    let lastInteraction = 0;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.3 });
    observer.observe(element);


    const touch = () => { lastInteraction = Date.now(); };


    region.addEventListener("pointerdown", touch);


    region.addEventListener("wheel", touch, { passive: true });
    const timer = window.setInterval(() => {
      if (!visible || document.hidden || reducedMotion.matches || Date.now() - lastInteraction < 4500) return;
      const max = element.scrollWidth - element.clientWidth;
      if (max < 4) return;
      const first = element.children[0] as HTMLElement;
      const step = first.offsetWidth + (parseFloat(getComputedStyle(element).columnGap) || 0);
      slideTo(element.scrollLeft >= max - 4 ? 0 : Math.min(element.scrollLeft + step, max));
    }, 4500);
    return () => {
      clearInterval(timer);
      observer.disconnect();


      region.removeEventListener("pointerdown", touch);


      region.removeEventListener("wheel", touch);
    };
  }, [posts.length, slideTo]);

  function move(direction: number) {
    const element = track.current;
    if (!element) return;
    const first = element.children[0] as HTMLElement | undefined;
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    slideTo(element.scrollLeft + direction * ((first?.offsetWidth ?? element.clientWidth) + gap));
  }

  return <div className={styles.carousel} role="region" aria-label="From the studio articles" aria-roledescription="carousel">
    <div className={styles.track} ref={track} id={id} tabIndex={0} aria-label="Article cards. Use left and right arrow keys to browse." data-lenis-prevent onKeyDown={event => {
      if (event.target !== event.currentTarget) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); move(event.key === "ArrowRight" ? 1 : -1); }
    }}>
      {posts.map((post, index) => <FocusedJournalCard key={post.id} post={post} index={index} slideCount={posts.length} />)}
    </div>
    <div className={styles.controls}><span className={styles.hint}>A LITTLE CURIOSITY GOES A LONG WAY <span aria-hidden="true">↗</span></span><div className={styles.navigation}><span className={styles.count} aria-live="off">{String(position.index + 1).padStart(2, "0")} <span>/ {String(posts.length).padStart(2, "0")}</span></span><button type="button" aria-label="Previous articles" aria-controls={id} disabled={position.start} onClick={() => move(-1)}>←</button><button type="button" aria-label="Next articles" aria-controls={id} disabled={position.end} onClick={() => move(1)}>→</button></div></div>
  </div>;
}
