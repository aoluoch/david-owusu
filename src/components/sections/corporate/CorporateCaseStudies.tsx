import { useContent } from "../../../lib/ContentContext";
import { hasMediaUrl } from "../../../lib/utils";
import { Container } from "../../ui/Container";
import { Reveal } from "../../ui/Reveal";
import { SectionHeading } from "../../ui/SectionHeading";

export function CorporateCaseStudies() {
  const { corporate } = useContent();
  if (corporate.caseStudies.length === 0) return null;

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-28">
      <Container>
        <SectionHeading
          heading="Selected engagements"
          subheading="Executive engagements and the outcomes achieved."
        />
        <Reveal className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {corporate.caseStudies.map((study) => (
            <article key={study.title}>
              {hasMediaUrl(study.imageUrl) && (
                <img
                  src={study.imageUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width={640}
                  height={427}
                  className="mb-6 aspect-[3/2] w-full object-cover"
                />
              )}
              <h3 className="text-2xl font-semibold tracking-tight text-navy">
                {study.title}
              </h3>
              <p className="mt-1 text-slate-500">{study.client}</p>
              <p className="mt-3 leading-relaxed text-slate-600">{study.outcome}</p>
            </article>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
