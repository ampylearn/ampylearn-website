import type { BookingPrefill } from "@/lib/store";

/* -------------------------------------------------------------- site + nav */

export type NavItem = { label: string; href: string };

export type SocialLink = {
  platform: "instagram" | "facebook" | "youtube" | "linkedin" | "x";
  url: string;
};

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
    /** E.164: "+", country code, number, no spaces. */
    phone: string | null;
    /** E.164 */
    whatsapp: string | null;
    /** "\n" starts a new line. */
    address: string | null;
    /** In the client's own words. */
    hours: string | null;
    /** A Google Maps share link from the client. Needs `address`. */
    mapUrl: string | null;
  };
  social: SocialLink[];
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

/* ----------------------------------------------------------- academic team */

export type Segment = { text: string; strong?: boolean };

export type Achievement = {
  id: string;
  /** Source bullet, not rendered as text. */
  emoji: string;
  /** The part before "→" (bold/normal segments in source order). */
  claim: Segment[];
  /** The part after "→". */
  benefit: string;
  /** Numeric strings inside `claim` that may count up. */
  countUp?: string[];
};

export type TeamPoint = { id: string; lead: string; body: Segment[] };

export type ParentReason = {
  id: string;
  /** The document's own number. */
  sourceNumber: number;
  title: string;
  body: string;
};

export type TeamContent = {
  /** `title` is the document's file title; the rest are UI labels. */
  page: {
    title: string;
    navLabel: string;
    homeLinkLabel: string;
    /** Said by the mentor at the door on the Home page, in turn. */
    welcome: string[];
    /** Names the button over the mentor, for screen readers. */
    welcomeTap: string;
  };
  hero: {
    h1: string;
    subheading: string;
    paragraphs: Segment[][];
    /** Decorative visual only: split from paragraph 2. */
    institutions: string[];
  };
  excellence: {
    headingEmoji: string;
    heading: string;
    items: Achievement[];
    closingLine: string;
  };
  experience: {
    heading: string;
    lead: string;
    paragraph1: Segment[];
    /** Styling only: already inside `paragraph1`. */
    challengeExamples: string[];
    curricula: { label: string; items: string[] };
    examinations: { label: string; items: string[] };
    paragraph2: Segment[];
    closingTriad: string;
    /** Split from `closingTriad`. */
    closingTriadParts: string[];
  };
  parentsChoose: { heading: string; items: ParentReason[] };
  curious: { headingEmoji: string; heading: string; items: TeamPoint[] };
  /** Reused Home page copy. */
  cta: { button: string; trustLine: string };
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
