import { cn } from "../../lib/utils";
import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  heading: string;
  subheading?: string;
  /** `split` sets the subheading beside the heading; `stack` puts it below. */
  layout?: "split" | "stack";
  invert?: boolean;
  className?: string;
}

export function SectionHeading({
  heading,
  subheading,
  layout = "split",
  invert = false,
  className,
}: SectionHeadingProps) {
  const split = layout === "split";
  return (
    <Reveal
      className={cn(
        split
          ? "mb-10 grid gap-5 md:mb-14 lg:grid-cols-12 lg:items-end lg:gap-8"
          : "space-y-5",
        className,
      )}
    >
      <h2
        className={cn(
          "text-title",
          split && "lg:col-span-7",
          invert ? "text-white" : "text-navy",
        )}
      >
        {heading}
      </h2>
      {subheading && (
        <p
          className={cn(
            "max-w-[46ch] leading-relaxed",
            split && "lg:col-span-4 lg:col-start-9",
            invert ? "text-blue-100" : "text-slate-600",
          )}
        >
          {subheading}
        </p>
      )}
    </Reveal>
  );
}
