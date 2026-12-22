import { useContent } from "../../../lib/ContentContext";
import { Container } from "../../ui/Container";
import { Icon } from "../../ui/Icon";
import { Reveal } from "../../ui/Reveal";
import { SectionHeading } from "../../ui/SectionHeading";

export function AboutValues() {
  const { about, headings } = useContent();
  if (about.values.length === 0) return null;

  return (
    <section className="bg-navy py-16 text-white sm:py-20 lg:py-28">
      <Container>
        <SectionHeading {...headings.values} invert />
        <Reveal>
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {about.values.map((value) => (
              <li key={value.title}>
                <Icon
                  name={value.icon}
                  size={32}
                  strokeWidth={1.3}
                  className="text-gold"
                />
                <h3 className="mt-5 text-2xl font-semibold tracking-tight">
                  {value.title}
                </h3>
                <p className="mt-3 leading-relaxed text-blue-100">
                  {value.description}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
