import { useContent } from "../../../lib/ContentContext";
import { Reveal } from "../../ui/Reveal";
import { SplitSection } from "../../ui/SplitSection";

export function AboutBiography() {
  const { about, headings } = useContent();
  const [lead, ...rest] = about.biography;
  if (!lead) return null;

  return (
    <SplitSection {...headings.biography}>
      <Reveal className="space-y-6">
        <p className="text-lead text-navy">{lead}</p>
        {rest.map((paragraph, i) => (
          <p key={i} className="text-lg leading-relaxed text-slate-600">
            {paragraph}
          </p>
        ))}
      </Reveal>
    </SplitSection>
  );
}
