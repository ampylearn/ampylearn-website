import { site } from "./site";
import type { NavItem } from "./types";

// UI labels only. Each points at a section of the Home page.
export const navItems: NavItem[] = [
  { label: "Our Approach", href: "/#approach" },
  { label: "Educators", href: "/#educators" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Programs", href: "/#programs" },
  { label: "FAQs", href: "/#faqs" },
  // Add when the page exists:
  // { label: "Academic Team", href: "/academic-team" },
];

/** Opens the booking sheet. */
export const navCta = site.primaryCta;
