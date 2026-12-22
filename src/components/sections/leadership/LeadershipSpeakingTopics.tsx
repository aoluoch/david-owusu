import { useContent } from "../../../lib/ContentContext";
import { SmartButtonLink } from "../../ui/Button";
import { Reveal } from "../../ui/Reveal";
import { SplitSection } from "../../ui/SplitSection";

export function LeadershipSpeakingTopics() {
  const { leadership, headings, ctaButtons } = useContent();
  if (leadership.speakingTopics.length === 0) return null;

  return (
    <SplitSection
      id="speaking"
      {...headings.speakingTopics}
      background="light"
    >
      <Reveal>
        <ul>
          {leadership.speakingTopics.map((topic) => (
            <li
              key={topic}
              className="border-t border-navy/20 py-5 font-heading text-2xl font-medium tracking-tight text-navy md:text-3xl"
            >
              {topic}
            </li>
          ))}
        </ul>
        <div className="border-t border-navy/20 pt-8">
          <SmartButtonLink to={ctaButtons.primary.to}>
            {ctaButtons.primary.label}
          </SmartButtonLink>
        </div>
      </Reveal>
    </SplitSection>
  );
}
