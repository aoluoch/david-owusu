import { FeaturedEvent } from "../components/sections/events";
import { PageHero, UpcomingEvents } from "../components/sections/shared";
import { Container } from "../components/ui/Container";
import { isPastEvent } from "../lib/eventDates";
import { useContent } from "../lib/ContentContext";
import { breadcrumbJsonLd, organizationJsonLd, useSeo } from "../lib/seo";

export function EventsPage() {
  const content = useContent();
  const { events } = content;
  useSeo({
    title: "Events",
    description:
      "Leadership summits, business forums, prayer conferences, and international tours with Dr. David Owusu.",
    path: "/events",
    jsonLd: [
      organizationJsonLd(content),
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Events", path: "/events" },
      ]),
    ],
  });

  const upcomingEvents = events.filter((event) => !isPastEvent(event));
  const featuredEvent = upcomingEvents.find((event) => event.featured);
  const listedUpcomingEvents = featuredEvent
    ? upcomingEvents.filter((event) =>
        event.id
          ? event.id !== featuredEvent.id
          : event.title !== featuredEvent.title,
      )
    : upcomingEvents;
  const pastEvents = events.filter(isPastEvent);

  return (
    <>
      <PageHero
        title={content.pageHeaders.events.title}
        description={content.pageHeaders.events.description}
      />
      {upcomingEvents.length === 0 && (
        <section className="bg-white py-16 lg:py-24">
          <Container>
            <p className="text-lead text-navy">
              No upcoming events are scheduled right now. Please check back soon.
            </p>
          </Container>
        </section>
      )}
      <FeaturedEvent events={upcomingEvents} requireFeatured />
      <UpcomingEvents
        events={listedUpcomingEvents}
        {...content.headings.eventsUpcoming}
        background="light"
      />
      {pastEvents.length > 0 && (
        <UpcomingEvents
          events={pastEvents}
          {...content.headings.eventsPast}
          background="white"
          showRegistration={false}
        />
      )}
    </>
  );
}
