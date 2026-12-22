import { useContent } from "../../../lib/ContentContext";
import { cn, hasMediaUrl } from "../../../lib/utils";
import { Container } from "../../ui/Container";
import { Reveal } from "../../ui/Reveal";
import { SectionHeading } from "../../ui/SectionHeading";
import type { Testimonial } from "../../../types/content";

function Quote({ item, lead }: { item: Testimonial; lead?: boolean }) {
  return (
    <figure
      className={cn(
        "flex h-full flex-col justify-between gap-8 border-t pt-6",
        lead ? "border-gold" : "border-navy/20",
      )}
    >
      <blockquote
        className={
          lead
            ? "text-lead text-navy"
            : "text-lg leading-relaxed text-slate-600"
        }
      >
        “{item.quote}”
      </blockquote>
      <figcaption className="flex items-center gap-4">
        {hasMediaUrl(item.photoUrl) && (
          <img
            className="h-14 w-14 rounded-full object-cover"
            loading="lazy"
            decoding="async"
            width={112}
            height={112}
            src={item.photoUrl}
            alt=""
          />
        )}
        <span>
          <span className="block font-medium text-navy">{item.name}</span>
          <span className="block text-sm text-slate-500">{item.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export function Testimonials() {
  const { testimonials, headings } = useContent();
  if (testimonials.length === 0) return null;
  const [lead, ...others] = testimonials;

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-28">
      <Container>
        <SectionHeading
          {...headings.testimonials}
        />
        <Reveal className="grid gap-12 lg:grid-cols-2 lg:gap-x-8">
          <div className={cn(others.length % 2 === 0 && "lg:col-span-2 lg:max-w-4xl")}>
            <Quote item={lead} lead />
          </div>
          {others.map((item) => (
            <Quote key={item.name} item={item} />
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
