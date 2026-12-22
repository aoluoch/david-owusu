import { useContent } from "../../../lib/ContentContext";
import { Container } from "../../ui/Container";
import { Icon } from "../../ui/Icon";
import { Reveal } from "../../ui/Reveal";
import { SectionHeading } from "../../ui/SectionHeading";

export function AreasOfInfluence() {
  const { influenceAreas, headings } = useContent();
  if (influenceAreas.length === 0) return null;

  return (
    <section id="influence" className="bg-light py-16 sm:py-20 lg:py-28">
      <Container>
        <SectionHeading
          {...headings.influence}
        />
        <Reveal>
          <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {influenceAreas.map((area) => (
              <li key={area.title} className="border-t border-navy/20 pb-10 pt-6">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-2xl font-semibold tracking-tight text-navy">
                    {area.title}
                  </h3>
                  <Icon
                    name={area.icon}
                    size={26}
                    strokeWidth={1.4}
                    className="shrink-0 text-gold"
                  />
                </div>
                <p className="mt-3 max-w-[40ch] leading-relaxed text-slate-600">
                  {area.description}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
