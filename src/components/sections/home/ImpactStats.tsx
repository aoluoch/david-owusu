import { useContent } from "../../../lib/ContentContext";
import { Container } from "../../ui/Container";
import { CountUp } from "../../ui/CountUp";

export function ImpactStats() {
  const { stats } = useContent();
  if (stats.length === 0) return null;

  return (
    <section className="bg-royal py-12 text-white lg:py-16">
      <Container>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end gap-2">
              <dt className="max-w-[18ch] text-blue-100">{stat.label}</dt>
              <dd className="font-heading text-5xl font-semibold tracking-tight lg:text-6xl">
                <CountUp target={stat.value} suffix={stat.suffix ?? "+"} />
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
