import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { EventItem } from "../types/content";
import { getEventBySlug } from "../lib/api";
import { PageHero } from "../components/sections/shared";
import { ButtonLink } from "../components/ui/Button";
import { Container } from "../components/ui/Container";
import { RichText } from "../components/ui/RichText";
import { EventRegistrationButton } from "../components/sections/events";
import { PageLoader } from "../components/ui/PageLoader";
import { hasMediaUrl } from "../lib/utils";
import {
  breadcrumbJsonLd,
  eventJsonLd,
  stripHtml,
  useSeo,
} from "../lib/seo";

export function EventDetailPage() {
  const { slug = "" } = useParams();
  const [loaded, setLoaded] = useState<{
    slug: string;
    event: EventItem | null;
  } | null>(null);
  const loading = loaded?.slug !== slug;
  const event = loaded?.event ?? null;

  useSeo({
    title: loading ? "Event" : event?.title || "Event Not Found",
    description:
      event?.description ||
      stripHtml(event?.body || "") ||
      "Event details from Dr. David Owusu.",
    path: `/events/${slug}`,
    image: event?.imageUrl || undefined,
    noindex: !loading && !event,
    jsonLd: event
      ? [
          eventJsonLd(event),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Events", path: "/events" },
            { name: event.title, path: `/events/${slug}` },
          ]),
        ]
      : [],
  });

  useEffect(() => {
    let mounted = true;
    getEventBySlug(slug).then((e) => mounted && setLoaded({ slug, event: e }));
    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <PageLoader
        variant="page"
        label="Loading event"
      />
    );
  }

  if (!event) {
    return (
      <PageHero
        title="Event not found"
        description="This event may have been removed or renamed."
      >
        <ButtonLink to="/events">See all events</ButtonLink>
      </PageHero>
    );
  }

  return (
    <>
      <PageHero
        title={event.title}
        description={[event.date, event.location].filter(Boolean).join(", ")}
      >
        <EventRegistrationButton event={event} size="lg" />
      </PageHero>

      <section className="bg-white py-16 sm:py-20 lg:py-28">
        <Container>
          {hasMediaUrl(event.imageUrl) && (
            <img
              src={event.imageUrl}
              alt={event.imageAlt}
              decoding="async"
              fetchPriority="high"
              width={1200}
              height={675}
              className="mb-14 max-h-[40rem] w-full bg-light object-contain"
            />
          )}
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-7">
              {event.body ? (
                <RichText html={event.body} className="text-lg" />
              ) : (
                <p className="text-lead text-navy">{event.description}</p>
              )}
            </div>
            <aside className="lg:col-span-4 lg:col-start-9">
              <dl className="border-b border-navy/20 lg:sticky lg:top-32">
                {[
                  ["Date", event.date],
                  ["Location", event.location],
                ]
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div key={label} className="border-t border-navy/20 py-5">
                      <dt className="text-slate-500">{label}</dt>
                      <dd className="mt-1 text-lg font-medium text-navy">{value}</dd>
                    </div>
                  ))}
              </dl>
            </aside>
          </div>
          <nav aria-label="Related pages" className="mt-16 flex flex-wrap gap-x-8 gap-y-3">
            <Link to="/events" className="link-line font-medium text-royal">
              Browse all events
            </Link>
            <Link to="/invite" className="link-line font-medium text-royal">
              Invite David to speak
            </Link>
          </nav>
        </Container>
      </section>
    </>
  );
}
