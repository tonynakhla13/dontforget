"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { NoxNavbar, NoxFooter, ArrowUpRight } from "./NoxShared";
import shared from "./AboutFocused.module.css";
import styles from "./ProjectsFocused.module.css";

export type FocusedProject = {
  id: string;
  slug: string;
  title: string;
  category: string | null;
  description: string | null;
  coverImage: string | null;
};

const PALETTES = ["#b4c5a2", "#c9bce2", "#e5bb93", "#99bec4", "#c8c3ad", "#b3baca"];
const number = (value: number) => String(value).padStart(2, "0");

function ProjectVisual({ project, index, eager = false }: { project: FocusedProject; index: number; eager?: boolean }) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const hasImage = project.coverImage && project.coverImage !== failedSource;
  return (
    <div className={styles.visual} style={{ "--project-color": PALETTES[index % PALETTES.length] } as CSSProperties}>
      {hasImage ? (
        // Uploaded project media can come from any configured storage provider.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.coverImage!} alt={`${project.title} project preview`} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailedSource(project.coverImage)} />
      ) : (
        <div className={styles.artwork} aria-hidden="true" data-pattern={index % 3}>
          <span className={styles.artLabel}>NOX STUDIO / PROJECT {number(index + 1)}</span>
          <div className={styles.artShape}><i /><i /><i /></div>
          <strong dir="auto">{project.title}</strong>
          <span className={styles.artFoot}>{project.category || "Digital experience"}<span>↗</span></span>
        </div>
      )}
    </div>
  );
}

