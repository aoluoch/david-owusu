import { useContent } from "../../../lib/ContentContext";
import { Container } from "../../ui/Container";
import { Reveal } from "../../ui/Reveal";
import { SectionHeading } from "../../ui/SectionHeading";

export function CorporateIndustries() {
  const { corporate, headings } = useContent();
  if (corporate.industries.length === 0) return null;

  return (
    <section className="bg-light py-16 sm:py-20 lg:py-28">
      <Container>
        <SectionHeading
          {...headings.industries}
        />
        <Reveal>
          <ul className="gap-x-8 sm:columns-2 lg:columns-3">
            {corporate.industries.map((industry) => (
              <li
                key={industry}
                className="break-inside-avoid border-t border-navy/20 py-4 text-navy"
              >
                {industry}
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
