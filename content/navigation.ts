import { site } from "./site";
import { team } from "./team";
import type { NavItem } from "./types";

// UI labels only. Each points at a Home page section or at its own page.
export const navItems: NavItem[] = [
  { label: "Our Approach", href: "/#approach" },
  { label: "Educators", href: "/#educators" },
  { label: team.page.navLabel, href: "/academic-team" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Programs", href: "/#programs" },
  { label: "FAQs", href: "/#faqs" },
];

/** Opens the booking sheet. */
export const navCta = site.primaryCta;
