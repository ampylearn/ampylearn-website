import { Excellence } from "@/components/sections/team/Excellence";
import { Experience } from "@/components/sections/team/Experience";
import { ParentsChooseTeam } from "@/components/sections/team/ParentsChooseTeam";
import { StayCurious } from "@/components/sections/team/StayCurious";
import { TeamCta } from "@/components/sections/team/TeamCta";
import { TeamHero } from "@/components/sections/team/TeamHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbs, webPage } from "@/components/seo/structuredData";
import { team } from "@/content/team";
import { pageMetadata } from "@/lib/seo";

const PATH = "/academic-team";

// The hero's first sentence, verbatim.
const [description] = team.hero.paragraphs[0][0].text.split(/(?<=\.) /);

export const metadata = pageMetadata({
  path: PATH,
  title: team.page.title,
  description,
});

export default function AcademicTeamPage() {
  return (
    <>
      <TeamHero />
      <Excellence />
      <Experience />
      <ParentsChooseTeam />
      <StayCurious />
      <TeamCta />
      <JsonLd data={webPage("AboutPage", team.page.title, PATH)} />
      <JsonLd data={breadcrumbs(team.page.title, PATH)} />
    </>
  );
}
