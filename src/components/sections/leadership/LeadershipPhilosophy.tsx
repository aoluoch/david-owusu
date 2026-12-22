import { useContent } from "../../../lib/ContentContext";
import { Reveal } from "../../ui/Reveal";
import { SplitSection } from "../../ui/SplitSection";

export function LeadershipPhilosophy() {
  const { leadership, headings } = useContent();
  if (!leadership.philosophy) return null;

  return (
    <SplitSection {...headings.philosophy}>
      <Reveal>
        <p className="text-lead text-navy">{leadership.philosophy}</p>
      </Reveal>
    </SplitSection>
  );
}
