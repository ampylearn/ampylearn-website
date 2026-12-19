// VERBATIM client copy. Do not edit the wording.
import type {
  Challenge,
  ChallengesContent,
  ClosingContent,
  EducatorsContent,
  FaqsContent,
  HeroContent,
  ParentsChooseContent,
  ProgramsContent,
  Step,
  StepsContent,
} from "./types";

/** "Challenge 1: Title" → "Title" */
const withoutPrefix = (title: string) =>
  title.replace(/^(Challenge|Step) \d+: /, "");

const challenge = (
  number: number,
  item: Omit<Challenge, "id" | "number" | "shortTitle">,
): Challenge => ({
  id: `challenge-${number}`,
  number,
  shortTitle: withoutPrefix(item.title),
  ...item,
});

const step = (
  number: number,
  item: Omit<Step, "id" | "number" | "shortTitle">,
): Step => ({
  id: `step-${number}`,
  number,
  shortTitle: withoutPrefix(item.title),
  ...item,
});

export const hero: HeroContent = {
  headline:
    "When a child feels understood, curiosity leads, and learning becomes discovery.",
  headlineHighlights: ["curiosity", "discovery."],
  subheadline:
    "Every child learns differently—and at AmpyLearn, they never have to learn alone. What if your child actually looked forward to studying? Our 1-on-1 live virtual e-learning platform for Grades 6 through 12 goes beyond standard classes to build a learning space designed just for them. We pinpoint hidden learning gaps, craft a personalized roadmap and learning module, and thoughtfully match your child with a mentor who aligns with their mindset—creating a safe, judgment-free space where hesitation disappears and no doubt goes unasked. Because when the fear of learning fades, curiosity takes over—building lasting confidence, helping your child fall in love with learning, and amplifying their academic growth in a way you can truly be proud of.",
  cta: "Start Your Free Exploration Session",
  trustLine: "No obligation. Discover how your child's mind learns best.",
};

export const challenges: ChallengesContent = {
  anchor: "approach",
  title: "Why Good Students Struggle—And How We Make Their Learning Effortless",
  intro:
    "Most children don't struggle because subjects are too hard; they struggle because standard classrooms and online tuitions are built around the teacher, not the learner. We designed AmpyLearn by tackling the top hurdles learners face head-on:",
  whatHappensLabel: "What Happens to Your Learner",
  solutionLabel: "The AmpyLearn Solution",
  lbdLabel: "Learn By Doing (LBD)",
  items: [
    challenge(1, {
      title: "Challenge 1: Teacher-Centric Lectures That Put Minds to Sleep",
      whatHappens:
        "In traditional classrooms and batch tuitions, the entire focus is on the teacher finishing their slides or script. The learner is treated as a passive spectator, causing attention to drift.",
      solutionTitle: "Radically Student-Centric Learning.",
      solutionBody:
        "Our Educators (Ed.) invert the traditional model. Every session revolves around the learner's active participation, mindset, and voice—turning passive listeners into curious, engaged thinkers.",
    }),
    challenge(2, {
      title:
        'Challenge 2: Giving Them What They "Want" vs. What They Actually "Need"',
      whatHappens:
        "Often, a child (or parent) asks for help with a difficult current-chapter homework problem, while ignoring the rotting foundational gap from two years ago that caused it in the first place.",
      solutionTitle: "Personalized Over Customized.",
      solutionBody:
        "Customized learning just gives you what you ask for. Personalized learning gives you what you actually need. Our Educators look beneath surface-level requests, diagnosing root-cause learning gaps and delivering the precise structural support required for true mastery.",
    }),
    challenge(3, {
      title: "Challenge 3: Fear of Asking Questions in Front of Peers",
      whatHappens:
        "Most learners hold back their real doubts because they worry classmates will judge them, turning unasked questions into exam anxiety.",
      solutionTitle: "100% Private, Judgment-Free Mentorship.",
      solutionBody:
        "With zero classmates in the room, your learner enjoys complete psychological safety to pause, question, and explore ideas openly.",
    }),
    challenge(4, {
      title: "Challenge 4: Unspotted Learning Gaps from Earlier Grades",
      whatHappens:
        "A child struggling in senior grades is almost always tripping over a small basic missed in earlier years, which batch tuitions never pause to fix.",
      solutionTitle: "Diagnostic Gap-Mapping & Root-Cause Remediation.",
      solutionBody:
        "We pinpoint the exact foundational roots your learner missed and build a step-by-step roadmap to bridge them seamlessly alongside schoolwork.",
    }),
    challenge(5, {
      title:
        "Challenge 5: Abstract Theories & Rote Memorization Without Visualization",
      whatHappens:
        "Under exam pressure, learners cram formulas and diagrams blindly without ever visualizing how they work in reality—losing interest and forgetting concepts weeks later.",
      solutionTitle: "Learn By Doing (LBD) Through Interactive Simulations.",
      solutionBody:
        "Rather than forcing passive memorization, our Educators (Ed.) guide learners through dedicated simulation platforms. Learners manipulate variables, test hypotheses, and observe real-time outcomes—turning abstract theories into intuitive, hands-on discoveries.",
    }),
  ],
};

