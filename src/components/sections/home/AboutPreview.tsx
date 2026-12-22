import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useContent } from "../../../lib/ContentContext";
import { imageSrcSet } from "../../../lib/images";
import { cn, hasMediaUrl } from "../../../lib/utils";
import { Container } from "../../ui/Container";
import { Reveal } from "../../ui/Reveal";

export function AboutPreview() {
  const { aboutPreview } = useContent();
  const hasImage = hasMediaUrl(aboutPreview.imageUrl);

  return (
    <section id="about" className="bg-white py-16 sm:py-20 lg:py-28">
      <Container>
        <div
          className={cn(
            "grid gap-10 lg:grid-cols-12 lg:gap-8",
            hasImage && "lg:items-center",
          )}
        >
          {hasImage && (
            <Reveal className="lg:col-span-5">
              <img
                className="aspect-[4/5] w-full object-cover object-top"
                loading="lazy"
                decoding="async"
                width={640}
                height={800}
                src={aboutPreview.imageUrl}
                srcSet={imageSrcSet(aboutPreview.imageUrl)}
                sizes="(min-width: 1024px) 40vw, 100vw"
                alt={aboutPreview.imageAlt}
              />
            </Reveal>
          )}
          <Reveal
            className={cn(
              hasImage
                ? "space-y-7 lg:col-span-6 lg:col-start-7"
                : "contents",
            )}
          >
            <h2 className="text-title text-navy lg:col-span-6">
              {aboutPreview.heading}
            </h2>
            <div className="space-y-8 lg:col-span-5 lg:col-start-8">
              <p className="text-lg leading-relaxed text-slate-600">
                {aboutPreview.body}
              </p>
              <Link
                to={aboutPreview.ctaTo}
                className="group inline-flex items-center gap-2 font-medium text-royal"
              >
                <span className="link-line">{aboutPreview.ctaLabel}</span>
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