export default function ProjectsFocused({ projects = [], locale = "en" }: { projects?: FocusedProject[]; locale?: string }) {
  const base = `/${locale}/focused`;
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(12);

  const categories = [...new Set(projects.map(p => p.category?.trim()).filter((value): value is string => Boolean(value)))].sort();
  const filtered = projects.filter(p => (!category || p.category?.trim() === category) && `${p.title} ${p.category ?? ""} ${p.description ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  const visible = filtered.slice(0, limit);

  const featured = [...projects.filter(p => p.coverImage), ...projects.filter(p => !p.coverImage)].slice(0, 2);
  const projectIndex = (project: FocusedProject) => projects.findIndex(p => p.id === project.id);

  function resetFilters() {
    setCategory("");
    setQuery("");
    setLimit(12);

  }

  return (
    <div className={`${shared.page} ${styles.page}`}>
      <NoxNavbar active="our work" overlay />
      <main>
        <section className={styles.hero} aria-labelledby="work-title">
          <div className={styles.heroMeta}><p className={shared.label}><span />Ideas out in the world.</p><span className={styles.mono}>NOX® / SELECTED WORK</span></div>
          <div className={styles.heroBody}>
            <div className={styles.heroCopy}>
              <h1 id="work-title">Less talk.<br /><em>More proof.</em><span className={styles.asterisk} aria-hidden="true">✳</span></h1>
              <p>Good ideas deserve to get made. Here’s what happens when sharp thinking meets an unreasonable attention to detail.</p>
              <a className={shared.button} href="#project-index">Explore the work <span>↓</span></a>
            </div>
            {featured.length > 0 && <div className={styles.heroStack}>
              <span className={styles.stackCaption}>A FEW THINGS WE’VE PUT INTO THE WORLD</span>
              {featured.map((project, i) => <Link key={project.id} href={`${base}/work/${project.slug}`} className={styles.stackCard} aria-label={`View ${project.title}`}>
                <div className={styles.browserBar}><span><i /><i /><i /></span><span>{project.title}</span><ArrowUpRight size={12} /></div>
                <ProjectVisual project={project} index={projectIndex(project)} eager />
                <span className={styles.stackNumber}>0{i + 1} / IN FOCUS</span>
              </Link>)}
              <span className={styles.stamp} aria-hidden="true">BUILT WITH<br /><b>✳</b><br />INTENTION</span>
            </div>}
          </div>
          <div className={styles.heroFoot}><span><strong>{number(projects.length)}</strong> PROJECTS. ONE SHARED STANDARD.</span><a href="#in-focus">SCROLL FOR THE GOOD STUFF <span>↓</span></a></div>
        </section>

        <div className={styles.ribbon} aria-hidden="true"><div>{[0, 1, 2, 3].map(i => <span key={i}>LESS ORDINARY <b>✳</b> MORE INTENTION <b>✳</b> MADE BY NOX <b>✳</b></span>)}</div></div>

        {featured.length > 0 && <section className={styles.section} id="in-focus" aria-labelledby="featured-title">
          <div className={styles.sectionIntro}><div><p className={shared.label}><span />01 / In focus</p><h2 id="featured-title">A closer <em>look.</em></h2></div><p>Different challenges. Distinct outcomes.<br />The same obsession with getting it right.</p></div>
          <div className={styles.featuredGrid}>
            {featured.map((project, i) => <article className={styles.featuredCard} key={project.id}>
              <Link href={`${base}/work/${project.slug}`} className={styles.featuredLink} aria-label={`View ${project.title} project`}>
                <div className={styles.featuredMedia}><ProjectVisual project={project} index={projectIndex(project)} /><span className={styles.viewBadge}>View project <ArrowUpRight size={20} /></span><span className={styles.featuredNumber}>0{i + 1}</span></div>
                <div className={styles.projectHeading}><div><span className={styles.mono}>{project.category || "Digital experience"}</span><h3 dir="auto">{project.title}</h3></div><span className={styles.roundArrow}><ArrowUpRight size={24} /></span></div>
              </Link>
              {project.description && <p className={styles.featuredDescription} dir="auto">{project.description}</p>}
            </article>)}
          </div>
        </section>}

        <section className={`${styles.section} ${styles.archive}`} id="project-index" aria-labelledby="archive-title">
          <div className={styles.sectionIntro}><div><p className={shared.label}><span />02 / The collection</p><h2 id="archive-title">Every project.<br /><em>Its own story.</em></h2></div><p>Browse the collection. Find your kind of different.<br />Select a project to get into the details.</p></div>
          <div className={styles.toolbar}>
            <label className={styles.search}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10" cy="10" r="6" /><path d="m15 15 6 6" /></svg><span className={styles.srOnly}>Search projects</span><input type="search" value={query} placeholder="Find a project…" onChange={e => { setQuery(e.target.value); setLimit(12); }} /></label>
            <label className={styles.category}><span className={styles.srOnly}>Filter by industry</span><select value={category} onChange={e => { setCategory(e.target.value); setLimit(12); }}><option value="">All industries</option>{categories.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
            <span className={styles.resultCount} role="status" aria-live="polite">{number(filtered.length)} {filtered.length === 1 ? "PROJECT" : "PROJECTS"}</span>
          </div>
          {visible.length > 0 ? <div>
            <div className={styles.projectGrid}>
              {visible.map(project => <article key={project.id} className={styles.projectCard}>
                <Link href={`${base}/work/${project.slug}`} className={styles.cardLink} aria-label={`View ${project.title} project`}>
                  <div className={styles.cardMedia}>
                    <ProjectVisual project={project} index={projectIndex(project)} />
                    <span className={styles.cardNumber}>{number(projectIndex(project) + 1)} / NOX</span>
                    <span className={styles.cardOpen}><ArrowUpRight size={24} /></span>
                  </div>
                  <div className={styles.cardContent}>
                    <span className={styles.cardCategory} dir="auto">{project.category || "Digital experience"}</span>
                    <h3 dir="auto">{project.title}</h3>
                    {project.description && <p dir="auto">{project.description}</p>}
                    <span className={styles.cardCta}>View project <ArrowUpRight size={16} /></span>
                  </div>
                </Link>
              </article>)}
            </div>
            <div className={styles.archiveBottom}><span>SHOWING {number(visible.length)} OF {number(filtered.length)}</span>{visible.length < filtered.length && <button type="button" onClick={() => setLimit(current => current + 12)}>More good work <span>+</span></button>}</div>
          </div> : <div className={styles.empty}><span aria-hidden="true">↗</span><h3>{projects.length ? "No matches. Still plenty to discover." : "Good things are in the making."}</h3><p>{projects.length ? "Try a different name or industry." : "Our next projects will appear here."}</p>{projects.length > 0 && <button type="button" onClick={resetFilters}>Reset filters <span>↺</span></button>}</div>}
        </section>

        <section className={styles.nextProject}>
          <div className={styles.nextMeta}><p className={shared.label}><span />The next one could be yours</p><span className={styles.mono}>PROJECT {number(projects.length + 1)} / OPEN BRIEF</span></div>
          <Link href={`${base}/contact`} className={styles.nextLink}><h2>Let’s make<br /><em>some noise.</em></h2><span className={styles.nextArrow}><ArrowUpRight size={80} /></span></Link>
          <div className={styles.nextFoot}><p>You bring the ambition. We’ll bring the obsession.</p><Link className={shared.button} href={`${base}/contact`}>Start something great <span><ArrowUpRight size={20} /></span></Link></div>
        </section>
      </main>
      <NoxFooter />
    </div>
  );
}
