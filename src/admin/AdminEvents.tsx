import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Star, Trash2 } from "lucide-react";
import type { EventItem } from "../types/content";
import { deleteEvent, listEvents } from "../lib/api";
import { PageLoader } from "../components/ui/PageLoader";
import {
  AdminButtonLink,
  EmptyState,
  IconButton,
  PageHeader,
  StatusTag,
  Thumb,
} from "./components/ui";

export function AdminEvents() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    listEvents()
      .then(setEvents)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Failed to load."),
      )
      .finally(() => setLoading(false));
  };

  // The initial request owns this screen's loading state.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(load, []);

  const handleDelete = async (event: EventItem) => {
    if (!event.id) return;
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`))
      return;
    try {
      await deleteEvent(event.id);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete.");
    }
  };

  return (
    <>
      <PageHeader
        title="Events"
        description="Events on the site and their detail pages."
        error={error}
        actions={
          <AdminButtonLink to="/admin/events/new">
            <Plus size={16} /> New event
          </AdminButtonLink>
        }
      />

      <div className="mt-6">
        {loading ? (
          <PageLoader variant="inline" />
        ) : events.length === 0 ? (
          !error && <EmptyState title="No events yet">Create one and it appears on the Events page as soon as it is published.</EmptyState>
        ) : (
          <ul className="divide-y divide-navy/10 border-y border-navy/15">
            {events.map((event) => (
              <li key={event.id} className="flex items-center gap-4 py-4 sm:gap-6">
                <Thumb url={event.imageUrl} />
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/admin/events/${event.id}`}
                    className="font-heading text-lg font-semibold leading-snug text-navy transition-colors hover:text-royal"
                  >
                    {event.title}
                  </Link>
                  <p className="mt-0.5 text-sm text-slate-600">{[event.date, event.location].filter(Boolean).join(", ")}</p>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 sm:hidden">
                    <StatusTag published={event.published} />
                    {event.featured && (
                      <span className="inline-flex items-center gap-1.5 text-sm text-navy">
                        <Star size={13} className="text-gold" fill="currentColor" />
                        Featured
                      </span>
                    )}
                  </div>
                </div>
                <div className="hidden w-28 shrink-0 space-y-1 sm:block">
                  <StatusTag published={event.published} />
                    {event.featured && (
                      <span className="inline-flex items-center gap-1.5 text-sm text-navy">
                        <Star size={13} className="text-gold" fill="currentColor" />
                        Featured
                      </span>
                    )}
                </div>
                <IconButton
                  icon={Trash2}
                  label={`Delete ${event.title}`}
                  danger
                  onClick={() => handleDelete(event)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
