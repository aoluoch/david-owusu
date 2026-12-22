import { useContent } from "../../../lib/ContentContext";
import { Container } from "../../ui/Container";
import { Reveal } from "../../ui/Reveal";

export function VisionMission() {
  const { visionMission } = useContent();

  return (
    <section className="bg-royal py-16 text-white sm:py-20 lg:py-28">
      <Container>
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-0">
          {[visionMission.vision, visionMission.mission].map((item, i) => (
            <Reveal
              key={i}
              delay={i * 120}
              className={
                i === 0 ? "lg:pr-16" : "lg:border-l lg:border-white/25 lg:pl-16"
              }
            >
              <h2 className="font-heading text-lg italic text-gold">
                {item.title}
              </h2>
              <p className="text-lead mt-4">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
