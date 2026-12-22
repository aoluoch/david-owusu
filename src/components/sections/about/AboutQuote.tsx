import { useContent } from "../../../lib/ContentContext";
import { Container } from "../../ui/Container";
import { Reveal } from "../../ui/Reveal";

export function AboutQuote() {
  const { about, brand } = useContent();
  if (!about.quote) return null;

  return (
    <section className="bg-white py-20 lg:py-32">
      <Container>
        <Reveal as="figure" className="max-w-5xl border-l-2 border-gold pl-6 sm:pl-10">
          <blockquote className="text-title font-normal! italic text-navy">
            “{about.quote}”
          </blockquote>
          <figcaption className="mt-8 text-slate-500">{brand.name}</figcaption>
        </Reveal>
      </Container>
    </section>
  );
}
