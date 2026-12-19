// VERBATIM client copy, except `errors`, `ui` and `messages` (UI microcopy).
import { hero } from "./home";
import { site } from "./site";
import type { FormField, SelectOption } from "./types";

const options = (...labels: string[]): SelectOption[] =>
  labels.map((label) => ({ value: label, label }));

export const booking = {
  title: site.primaryCta,
  trustLine: hero.trustLine,
  fields: {
    parentName: {
      label: "Parent's Full Name",
      type: "text",
      required: true,
      errors: { required: "Please enter the parent's full name." },
    },
    phone: {
      label: "WhatsApp / Mobile Number",
      type: "tel",
      required: true,
      errors: {
        required: "Please enter a mobile number.",
        invalid: "Please enter a valid mobile number.",
      },
    },
    pupilName: {
      label: "Learner's Name",
      type: "text",
      required: true,
      errors: { required: "Please enter the learner's name." },
    },
    grade: {
      label: "Current Grade Level",
      type: "select",
      required: true,
      options: options(
        "Grade 6",
        "Grade 7",
        "Grade 8",
        "Grade 9",
        "Grade 10",
        "Grade 11",
        "Grade 12",
      ),
      errors: { required: "Please select a grade." },
    },
    board: {
      label: "School Board",
      type: "select",
      required: true,
      options: options("CBSE", "ICSE", "State Board", "International", "Other"),
      errors: { required: "Please select a board." },
    },
    subjects: {
      label: "Primary Focus Area / Subject(s)",
      type: "multi",
      required: true, // at least one
      options: options(
        "Physics",
        "Chemistry",
        "Mathematics",
        "Biology",
        "General Science",
      ),
      errors: { required: "Please select at least one subject." },
    },
    challenge: {
      label: "One Quick Question (Optional)",
      question:
        "What is the biggest challenge your learner currently faces in their studies?",
      type: "textarea",
      required: false,
    },
  } satisfies Record<string, FormField>,
  submit: "Request My Free Exploration Session",
  // Shown after a booking. At least one of the two must be set.
  successTitle: null as string | null,
  // ⚠ TEMP COPY, not in the source. Put in the client's wording, then set
  // successApproved to true.
  successMessage: "Thank you! Your request has been received." as string | null,
  successApproved: false,
  ui: {
    next: "Next",
    back: "Back",
    close: "Close",
    home: "Back to home",
    select: "Select",
    country: "Country code",
    sending: "Sending",
    progress: "Progress",
    discardTitle: "Discard your details?",
    discardCancel: "Cancel",
    discardConfirm: "Discard",
  },
  messages: {
    invalid: "Please check the highlighted fields.",
    failed: "Something went wrong. Please try again.",
    tooMany: "Too many requests. Please try again in a few minutes.",
  },
};
