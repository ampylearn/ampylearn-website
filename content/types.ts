import type { BookingPrefill } from "@/lib/store";

/* -------------------------------------------------------------- site + nav */

export type NavItem = { label: string; href: string };

export type SiteContent = {
  brand: string;
  initiativeLine: string;
  legalName: string;
  footerLegal: string;
  /** Contains {year}, replaced at render. */
  copyright: string;
  footerLinks: NavItem[];
  description: string;
  primaryCta: string;
  /** null = not supplied by the client yet: render nothing. */
  contact: {
    email: string | null;
    phone: string | null;
    whatsapp: string | null;
    address: string | null;
  };
  social: NavItem[];
};

/* -------------------------------------------------------------------- home */

export type HeroContent = {
  headline: string;
  /** Styling only: parts of `headline`. */
  headlineHighlights: string[];
  subheadline: string;
  cta: string;
  trustLine: string;
};

export type Challenge = {
  id: string;
  number: number;
  /** As in the source: "Challenge 1: …" */
  title: string;
  /** `title` without the "Challenge N: " prefix. */
  shortTitle: string;
  whatHappens: string;
  solutionTitle: string;
  solutionBody: string;
};

export type ChallengesContent = {
  anchor: string;
  title: string;
  intro: string;
  whatHappensLabel: string;
  solutionLabel: string;
  /** Already inside item 5: names the pendulum for screen readers. */
  lbdLabel: string;
  items: Challenge[];
};

export type ParentsChooseContent = {
  title: string;
  paragraphs: string[];
  /** Styling only: already inside paragraph 1. */
  emphasisSentence: string;
};

export type TeamEntry = { id: string; name: string; body: string };

export type EducatorsContent = {
  anchor: string;
  title: string;
  paragraphs: string[];
  subjects: string[];
  teamsHeading: string;
  teams: TeamEntry[];
};

export type Step = {
  id: string;
  number: number;
  /** As in the source: "Step 1: …" */
  title: string;
  /** `title` without the "Step N: " prefix. */
  shortTitle: string;
  body: string;
};

export type StepsContent = { anchor: string; title: string; items: Step[] };

export type ProgramBand = {
  /** Also the booking prefill: openBooking({ gradeBand: band.id }) */
  id: NonNullable<BookingPrefill["gradeBand"]>;
  grades: string;
  tagline: string;
  body: string;
  gradeOptions: string[];
};

export type ProgramsContent = {
  anchor: string;
  title: string;
  bands: ProgramBand[];
  boardsLine: string;
  /** Split from `boardsLine`. */
  boardsPills: string[];
};

export type Faq = { id: string; question: string; answer: string };

export type FaqsContent = { anchor: string; title: string; items: Faq[] };

export type ClosingContent = {
  quote: string;
  attribution: string;
  subtext: string;
  cta: string;
};

/* ----------------------------------------------------------------- booking */

export type SelectOption = { value: string; label: string };

export type FormField = {
  label: string;
  required: boolean;
  /** UI microcopy. */
  errors?: { required?: string; invalid?: string };
} & (
  | { type: "text" | "tel" }
  | { type: "textarea"; question: string }
  | { type: "select" | "multi"; options: SelectOption[] }
);
