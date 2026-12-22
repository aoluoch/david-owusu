import { useContent } from "../../../lib/ContentContext";
import { imageSrcSet } from "../../../lib/images";
import { cn, hasMediaUrl } from "../../../lib/utils";
import { SmartButtonLink } from "../../ui/Button";
import { Container } from "../../ui/Container";
import { Globe } from "../../ui/Globe";

/** One line per sentence, so "Raising Leaders. Transforming Nations." stacks. */
function headlineLines(headline: string): string[] {
  const sentences = headline.match(/[^.!?]+[.!?]*/g)?.map((s) => s.trim()) ?? [];
  const lines = sentences.filter(Boolean);
  return lines.length > 1 && lines.length <= 4 ? lines : [headline];
}

export function Hero() {
  const { hero } = useContent();
  const hasPortrait = hasMediaUrl(hero.portraitUrl);

  return (
    <header id="home" className="relative overflow-hidden bg-navy text-white">
      <Globe
        arcs={!hasPortrait}
        className={cn(
          "pointer-events-none absolute text-blue-200/30",
          hasPortrait
            ? "-bottom-1/3 -left-40 h-[130%] opacity-70"
            : "-right-[45%] top-1/2 w-[130%] -translate-y-1/2 sm:-right-[25%] sm:w-[90%] lg:-right-[9%] lg:w-[60%]",
        )}
      />
      <Container className="relative">
        <div
          className={cn(
            "flex min-h-[calc(100svh-4.5rem)] flex-col justify-between gap-14 py-12 lg:max-h-[56rem] lg:py-16",
            hasPortrait && "lg:grid lg:grid-cols-12 lg:items-center lg:gap-8",
          )}
        >
          <h1
            className={cn(
              "text-display my-auto",
              hasPortrait
                ? "text-[clamp(2.1rem,4.5vw,4rem)] lg:col-span-7 lg:self-end"
                : "text-[clamp(2.1rem,8vw,6.5rem)]",
            )}
          >
            {headlineLines(hero.headline).map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>

          {hasPortrait && (
            <img
              className="aspect-[4/5] w-full max-w-md object-cover object-top lg:col-span-5 lg:row-span-2 lg:max-w-none"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              width={768}
              height={960}
              src={hero.portraitUrl}
              srcSet={imageSrcSet(hero.portraitUrl)}
              sizes="(min-width: 1024px) 40vw, 28rem"
              alt={hero.portraitAlt}
            />
          )}

          <div
            className={cn(
              "grid gap-8 border-t border-white/25 pt-8",
              hasPortrait
                ? "lg:col-span-7 lg:self-start"
                : "lg:grid-cols-12 lg:items-end",
            )}
          >
            <p className="max-w-[52ch] text-lg leading-relaxed text-blue-100 lg:col-span-7">
              {hero.subheadline}
            </p>
            <div
              className={cn(
                "flex flex-col gap-3 sm:flex-row",
                !hasPortrait && "lg:col-span-5 lg:justify-end",
              )}
            >
              <SmartButtonLink to={hero.primaryCta.to} variant="gold">
                {hero.primaryCta.label}
              </SmartButtonLink>
              <SmartButtonLink to={hero.secondaryCta.to} variant="outline">
                {hero.secondaryCta.label}
              </SmartButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </header>
  );
}
