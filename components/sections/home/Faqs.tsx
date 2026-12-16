import { SplitHeadline } from "@/components/motion/SplitHeadline";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqs } from "@/content/home";

import { FaqList } from "./faqs/FaqList";
import { GlassQuestion } from "./faqs/GlassQuestion";

const HEADING_ID = "faqs-title";

export function Faqs() {
  return (
    <section
      id={faqs.anchor}
      aria-labelledby={HEADING_ID}
      className="relative bg-surface section-y"
    >
      <div className="container-ampy grid gap-10 tablet:gap-12 laptop:grid-cols-12 laptop:gap-x-12 desktop:gap-x-20">
        <div className="text-center laptop:sticky laptop:top-[calc(var(--header-h)+2rem)] laptop:col-span-5 laptop:self-start laptop:text-left">
          <SplitHeadline
            id={HEADING_ID}
            highlight={["Getting Started"]}
            className="text-h2 font-semibold"
          >
            {faqs.title}
          </SplitHeadline>
          <GlassQuestion />
        </div>
        <div className="mx-auto w-full max-w-[680px] laptop:col-span-7 laptop:max-w-none">
          <FaqList items={faqs.items} />
        </div>
      </div>
      <JsonLd
        data={{
          "@type": "FAQPage",
          mainEntity: faqs.items.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }}
      />
    </section>
  );
}
