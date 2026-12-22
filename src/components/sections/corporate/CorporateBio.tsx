import { useContent } from "../../../lib/ContentContext";
import { Reveal } from "../../ui/Reveal";
import { SplitSection } from "../../ui/SplitSection";

export function CorporateBio() {
  const { corporate, headings } = useContent();
  if (!corporate.bio) return null;

  return (
    <SplitSection {...headings.corporateBio}>
      <Reveal>
        <p className="text-lead text-navy">{corporate.bio}</p>
      </Reveal>
    </SplitSection>
  );
}
