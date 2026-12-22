import { useContent } from "../../../lib/ContentContext";
import { Reveal } from "../../ui/Reveal";
import { SplitSection } from "../../ui/SplitSection";

export function AboutTimeline() {
  const { about } = useContent();
  if (about.timeline.length === 0) return null;

  return (
    <SplitSection heading="Milestones" background="light">
      <Reveal>
        <ol className="border-b border-navy/20">
          {about.timeline.map((item) => (
            <li
              key={item.year + item.title}
              className="grid gap-2 border-t border-navy/20 py-6 sm:grid-cols-[7rem_1fr] sm:gap-6"
            >
              <p className="font-heading text-2xl font-semibold text-royal">
                {item.year}
              </p>
              <div>
                <h3 className="text-xl font-semibold text-navy">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>
    </SplitSection>
  );
}
