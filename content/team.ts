// VERBATIM client copy from "Meet the AmpyLearn Academic Team.docx", except
// `page` (file title + UI labels), `hero.highlights` (added by the client on
// 2026-12-20) and `cta` (reused Home page copy). Wording the client changed
// later is listed in scripts/lib/sources.mjs.
// Do not edit the wording: npm run check:team-source compares it to the document.
import { hero as homeHero } from "./home";
import { site } from "./site";
import type { TeamContent } from "./types";

/**
 * "sequential" shows 01–04 in order. Change to "source" to show the document's
 * own numbers (1, 2, 3, 5).
 */
export const PARENTS_NUMBERING = "sequential" as "sequential" | "source";

export const team: TeamContent = {
  page: {
    title: "Meet the AmpyLearn Academic Team",
    navLabel: "Academic Team",
    homeHeading: "Meet the Brilliant Minds Shaping AmpyLearn Excellence",
    welcome: "Come in, meet our team!",
  },

  hero: {
    h1: "The Brilliant Minds Shaping AmpyLearn Excellence",
    subheading: "Why AmpyLearn Cares for Your Child's Excellence!",
    paragraphs: [
      [
        {
          text: "Choosing an Educator means trusting someone with your child's confidence, not only their marks. So we built a team that has done both: excelled at the highest academic level and spent years helping children learn, one at a time.",
        },
      ],
      [
        {
          text: "The AmpyLearn Academic Team brings together young Educators (Ed.) from some of India's most respected institutions: ",
        },
        {
          text: "IIT (BHU) Varanasi, Miranda House and the University of Delhi, Banaras Hindu University",
          strong: true,
        },
        {
          text: ", and leading state universities. They sat the same exams your child is preparing for, not long ago, and they came out at the top.",
        },
      ],
    ],
    highlights: [
      "Concept Clarity",
      "Personalised Learning",
      "Student Centric Road Maps",
      "Self Learning Techniques",
    ],
  },

  excellence: {
    headingEmoji: "🏆",
    heading: "The Proven Excellence Behind AmpyLearn",
    items: [
      {
        id: "physics-gold-medalist",
        emoji: "🏅",
        claim: [
          { text: "National Topper & Gold Medalist in Physics", strong: true },
          { text: " (Indian Association of Physics Teachers)" },
        ],
        benefit:
          "Your child learns Physics from someone ranked among the best in the country.",
      },
      {
        id: "cuet-pg-rank-1",
        emoji: "🥇",
        claim: [{ text: "All India Rank 1 in CUET PG", strong: true }],
        benefit:
          "Learning from a national No. 1 shows your child what's possible.",
        countUp: ["1"],
      },
      {
        id: "iit-jam-top-300",
        emoji: "📈",
        claim: [
          { text: "Top-300 All India Ranks in IIT JAM Physics", strong: true },
          { text: ", one of India's toughest science entrance exams" },
        ],
        benefit:
          "Your child learns from mentors who have cracked high-pressure exams, and can teach them how.",
        countUp: ["300"],
      },
      {
        id: "csir-net-jrf",
        emoji: "🔬",
        claim: [
          {
            text: "CSIR NET–JRF qualified, with All India Ranks in the top 130",
            strong: true,
          },
        ],
        benefit:
          "This is India's national benchmark for researchers. Your child learns concepts at their deepest level, not just the textbook surface.",
        countUp: ["130"],
      },
      {
        id: "jee-main-jest",
        emoji: "🎯",
        claim: [
          { text: "99+ percentile in JEE Main Physics", strong: true },
          { text: " and " },
          { text: "JEST qualified", strong: true },
        ],
        benefit:
          "For JEE and NEET aspirants: guidance from those who've already done it.",
        countUp: ["99"],
      },
      {
        id: "maths-ctet-bed",
        emoji: "👩‍🏫",
        claim: [
          {
            text: "M.Sc. Gold Medalist in Mathematics, with CTET and B.Ed. qualified teachers trained in child development",
            strong: true,
          },
        ],
        benefit:
          "They understand how your child thinks and learns, not just the subject.",
      },
      {
        id: "springer-research",
        emoji: "📖",
        claim: [
          {
            text: "Research published in an international Springer journal",
            strong: true,
          },
        ],
        benefit:
          "Curiosity is built into how we teach, and it rubs off on your child.",
      },
      {
        id: "cgpa-board-results",
        emoji: "⭐",
        claim: [
          {
            text: "CGPAs up to 9.88 and board results of 96–98.8%",
            strong: true,
          },
        ],
        benefit:
          "They know the study habits that earn top marks, and they'll pass those on.",
        countUp: ["9.88", "96", "98.8"],
      },
      {
        id: "medical-background",
        emoji: "🩺",
        claim: [
          { text: "Educators with a medical background", strong: true },
          { text: " (Ayurvedic Medicine & Surgery)" },
        ],
        benefit:
          "Biology and Chemistry come alive through real-world, health-based examples.",
      },
      {
        id: "best-math-mentor",
        emoji: "🏆",
        claim: [
          {
            text: '"Best Math Mentor" award for student success',
            strong: true,
          },
        ],
        benefit:
          "We're recognised not only for what our Educators achieved, but for what their learners achieved.",
      },
    ],
    closingLine: "All that excellence, focused on one child: Yours.",
  },

  experience: {
    heading: "Experience Your Child Can Rely On",
    lead: "Every child deserves an approach designed around their unique potential, not a standardised script.",
    paragraph1: [
      {
        text: "Our Educators (Ed.) bring substantial experience in live virtual instruction and individualised academic mentorship. They have guided students through rigorous national and international examinations. Along the way, they have addressed every form of academic challenge: a student struggling with mathematical concepts, a high achiever whose performance has declined, an aspirant facing pressure before a competitive examination. ",
      },
      {
        text: "They possess the expertise to restore clarity, confidence and consistent progress.",
        strong: true,
      },
    ],
    challengeExamples: [
      "a student struggling with mathematical concepts",
      "a high achiever whose performance has declined",
      "an aspirant facing pressure before a competitive examination",
    ],
    curricula: {
      label: "Curricula:",
      items: [
        "CBSE",
        "ICSE",
        "State Boards",
        "US Curriculum",
        "Cambridge AS & A Level",
      ],
    },
    examinations: {
      label: "Examinations:",
      items: ["JEE Main", "JEE Advanced", "NEET", "CUET"],
    },
    paragraph2: [
      { text: "This experience now goes entirely into " },
      {
        text: "your Child's Personalised One-to-One Interactive AmpyLearn Sessions",
        strong: true,
      },
      {
        text: ", each designed around your child's way of thinking, their specific learning gaps and their academic goals, wherever in the world your family may be.",
      },
    ],
    closingTriad:
      "Undivided attention. Unhurried learning. Uncompromising excellence, delivered to your child, wherever they are.",
    closingTriadParts: [
      "Undivided attention.",
      "Unhurried learning.",
      "Uncompromising excellence, delivered to your child, wherever they are.",
    ],
  },

  parentsChoose: {
    heading: "Why parents choose AmpyLearn over every other option",
    // ⚠ CLIENT: the source skips point 4. If a 4th point is supplied, insert it here with sourceNumber 4.
    items: [
      {
        id: "learners-recently",
        sourceNumber: 1,
        title: "Educators who were Enthusiastic Learners Recently.",
        body: 'Our team walked the Grade 6–12 path only a few years ago. They remember the confusion, the pressure and the "aha" moments, so your child feels understood rather than lectured.',
      },
      {
        id: "experts-in-learning",
        sourceNumber: 2,
        title: "Experts in learning, not just subjects.",
        body: "Our team includes CTET-certified, B.Ed.-trained educators and experienced curriculum designers. Being brilliant at Physics is not enough on its own: they know how to find the gap your child missed years ago and fix it at the root.",
      },
      {
        id: "every-board-every-goal",
        sourceNumber: 3,
        title: "Every board, every goal, one team.",
        body: "Whether your child needs calm board-exam preparation, strong foundations in Grade 6, or a serious push for JEE or NEET, someone on our team has already guided learners down that road.",
      },
      {
        id: "parents-and-educators",
        sourceNumber: 5,
        title: "Parents and Educators, One Team.",
        body: "You know your child best, and our Educators know how to help them learn. Through regular progress updates, parent–Educator meetings and honest feedback, we work as one team. You'll always know where your child stands and what comes next.",
      },
    ],
  },

  curious: {
    headingEmoji: "💡",
    heading: "Why Learners Stay Curious Here",
    items: [
      {
        id: "no-judgment",
        lead: "No judgment, ever.",
        body: [
          {
            text: 'It\'s just your child and their Educator (Ed.), so every "silly" question is welcome, and every question leads somewhere new.',
          },
        ],
      },
      {
        id: "learning-by-doing",
        lead: "Learning by doing.",
        body: [
          {
            text: "Learners explore Physics, Chemistry, Maths and Biology through interactive simulations: they change variables, test ideas and see the results live, instead of memorising.",
          },
        ],
      },
      {
        id: "educators-they-look-up-to",
        lead: "Educators they look up to.",
        body: [
          {
            text: "It's inspiring to learn from someone who ranks among the nation's best, and who still takes time to ask, \"How are you feeling about this chapter?\"",
          },
        ],
      },
      {
        id: "smart-methods",
        lead: "Smart methods, real understanding.",
        body: [
          {
            text: "Learners pick up the problem-solving techniques top achievers use, built on solid concepts rather than blind formulas.",
          },
        ],
      },
      {
        id: "same-educator",
        lead: "Same Educator, every week.",
        body: [
          {
            text: "Working with the same person builds trust, trust builds confidence, and confident learners stay curious.",
          },
        ],
      },
    ],
  },

  cta: {
    button: site.primaryCta,
    trustLine: homeHero.trustLine,
  },
};
