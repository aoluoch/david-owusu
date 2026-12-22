import { useContent } from "../../../lib/ContentContext";
import { Reveal } from "../../ui/Reveal";
import { SplitSection } from "../../ui/SplitSection";

export function AboutAwards() {
  const { about, headings } = useContent();
  if (about.awards.length === 0) return null;

  return (
    <SplitSection {...headings.awards}>
      <Reveal>
        <ul className="border-b border-navy/20">
          {about.awards.map((award) => (
            <li
              key={award}
              className="border-t border-navy/20 py-5 text-lg text-navy"
            >
              {award}
            </li>
          ))}
        </ul>
      </Reveal>
    </SplitSection>
  );
}
