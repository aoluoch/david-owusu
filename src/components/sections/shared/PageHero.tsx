import type { ReactNode } from "react";
import { imageSrcSet } from "../../../lib/images";
import { hasMediaUrl } from "../../../lib/utils";
import { Container } from "../../ui/Container";
import { Globe } from "../../ui/Globe";

interface PageHeroProps {
  title: string;
  description?: string;
  imageUrl?: string;
  children?: ReactNode;
}

export function PageHero({
  title,
  description,
  imageUrl,
  children,
}: PageHeroProps) {
  const hasImage = hasMediaUrl(imageUrl);
  return (
    <section className="relative overflow-hidden bg-light">
      <Globe className="pointer-events-none absolute -right-32 -top-24 w-[34rem] text-royal/20 lg:right-0 lg:top-[-30%] lg:w-[46rem]" />
      <Container className="relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div
            className={
              hasImage
                ? "py-14 sm:py-20 lg:col-span-7 lg:py-28"
                : "py-14 sm:py-20 lg:col-span-9 lg:py-28"
            }
          >
            <h1 className="text-display text-[clamp(2.25rem,5.4vw,4.5rem)] text-navy">
              {title}
            </h1>
            {description && (
              <p className="mt-6 max-w-[54ch] text-lg leading-relaxed text-slate-600">
                {description}
              </p>
            )}
            {children && <div className="mt-8">{children}</div>}
          </div>
          {hasImage && (
            <img
              src={imageUrl}
              srcSet={imageSrcSet(imageUrl)}
              sizes="(min-width: 1024px) 40vw, 100vw"
              alt=""
              loading="eager"
              decoding="async"
              fetchPriority="high"
              width={640}
              height={800}
              className="aspect-[4/5] w-full object-cover object-top lg:col-span-5 lg:aspect-auto lg:h-full"
            />
          )}
        </div>
      </Container>
    </section>
  );
}
