import type { Award } from "@/lib/types";
import AwardsList from "./AwardsList";
import { Section } from "./ui";

export default function Awards({ awards }: { awards: Award[] }) {
  if (!awards.length) return null;
  return (
    <Section id="awards" index="04" eyebrow="Commendations" title="Awards & certificates" tinted>
      <AwardsList awards={awards} />
    </Section>
  );
}
