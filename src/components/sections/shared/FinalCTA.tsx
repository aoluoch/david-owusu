import { useContent } from "../../../lib/ContentContext";
import { SmartButtonLink } from "../../ui/Button";
import { Container } from "../../ui/Container";
import { SectionHeading } from "../../ui/SectionHeading";

export function FinalCTA() {
  const { finalCta } = useContent();

  return (
    <section id="contact-cta" className="bg-royal py-16 sm:py-20 lg:py-28">
      <Container>
        <SectionHeading
          heading={finalCta.heading}
          subheading={finalCta.subtext}
          invert
        />
        <div className="flex flex-col gap-3 sm:flex-row">
          <SmartButtonLink to={finalCta.primaryCta.to} variant="gold">
            {finalCta.primaryCta.label}
          </SmartButtonLink>
          <SmartButtonLink to={finalCta.secondaryCta.to} variant="outline">
            {finalCta.secondaryCta.label}
          </SmartButtonLink>
        </div>
      </Container>
    </section>
  );
}
