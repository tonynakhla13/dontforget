/* The case studies showcased on the focused home page. Kept outside the client
   component so the server page can look up their uploaded media by slug. */

export type FocusedHomeProject = {
  slug:        string;
  name:        string;
  category:    string;
  description: string;
  did:         string[];
  tech:        string[];
  gif:         string;
  visual:      string;
};

export const FOCUSED_HOME_PROJECTS: FocusedHomeProject[] = [
  {
    slug:        "elia-clinic",
    name:        "Elia Clinic",
    category:    "Healthcare",
    description: "A clearer digital presence for a healthcare brand, built to help people understand the clinic, trust the services, and take the next step with less confusion.",
    did:         ["Website", "UX/UI", "Content flow", "SEO structure", "Responsive build"],
    tech:        ["Next.js", "React", "CMS", "Responsive UI"],
    gif:         "/creative/elia-clinic-scroll.mp4",
    visual:      "/creative/353706ca-1752-4775-8f6d-18ffc60338d9.jpeg",
  },
  {
    slug:        "montgab",
    name:        "Montgab",
    category:    "E-Commerce",
    description: "An online store experience shaped around easier browsing, clearer product paths, and a smoother buying journey — because shopping should not feel like solving a case.",
    did:         ["E-Commerce", "UX/UI", "Store structure", "Product flow", "Checkout thinking"],
    tech:        ["Shopify", "WooCommerce", "Custom Build", "Responsive UI"],
    gif:         "/creative/montgab-scroll.mp4",
    visual:      "/creative/53cb6a99-88d0-49b2-a250-bc678bc725aa.jpeg",
  },
  {
    slug:        "180-degrees",
    name:        "180 Degrees",
    category:    "Agency / Brand",
    description: "A digital identity and website direction built to make the brand easier to explain, easier to present, and easier to remember.",
    did:         ["Website", "Brand direction", "UX/UI", "Content structure", "Launch support"],
    tech:        ["Next.js", "GSAP", "Figma", "Vercel"],
    gif:         "/creative/180-degrees-scroll.mp4",
    visual:      "/creative/68e9e822-c689-4c3c-a35555e9a818.jpeg",
  },
];
