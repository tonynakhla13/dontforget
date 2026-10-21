"use client";
import ServicesHeroVisual from "./ServicesHeroVisual";

import Link from "next/link";
import { useParams } from "next/navigation";
import { NoxNavbar, NoxFooter, ArrowUpRight } from "./NoxShared";
import shared from "./AboutFocused.module.css";
import styles from "./ServicesFocused.module.css";
import ServiceShowcase from "./ServiceShowcase";
const SERVICES = [
  {
    n:        "01",
    slug:     "web-development",
    title:    "Web Development",
    tag:      "Sites, apps & platforms",
    body:     "We build fast, scalable digital products that perform under pressure and look impossible to ignore. From marketing sites to full-stack web applications — everything is engineered to convert, load in milliseconds, and hold up at scale.",
    delivers: ["Landing pages", "Marketing sites", "Web apps", "Dashboards", "CMS integration", "APIs & backends"],
    tech:     ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "Prisma", "Vercel", "Tailwind"],
    icon: (
      <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2"/>
        <path d="M8 21h8M12 17v4"/>
        <polyline points="9 9 6 12 9 15"/>
        <polyline points="15 9 18 12 15 15"/>
      </svg>
    ),
  },
  {
    n:        "02",
    slug:     "ui-ux-design",
    title:    "UI / UX Design",
    tag:      "Research, systems & prototypes",
    body:     "We start with behavior before aesthetics. Every interface is grounded in how real users think — not how designers imagine they think. The result is work that feels obvious, reduces friction, and converts better than it looks.",
    delivers: ["UX research", "Wireframes", "Design systems", "Prototypes", "Usability testing", "Handoff specs"],
    tech:     ["Figma", "Framer", "Maze", "Hotjar", "Lottie", "Storybook"],
    icon: (
      <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 2 7 12 12 22 7"/>
        <polyline points="2 17 12 22 22 17"/>
        <polyline points="2 12 12 17 22 12"/>
      </svg>
    ),
  },
  {
    n:        "03",
    slug:     "ecommerce",
    title:    "E-Commerce",
    tag:      "Shopify, WooCommerce & custom",
    body:     "Stores engineered around one goal — selling more. We handle everything from storefront design to checkout flow, payment integration, and post-purchase experience. Every decision is made with conversion rate in mind.",
    delivers: ["Shopify builds", "WooCommerce", "Custom storefronts", "Product pages", "Checkout optimisation", "Subscription setup"],
    tech:     ["Shopify", "WooCommerce", "Salla", "Stripe", "Klaviyo", "Recharge"],
    icon: (
      <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 01-8 0"/>
      </svg>
    ),
  },
  {
    n:        "04",
    slug:     "mobile-apps",
    title:    "Mobile Apps",
    tag:      "iOS, Android & React Native",
    body:     "Native-feeling apps built for real users. Tight onboarding, frictionless flows, and retention mechanics baked in from day one — not bolted on after launch. We ship on both platforms without doubling the timeline.",
    delivers: ["iOS apps", "Android apps", "React Native", "Onboarding flows", "Push notifications", "App Store submission"],
    tech:     ["React Native", "Expo", "Swift", "Kotlin", "Firebase", "RevenueCat"],
    icon: (
      <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="2"/>
        <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth={2.5}/>
      </svg>
    ),
  },
  {
    n:        "05",
    slug:     "seo-site-health",
    title:    "SEO & Site Health",
    tag:      "Technical, content & AI search",
    body:     "SEO that compounds. We combine technical audits, content architecture, and Core Web Vitals optimisation with AI search visibility strategies — the kind of work that keeps paying back long after the engagement ends.",
    delivers: ["Technical audits", "Content strategy", "Core Web Vitals", "Schema markup", "Link building", "AI search readiness"],
    tech:     ["Ahrefs", "Semrush", "Search Console", "Screaming Frog", "PageSpeed", "Clearscope"],
    icon: (
      <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/>
        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    ),
  },
  {
    n:        "06",
    slug:     "crm-systems",
    title:    "CRM Platforms",
    tag:      "Bookings, pipelines & automations",
    body:     "Custom operational systems built around how your team actually works. Booking engines, sales pipelines, client dashboards, and internal tools — designed to reduce manual work and give leadership real-time visibility.",
    delivers: ["Booking systems", "Sales pipelines", "Client portals", "Role-based access", "Automations", "Analytics dashboards"],
    tech:     ["HubSpot", "Notion", "Airtable", "Zapier", "Make", "Supabase"],
    icon: (
      <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3"/>
        <circle cx="6" cy="12" r="3"/>
        <circle cx="18" cy="19" r="3"/>
        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
      </svg>
    ),
  },
];