export const parentsChoose: ParentsChooseContent = {
  title: "Aligned With Your Learner's Journey—Every Step of the Way",
  paragraphs: [
    "When learning is strictly student-centric—focusing on what your child needs rather than just what they ask for, powered by hands-on Learn By Doing simulations—something incredible happens. Studying stops being a daily battle of wills at home.",
    "Instead of pushing your child to open a book, you watch them lean in, ask better questions, and take pride in solving tough problems on their own. That is why thoughtful parents conclude that AmpyLearn is the right long-term learning partner for their child.",
  ],
  emphasisSentence: "Studying stops being a daily battle of wills at home.",
};

export const educators: EducatorsContent = {
  anchor: "educators",
  title: "Young Minds from Premier Universities, United Under One Roof",
  paragraphs: [
    "Behind every effortless learning experience is a mentor who prioritizes the learner above all else. AmpyLearn brings together a passionate collective of young academic minds from India's top universities under one roof—united by a single mission: to elevate your learner's academic journey.",
    "Every mentor carries the title Ed. (Educator), signifying a dedicated guide whose focus is entirely on learner learning rather than teacher lecturing. Because our Educators have walked the same academic path recently, they relate effortlessly to Grades 6 to 12 learners, turning intimidating topics in Physics, Chemistry, Mathematics, and Biology (PCMB) into engaging, curiosity-sparking conversations.",
  ],
  subjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
  teamsHeading: "Supported by Our Specialized Internal Teams:",
  teams: [
    {
      id: "excellence",
      name: "Ampy Excellence Team",
      body: "Ensures every Learner and Educator (Ed.) maintains the highest standard of mentorship and student-centric focus.",
    },
    {
      id: "architect",
      name: "Ampy Architect Team",
      body: "Continuously designs interactive learning frameworks, diagnostic gap-remediation roadmaps, and Learn By Doing (LBD) simulation platforms.",
    },
    {
      id: "expansion-talent",
      name: "Ampy Expansion Team & Ampy Talent Team",
      body: "Dedicated to growing our community of exceptional mentors and reaching families who value true personalized education.",
    },
  ],
};

export const steps: StepsContent = {
  anchor: "how-it-works",
  title: "Experience the Difference in 3 Simple Steps",
  items: [
    step(1, {
      title: "Step 1: Start Your Free Exploration Session",
      body: "Tell us your learner's grade, board, and subjects. We'll schedule a relaxed, zero-pressure exploratory session at a time that fits your family's routine.",
    }),
    step(2, {
      title:
        "Step 2: See the Student-Centric Connection & Receive Your Roadmap",
      body: "Watch how your Educator focuses entirely on your child's needs rather than rushing through a script. Afterward, we walk you through the specific learning gaps we identified and our personalized plan to fix them.",
    }),
    step(3, {
      title: "Step 3: Watch Fear Turn Into Curiosity Week by Week",
      body: "With consistent weekly mentorship and interactive LBD modules focused on what your child truly needs, you'll see your learner gain steady confidence and master core concepts effortlessly.",
    }),
  ],
};

