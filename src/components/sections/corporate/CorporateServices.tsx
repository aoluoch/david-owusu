import { useContent } from "../../../lib/ContentContext";
import { Container } from "../../ui/Container";
import { Icon } from "../../ui/Icon";
import { Reveal } from "../../ui/Reveal";
import { SectionHeading } from "../../ui/SectionHeading";

export function CorporateServices() {
  const { corporate, headings } = useContent();
  if (corporate.services.length === 0) return null;

  return (
    <section className="bg-royal py-16 text-white sm:py-20 lg:py-28">
      <Container>
        <SectionHeading
          {...headings.services}
          invert
        />
        <Reveal>
          <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {corporate.services.map((service) => (
              <li key={service.title} className="border-t border-white/30 pb-12 pt-6">
                <Icon
                  name={service.icon}
                  size={28}
                  strokeWidth={1.4}
                  className="text-gold"
                />
                <h3 className="mt-5 text-2xl font-semibold tracking-tight">
                  {service.title}
                </h3>
                <p className="mt-3 max-w-[42ch] leading-relaxed text-blue-100">
                  {service.description}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
