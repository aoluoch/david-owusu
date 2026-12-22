import { Link } from "react-router-dom";
import type { EventItem } from "../../../types/content";
import { useContent } from "../../../lib/ContentContext";
import { imageUrl } from "../../../lib/images";
import { cn, hasMediaUrl, slugify } from "../../../lib/utils";
import { EventRegistrationButton } from "../events/EventRegistrationButton";
import { ButtonLink } from "../../ui/Button";
import { Container } from "../../ui/Container";
import { Globe } from "../../ui/Globe";
import { Reveal } from "../../ui/Reveal";
import { SectionHeading } from "../../ui/SectionHeading";

interface UpcomingEventsProps {
  events?: EventItem[];
  limit?: number;
  heading?: string;
  subheading?: string;
  background?: "light" | "white";
  showRegistration?: boolean;
}

export function UpcomingEvents({
  events,
  limit,
  heading,
  subheading,
  background = "light",
  showRegistration = true,
}: UpcomingEventsProps) {
  const site = useContent();
  const allItems = events ?? site.events;
  const items = limit === undefined ? allItems : allItems.slice(0, limit);
  if (items.length === 0) return null;

  return (
    <section
      id={showRegistration ? "events" : undefined}
      className={cn(
        "py-16 sm:py-20 lg:py-28",
        background === "light" ? "bg-light" : "bg-white",
      )}
    >
      <Container>
        <SectionHeading
          heading={heading ?? site.headings.upcomingEvents.heading}
          subheading={subheading ?? site.headings.upcomingEvents.subheading}
        />
        <Reveal>
          <ul className="border-b border-navy/20">
            {items.map((event) => {
              const detailTo = `/events/${event.slug ?? slugify(event.title)}`;
              return (
                <li
                  key={event.id ?? event.title}
                  className="grid gap-6 border-t border-navy/20 py-8 md:grid-cols-[15rem_1fr] md:gap-8 lg:grid-cols-[18rem_1fr_auto] lg:items-center"
                >
                  <Link
                    to={detailTo}
                    tabIndex={-1}
                    aria-hidden
                    className="block aspect-[3/2] overflow-hidden bg-navy"
                  >
                    {hasMediaUrl(event.imageUrl) ? (
                      <img
                        className="h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                        width={640}
                        height={427}
                        src={imageUrl(event.imageUrl, 640)}
                        alt=""
                      />
                    ) : (
                      <Globe className="-mr-10 ml-auto h-[140%] text-blue-200/40" />
                    )}
                  </Link>
                  <div className="min-w-0">
                    <p className="font-medium text-royal">
                      {event.date}
                      {event.location && (
                        <span className="font-normal text-slate-500">
                          , {event.location}
                        </span>
                      )}
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight text-navy md:text-3xl">
                      <Link to={detailTo} className="transition-colors hover:text-royal">
                        {event.title}
                      </Link>
                    </h3>
                    {event.description && (
                      <p className="mt-3 max-w-[60ch] leading-relaxed text-slate-600">
                        {event.description}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 md:col-start-2 lg:col-start-auto lg:flex-col">
                    {showRegistration && (
                      <EventRegistrationButton event={event} size="md" />
                    )}
                    <ButtonLink to={detailTo} variant="outlineDark" size="md">
                      View details
                    </ButtonLink>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
