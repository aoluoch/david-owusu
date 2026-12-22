import { useContent } from "../../../lib/ContentContext";
import { slugify, hasMediaUrl } from "../../../lib/utils";
import type { EventItem } from "../../../types/content";
import { ButtonLink } from "../../ui/Button";
import { Globe } from "../../ui/Globe";
import { EventRegistrationButton } from "./EventRegistrationButton";

interface FeaturedEventProps {
  events?: EventItem[];
  requireFeatured?: boolean;
}

export function FeaturedEvent({
  events,
  requireFeatured = false,
}: FeaturedEventProps) {
  const site = useContent();
  const items = events ?? site.events;
  const featured =
    items.find((e) => e.featured) ?? (requireFeatured ? null : items[0]);

  if (!featured) return null;

  const detailTo = `/events/${featured.slug ?? slugify(featured.title)}`;

  return (
    <section className="bg-navy text-white">
      <div className="grid lg:grid-cols-2">
        <div className="relative min-h-72 overflow-hidden bg-royal lg:min-h-[34rem]">
          {hasMediaUrl(featured.imageUrl) ? (
            <img
              src={featured.imageUrl}
              alt={featured.imageAlt}
              decoding="async"
              width={960}
              height={720}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <Globe
              arcs
              className="absolute -bottom-1/4 -left-10 h-[130%] text-blue-200/50"
            />
          )}
        </div>
        <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:max-w-[40rem] lg:px-16 lg:py-20">
          <p className="text-lg text-gold">
            {featured.date}
            {featured.location && `, ${featured.location}`}
          </p>
          <h2 className="text-title mt-4">{featured.title}</h2>
          {featured.description && (
            <p className="mt-5 text-lg leading-relaxed text-blue-100">
              {featured.description}
            </p>
          )}
          <div className="mt-9 flex flex-wrap gap-3">
            <EventRegistrationButton event={featured} variant="gold" size="lg" />
            <ButtonLink to={detailTo} variant="outline">
              View details
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
