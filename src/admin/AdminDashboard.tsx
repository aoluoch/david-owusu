import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import type { BlogPost, EventItem, Submission } from "../types/content";
import {
  countUnreadSubmissions,
  listEvents,
  listPosts,
  listSubmissions,
} from "../lib/api";
import { PageLoader } from "../components/ui/PageLoader";
import { imageUrl } from "../lib/images";
import { loadLibrary, type LibraryImage } from "../lib/mediaLibrary";
import { cn } from "../lib/utils";
import { AdminButtonLink, PageHeader, Section } from "./components/ui";

interface Overview {
  events: EventItem[];
  posts: BlogPost[];
  unread: number;
  messages: Submission[];
}

const publishedNote = (items: { published?: boolean }[]) => {
  const drafts = items.filter((item) => !item.published).length;
  if (items.length === 0) return "None yet";
  return drafts === 0
    ? "All published"
    : `${items.length - drafts} published, ${drafts} draft${drafts === 1 ? "" : "s"}`;
};

const shortcuts = [
  { label: "Edit the home page", to: "/admin/content" },
  { label: "Add photos to the gallery", to: "/admin/gallery" },
  { label: "Manage events", to: "/admin/events" },
  { label: "Manage articles", to: "/admin/blog" },
];

export function AdminDashboard() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [images, setImages] = useState<LibraryImage[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      listEvents(),
      listPosts(),
      countUnreadSubmissions(),
      listSubmissions(5),
    ])
      .then(([events, posts, unread, messages]) =>
        setOverview({ events, posts, unread, messages }),
      )
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Failed to load."),
      );
  }, []);

  // Separate, so a storage problem never hides the rest of the dashboard.
  useEffect(() => {
    loadLibrary()
      .then(setImages)
      .catch(() => {});
  }, []);

  const stats = overview && [
    {
      label: "Unread messages",
      value: overview.unread,
      note: overview.unread === 0 ? "You are up to date" : "Not opened yet",
      to: "/admin/messages",
    },
    {
      label: "Events",
      value: overview.events.length,
      note: publishedNote(overview.events),
      to: "/admin/events",
    },
    {
      label: "Articles",
      value: overview.posts.length,
      note: publishedNote(overview.posts),
      to: "/admin/blog",
    },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        error={error}
        actions={
          <>
            <AdminButtonLink to="/admin/blog/new" variant="ghost">
              <Plus size={16} /> New article
            </AdminButtonLink>
            <AdminButtonLink to="/admin/events/new">
              <Plus size={16} /> New event
            </AdminButtonLink>
          </>
        }
      />

      {!overview && !error && <PageLoader variant="inline" />}

      {stats && (
        <div className="mt-8 grid divide-y divide-white/20 bg-navy text-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {stats.map(({ label, value, note, to }) => (
            <Link
              key={label}
              to={to}
              className="flex items-center justify-between gap-4 px-6 py-5 transition-colors hover:bg-royal sm:block sm:py-8 lg:px-8"
            >
              <span>
                <span className="block text-sm">{label}</span>
                <span className="mt-0.5 block text-sm text-white/65 sm:hidden">
                  {note}
                </span>
              </span>
              <span className="block font-heading text-4xl font-semibold tabular-nums sm:mt-3 lg:text-6xl">
                {value}
              </span>
              <span className="mt-3 hidden text-sm text-white/65 sm:block">
                {note}
              </span>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-3">
        {overview && (
          <Section title="Latest messages" className="lg:col-span-2">
            {overview.messages.length === 0 ? (
              <p className="text-sm text-slate-600">
                Messages sent through the website forms will show here.
              </p>
            ) : (
              <ul className="divide-y divide-navy/10">
                {overview.messages.map((m) => (
                  <li key={m.id}>
                    <Link
                      to="/admin/messages"
                      state={{ messageId: m.id }}
                      className="group block py-3.5"
                    >
                      <span className="flex items-baseline justify-between gap-4">
                        <span
                          className={cn(
                            "truncate transition-colors group-hover:text-royal",
                            m.read
                              ? "text-slate-700"
                              : "font-semibold text-navy",
                          )}
                        >
                          {m.name || "Anonymous"}
                          {!m.read && (
                            <span className="ml-2 text-xs font-medium text-royal">
                              New
                            </span>
                          )}
                        </span>
                        <span className="shrink-0 text-xs text-slate-500">
                          {new Date(m.createdAt).toLocaleDateString(undefined, {
                            dateStyle: "medium",
                          })}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-slate-600">
                        {m.type}: {m.message}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        )}

        <Section title="Go to">
          <ul className="divide-y divide-navy/10">
            {shortcuts.map(({ label, to }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="group flex items-center justify-between gap-3 py-3 text-sm font-medium text-navy transition-colors hover:text-royal"
                >
                  {label}
                  <ArrowRight
                    size={16}
                    className="text-royal transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      {images.length > 0 && (
        <Section title="Latest images" className="mt-12">
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {images.slice(0, 6).map((image) => (
              <li key={image.url} className="aspect-square overflow-hidden bg-light">
                <img
                  src={imageUrl(image.url, 480)}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </li>
            ))}
          </ul>
          <Link
            to="/admin/media"
            className="group mt-5 inline-flex items-center gap-2 text-sm font-medium text-royal"
          >
            <span className="link-line">
              See {images.length === 1 ? "your image" : `all ${images.length} images`}
            </span>
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </Section>
      )}
    </>
  );
}
