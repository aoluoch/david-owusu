import { useContent } from "../../../lib/ContentContext";
import { Icon } from "../../ui/Icon";
import { Reveal } from "../../ui/Reveal";
import { SplitSection } from "../../ui/SplitSection";

export function LeadershipPrograms() {
  const { leadership, headings } = useContent();
  if (leadership.programs.length === 0) return null;

  return (
    <SplitSection
      {...headings.programs}
    >
      <Reveal>
        <ul className="border-b border-navy/20">
          {leadership.programs.map((program) => (
            <li
              key={program.title}
              className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-navy/20 py-7 sm:gap-6"
            >
              <Icon
                name={program.icon}
                size={28}
                strokeWidth={1.4}
                className="mt-1 text-gold"
              />
              <div>
                <h3 className="text-2xl font-semibold tracking-tight text-navy">
                  {program.title}
                </h3>
                <p className="mt-2 leading-relaxed text-slate-600">
                  {program.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </SplitSection>
  );
}
