import { BookingTrigger } from "@/components/booking/BookingTrigger";
import { StarBurst, Swoosh } from "@/components/brand/motifs";
import { ContactCards } from "@/components/contact/ContactCards";
import { Toaster } from "@/components/ui/sonner";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  breadcrumbs,
  organization,
  webPage,
} from "@/components/seo/structuredData";
import { hero } from "@/content/home";
import { footerLabel } from "@/content/site";
import { hasContactDetails } from "@/lib/contact";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

const PATH = "/contact";
const title = footerLabel(PATH);

// No description in the client's content. Indexed once details exist
// (lib/routes.ts).
export const metadata = pageMetadata({ path: PATH, title, description: null });

/** Grows by itself as the client's details arrive in content/site.ts. */
export default function ContactPage() {
  return (
    <div className="relative isolate overflow-clip">
      <div aria-hidden className="absolute inset-0 -z-10">
        <Swoosh className="absolute top-16 -right-24 w-[34rem] opacity-10 laptop:w-[52rem]" />
        <StarBurst className="absolute top-8 right-6 size-14 opacity-70 tablet:size-20 laptop:right-12" />
      </div>

      <div className="container-ampy section-y">
        <div
          className={cn(
            "mx-auto max-w-[720px]",
            hasContactDetails
              ? "grid gap-8 laptop:max-w-[1280px] laptop:grid-cols-12 laptop:gap-x-10 desktop:gap-x-16"
              : "laptop:mx-0",
          )}
        >
          <div className="laptop:col-span-5">
            <div className="laptop:sticky laptop:top-[calc(var(--header-h)+40px)]">
              <h1 className="text-display font-semibold">{title}</h1>
              <BookingCard />
              {!hasContactDetails && (
                <p className="mt-8 text-muted-ink">Content coming soon.</p>
              )}
            </div>
          </div>
          {hasContactDetails && (
            <div className="laptop:col-span-7 laptop:pt-3">
              <ContactCards />
              {/* Only here: its copy buttons are the page's only toasts. */}
              <Toaster />
            </div>
          )}
        </div>
      </div>
      <JsonLd
        data={{
          ...webPage("ContactPage", title, PATH),
          // The business and its contactPoint, once the client's details exist.
          ...(hasContactDetails && { mainEntity: organization() }),
        }}
      />
      <JsonLd data={breadcrumbs(title, PATH)} />
    </div>
  );
}

function BookingCard() {
  return (
    <div className="relative isolate mt-8 flex flex-col items-center gap-4 overflow-hidden rounded-[24px] bg-gradient-brand-deep px-6 py-9 text-center text-white shadow-lift tablet:p-10">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_90%_at_100%_100%,rgb(8_212_212/0.22),transparent)]"
      />
      <StarBurst className="size-10" />
      {/* data-hero-cta: the sticky CTA bar waits until this scrolls away. */}
      <div data-hero-cta className="w-full">
        <BookingTrigger
          variant="light"
          className="max-tablet:block"
          buttonClassName="max-tablet:w-full max-tablet:px-3 max-tablet:text-[15px] max-tablet:leading-tight laptop:max-desktop:px-5"
        />
      </div>
      <p className="text-sm text-balance text-white">{hero.trustLine}</p>
    </div>
  );
}
