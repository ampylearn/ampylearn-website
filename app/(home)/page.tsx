import { Challenges } from "@/components/sections/home/Challenges";
import { ClosingCta } from "@/components/sections/home/ClosingCta";
import { Educators } from "@/components/sections/home/Educators";
import { Faqs } from "@/components/sections/home/Faqs";
import { Hero } from "@/components/sections/home/Hero";
import { ParentsChoose } from "@/components/sections/home/ParentsChoose";
import { Programs } from "@/components/sections/home/Programs";
import { Steps } from "@/components/sections/home/Steps";
import { JsonLd } from "@/components/seo/JsonLd";
import { organization, website } from "@/components/seo/structuredData";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

// In a route group only so that its share image (the headline) is its own:
// app/opengraph-image.tsx, the brand alone, serves every other page.
export const metadata = pageMetadata({
  path: "/",
  description: site.description,
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <Challenges />
      <ParentsChoose />
      <Educators />
      <Steps />
      {/* Section 6 is the booking form: a popup (BookingRoot) and /book. */}
      <Programs />
      {/* Also the FAQPage data. */}
      <Faqs />
      <ClosingCta />
      <JsonLd data={organization()} />
      <JsonLd data={website()} />
    </>
  );
}
