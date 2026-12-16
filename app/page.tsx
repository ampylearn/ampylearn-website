import { Challenges } from "@/components/sections/home/Challenges";
import { ClosingCta } from "@/components/sections/home/ClosingCta";
import { Educators } from "@/components/sections/home/Educators";
import { Faqs } from "@/components/sections/home/Faqs";
import { Hero } from "@/components/sections/home/Hero";
import { ParentsChoose } from "@/components/sections/home/ParentsChoose";
import { Programs } from "@/components/sections/home/Programs";
import { Steps } from "@/components/sections/home/Steps";
import { JsonLd } from "@/components/seo/JsonLd";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/siteUrl";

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
      <Faqs />
      <ClosingCta />
      <JsonLd
        data={{
          "@type": "EducationalOrganization",
          name: site.brand,
          legalName: site.legalName,
          // ⚠ Needs the domain. url and contactPoint: add when supplied.
          ...(siteUrl && { logo: new URL("/brand/emblem.png", siteUrl).href }),
        }}
      />
    </>
  );
}