function Label({ children }: { children: React.ReactNode }) {
  return <p className={shared.label}><span />{children}</p>;
}

export default function ServicesFocused() {
  const params = useParams();
  const base = `/${typeof params.lang === "string" ? params.lang : "en"}/focused`;

  return (
    <div className={`${shared.page} ${styles.page}`}>
      <NoxNavbar active="services" overlay />
      <main>
        <section className={shared.hero} aria-labelledby="services-title">
          <div className={shared.heroMeta}>
            <Label>One studio. Every moving part.</Label>
            <span className={shared.meta}>OUR SERVICES / 01—06</span>
          </div>
          <div className={`${shared.heroGrid} ${styles.heroGrid}`}>
            <div className={shared.heroCopy}>
              <h1 id="services-title">Six disciplines.<br /><span className={shared.impact}>One studio<span className={shared.period}>.</span></span></h1>
              <p>From naming the thing to launching it — we cover the full spectrum of what makes a brand impossible to forget.</p>
              <div className={shared.actions}>
                <Link className={shared.button} href={`${base}/contact`}>Start a project <span><ArrowUpRight size={19} /></span></Link>
                <a className={shared.textLink} href="#services">Explore our services <span>↓</span></a>
              </div>
            </div>
            <ServicesHeroVisual />
          </div>
          <div className={shared.heroBottom}><span>STRATEGY, CRAFT &amp; A LITTLE OBSESSION.</span><a href="#services">SCROLL TO DISCOVER <span>↓</span></a></div>
        </section>

        <section id="services" className={shared.section} aria-labelledby="capabilities-title">
          <div className={shared.sectionTop}><Label>01 / What we do</Label><span className={shared.meta}>BUILT TO WORK. MADE TO MATTER.</span></div>
          <div className={shared.sectionHeading}><h2 id="capabilities-title">Everything you need.<br /><em>Nothing forgettable.</em></h2><p>Specialist thinking. Connected execution.<br />Pick a discipline, or bring us the whole picture.</p></div>
          <ServiceShowcase services={SERVICES} base={base} />
        </section>

        <section className={`${shared.section} ${styles.process}`} aria-labelledby="approach-title">
          <div className={shared.sectionTop}><Label>02 / How we work</Label><span className={shared.meta}>GOOD PEOPLE. CLEAR EXPECTATIONS.</span></div>
          <div className={shared.sectionHeading}><h2 id="approach-title">The right questions.<br /><em>Then the right work.</em></h2><p>A focused team, an honest conversation,<br />and a shared commitment to the details.</p></div>
          <div className={styles.principles}>
            {[
              { label: "No retainers, no billable hours", detail: "You pay for outcomes, not time." },
              { label: "Direct access to the makers", detail: "You talk to the people doing the work." },
              { label: "Ship in 4–8 weeks", detail: "Most projects don't need to take longer." },
              { label: "Radical honesty always", detail: "If something won't work, we say so first." },
            ].map((item, i) => <div key={item.label}><span>0{i + 1}</span><h3>{item.label}</h3><p>{item.detail}</p></div>)}
          </div>
        </section>

        <section className={shared.cta}>
          <Label>The next good thing starts with a conversation</Label>
          <h2>Got a big idea?<br /><em>Let’s make it real.</em><span aria-hidden="true">↗</span></h2>
          <Link className={shared.button} href={`${base}/contact`}>Let’s make it happen <span><ArrowUpRight size={20} /></span></Link>
          <p>Good people. Clear thinking. Something unforgettable.</p>
        </section>
      </main>
      <NoxFooter />
    </div>
  );
}
