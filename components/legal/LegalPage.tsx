import "./legal.css";

import { BookingTrigger } from "@/components/booking/BookingTrigger";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { Toaster } from "@/components/ui/sonner";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbs, webPage } from "@/components/seo/structuredData";
import type { LegalDoc } from "@/content/legal/types";
import { site } from "@/content/site";

import { BackToTop } from "./BackToTop";
import { HeadingLink } from "./HeadingLink";
import { LegalBlocks } from "./LegalBlocks";
import { TocPanel, TocSidebar } from "./TableOfContents";

/**
 * A legal document. Until the client's text is in content/legal/ it shows the
 * placeholder and the booking button. No legal wording belongs in here.
 */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  return doc.status === "ready" ? (
    <>
      <LegalDocument doc={doc} />
      {/* For "Link copied": the only toasts on these pages. */}
      <Toaster />
      <JsonLd data={webPage("WebPage", doc.title, `/${doc.slug}`)} />
      <JsonLd data={breadcrumbs(doc.title, `/${doc.slug}`)} />
    </>
  ) : (
    <ComingSoon title={doc.title}>
      <BookingTrigger variant="compact" className="mt-8" />
    </ComingSoon>
  );
}

function LegalDocument({
  doc: { title, lastUpdated, intro, sections },
}: {
  doc: LegalDoc;
}) {
  return (
    <div className="legal-page container-ampy pt-10 pb-20 tablet:pt-14 laptop:pt-20 laptop:pb-28">
      <div className="legal-grid mx-auto max-w-[1280px] tablet:max-laptop:max-w-[720px] laptop:grid laptop:grid-cols-12 laptop:gap-x-10">
        <aside className="laptop:col-span-3 print:hidden">
          <TocSidebar items={sections} />
        </aside>

        {/* 778px is 72 characters of the web font, in px so that it stays put
            while the font loads. */}
        <article className="max-w-[778px] laptop:col-span-9">
          <header>
            <p aria-hidden className="mb-2 hidden font-semibold print:block">
              {site.brand}
            </p>
            <h1 className="text-h2 font-semibold laptop:text-[3.75rem] laptop:leading-[1.1]">
              {title}
            </h1>
            {lastUpdated && (
              <p className="mt-4 text-sm text-muted-ink">
                Last updated:{" "}
                <time dateTime={lastUpdated}>{formatDate(lastUpdated)}</time>
              </p>
            )}
            <div
              aria-hidden
              className="mt-6 hairline-gradient w-full opacity-50 print:hidden"
            />
          </header>

          <div className="mt-8">
            <TocPanel items={sections} />
          </div>

          <div className="space-y-5 text-[1.0625rem] leading-[1.75] wrap-anywhere text-muted-ink max-laptop:mt-8">
            <LegalBlocks blocks={intro} />
            {sections.map(({ id, heading, blocks }) => (
              <section
                key={id}
                id={id}
                aria-labelledby={`${id}-heading`}
                // 16px below the header: <html> already has its height as
                // scroll-padding-top.
                className="group/section scroll-mt-4 space-y-5 pt-5"
              >
                <div className="flex items-start gap-1">
                  <h2
                    id={`${id}-heading`}
                    className="py-1.5 text-[1.625rem] leading-[1.25] font-semibold text-ampy-navy laptop:text-[1.875rem]"
                  >
                    {heading}
                  </h2>
                  <HeadingLink id={id} heading={heading} />
                </div>
                <LegalBlocks blocks={blocks} />
              </section>
            ))}
          </div>
        </article>
      </div>
      <BackToTop />
    </div>
  );
}

/** "2027-01-12" → "12 January 2027" */
const formatDate = (isoDate: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(isoDate));
