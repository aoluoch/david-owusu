import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";

interface SplitSectionProps {
  id?: string;
  heading: string;
  subheading?: string;
  background?: "white" | "light";
  children: ReactNode;
}

/** Heading on the left, staying in view while the content on the right scrolls. */
export function SplitSection({
  id,
  heading,
  subheading,
  background = "white",
  children,
}: SplitSectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "py-16 sm:py-20 lg:py-28",
        background === "light" ? "bg-light" : "bg-white",
      )}
    >
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <SectionHeading
              heading={heading}
              subheading={subheading}
              layout="stack"
              className="lg:sticky lg:top-32 lg:pr-8"
            />
          </div>
          <div className="min-w-0 lg:col-span-7">{children}</div>
        </div>
      </Container>
    </section>
  );
}