export const programs: ProgramsContent = {
  anchor: "programs",
  title: "Personalised Mentorship for Grades 6 to 12",
  bands: [
    {
      id: "6-8",
      grades: "Grades 6 – 8",
      tagline: "Igniting Curiosity & Strong Roots",
      body: "Eliminating subject fear early by building rock-solid foundations in Mathematics and Science through student-centric, interactive sessions.",
      gradeOptions: ["Grade 6", "Grade 7", "Grade 8"],
    },
    {
      id: "9-10",
      grades: "Grades 9 – 10",
      tagline: "Board Readiness Without Stress",
      body: "Closing lingering foundational gaps and following a calm, structured roadmap across core sciences and mathematics so board exams feel clear, logical, and manageable.",
      gradeOptions: ["Grade 9", "Grade 10"],
    },
    {
      id: "11-12",
      grades: "Grades 11 – 12",
      tagline: "Deep Conceptual Mastery in PCMB",
      body: "Personalised high-stakes mentorship from top-university Educators. We cut through the complexity of Physics, Chemistry, Mathematics, and Biology using simulations and LBD frameworks tailored to your learner's exact mindset.",
      gradeOptions: ["Grade 11", "Grade 12"],
    },
  ],
  boardsLine:
    "Aligned with CBSE, ICSE, State Boards, and International Curricula.",
  boardsPills: ["CBSE", "ICSE", "State Boards", "International Curricula"],
};

export const faqs: FaqsContent = {
  anchor: "faqs",
  title: "Questions Parents Ask Before Getting Started",
  items: [
    {
      id: "personalized-vs-customized",
      question:
        'What do you mean by "Personalized Learning over Customized Learning"?',
      answer:
        "Customization usually means giving a student exactly what they ask for (e.g., just helping with today's homework). Personalization means diagnosing what the student truly needs—uncovering hidden gaps from past grades and building the underlying foundation so they can solve tomorrow's problems independently.",
    },
    {
      id: "learn-by-doing",
      question: 'How does the "Learn By Doing" (LBD) simulation approach work?',
      answer:
        "Instead of memorizing flat formulas from a textbook, learners use interactive simulation modules during sessions where they can actively test hypotheses, manipulate variables, and visualize scientific or mathematical concepts in real-time. This builds deep, intuitive understanding rather than short-term rote memory.",
    },
    {
      id: "subjects-and-grades",
      question: "Which subjects and grades do you specialize in?",
      answer:
        "We specialize in Grades 6 through 12 across all major boards, with primary academic depth anchored in Physics, Chemistry, Mathematics, and Biology (PCMB).",
    },
    {
      id: "learners-and-educators",
      question:
        'Why do you call students "Learners" and mentors "Educators" (Ed.)?',
      answer:
        "Words define responsibility. Calling our mentors Educators (Ed.) reflects their commitment to understanding how a child thinks and learns—not just lecturing. Calling students Learners honors the personal mentorship bond.",
    },
    {
      id: "same-educator",
      question: "Will my learner have the same Educator consistently?",
      answer:
        "Yes. True student-centric mindset mapping and trust require continuity. Once paired, your learner learns with the same dedicated Educator every week.",
    },
  ],
};

export const closing: ClosingContent = {
  quote:
    "An equation has no meaning until a young mind discovers the truth behind it.",
  attribution: "— In the Spirit of Srinivasa Ramanujan",
  subtext:
    "Give your learner a student-centric learning space where curiosity leads every session—backed by personalized mentorship and hands-on Learn By Doing simulations.",
  cta: "Start Your Free Exploration Session Today",
};
