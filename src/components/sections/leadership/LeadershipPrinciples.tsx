import { useContent } from "../../../lib/ContentContext";
import { Container } from "../../ui/Container";
import { Reveal } from "../../ui/Reveal";
import { SectionHeading } from "../../ui/SectionHeading";

export function LeadershipPrinciples() {
  const { leadership, headings } = useContent();
  if (leadership.principles.length === 0) return null;

  return (
    <section className="bg-navy py-16 text-white sm:py-20 lg:py-28">
      <Container>
        <SectionHeading {...headings.principles} invert />
        <Reveal>
          <ul className="grid gap-x-8 md:grid-cols-2">
            {leadership.principles.map((principle) => (
              <li key={principle.title} className="border-t border-white/25 pb-12 pt-6">
                <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">
                  {principle.title}
                </h3>
                <p className="mt-4 max-w-[52ch] leading-relaxed text-blue-100">
                  {principle.description}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
