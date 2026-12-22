import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import type { EventItem, Submission } from "../types/content";
import {
  createEvent,
  getEvent,
  listEventRegistrations,
  slugify,
  updateEvent,
} from "../lib/api";
import { useContentMeta } from "../lib/ContentContext";
import { formatEventDate, parseEventDateSelection } from "../lib/eventDates";
import { PageLoader } from "../components/ui/PageLoader";
import { RichTextEditor } from "../components/admin/RichTextEditor";
import {
  AdminButton,
  Field,
  Input,
  PageHeader,
  Section,
  Textarea,
  Toggle,
} from "./components/ui";
import { MediaInput } from "./components/MediaInput";

const empty: EventItem = {
  slug: "",
  title: "",
  date: "",
  location: "",
  imageUrl: "",
  imageAlt: "",
  ctaLabel: "Register Now",
  ctaTo: "",
  registrationEnabled: true,
  featured: false,
  description: "",
  body: "",
  published: true,
  order: 0,
};

export function AdminEventEdit() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const { refresh } = useContentMeta();

  const [form, setForm] = useState<EventItem>(empty);
  const [slugEdited, setSlugEdited] = useState(false);
  const [loading, setLoading] = useState(!isNew);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registrations, setRegistrations] = useState<Submission[]>([]);
  const dateSelection = parseEventDateSelection(form.date);

  useEffect(() => {
    if (isNew) return;
    Promise.all([getEvent(id!), listEventRegistrations(id!)])
      .then(([event, eventRegistrations]) => {
        setForm(event);
        setRegistrations(eventRegistrations);
      })
      .catch((e) => {
        setLoadFailed(true);
        setError(e instanceof Error ? e.message : "Failed to load event.");
      })
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const set = <K extends keyof EventItem>(key: K, value: EventItem[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleTitle = (title: string) => {
    setForm((f) => ({
      ...f,
      title,
      slug: slugEdited ? f.slug : slugify(title),
    }));
  };

  const handleCalendarDate = (key: "startDate" | "endDate", value: string) => {
    const next = { ...dateSelection, [key]: value };
    const date = next.startDate ? formatEventDate(next) : "";
    set("date", date);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = { ...form, slug: form.slug || slugify(form.title) };
      if (isNew) await createEvent(payload);
      else await updateEvent(id!, payload);
      await refresh();
      navigate("/admin/events");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageLoader variant="inline" label="Loading event" />;
  }

  return (
    <form onSubmit={handleSubmit}>
      <PageHeader
        sticky
        title={isNew ? "New event" : "Edit event"}
        backTo="/admin/events"
        backLabel="Events"
        error={error}
        actions={
          <AdminButton type="submit" disabled={saving || loadFailed}>
            {saving && <Loader2 size={16} className="animate-spin" />}
            Save event
          </AdminButton>
        }
      />

      <div className="mt-8 grid gap-10 lg:grid-cols-3 lg:gap-12">
        <div className="space-y-10 lg:col-span-2">
          <Section title="Details">
            <div className="space-y-4">
              <Field label="Title">
                <Input
                  value={form.title}
                  onChange={(e) => handleTitle(e.target.value)}
                  required
                />
              </Field>
              <Field label="Slug" hint="Used in the URL: /events/your-slug">
                <Input
                  value={form.slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    set("slug", slugify(e.target.value));
                  }}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Start date">
                  <Input
                    type="date"
                    value={dateSelection.startDate}
                    onChange={(e) =>
                      handleCalendarDate("startDate", e.target.value)
                    }
                  />
                </Field>
                <Field label="End date" hint="Optional for multi-day events">
                  <Input
                    type="date"
                    value={dateSelection.endDate}
                    min={dateSelection.startDate || undefined}
                    onChange={(e) => handleCalendarDate("endDate", e.target.value)}
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Display date"
                  hint="Auto-filled from the calendar, editable if needed."
                >
                  <Input
                    value={form.date}
                    onChange={(e) => set("date", e.target.value)}
                  />
                </Field>
                <Field label="Location">
                  <Input
                    value={form.location}
                    onChange={(e) => set("location", e.target.value)}
                  />
                </Field>
              </div>
              <Field label="Short summary" hint="Shown on cards">
                <Textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                />
              </Field>
            </div>
          </Section>

          <Section title="Full description">
            <RichTextEditor
              value={form.body ?? ""}
              onChange={(html) => set("body", html)}
              placeholder="Full event description shown on the detail page…"
            />
          </Section>
        </div>

        <div className="space-y-10">
          <Section title="Publishing">
            <div className="space-y-4">
              <Toggle
                checked={form.published ?? true}
                onChange={(v) => set("published", v)}
                label="Published"
              />
              <Toggle
                checked={form.featured ?? false}
                onChange={(v) => set("featured", v)}
                label="Featured"
              />
              <Field label="Sort order" hint="Lower numbers appear first">
                <Input
                  type="number"
                  value={form.order ?? 0}
                  onChange={(e) => set("order", Number(e.target.value))}
                />
              </Field>
            </div>
          </Section>

          <Section title="Cover image">
            <div className="space-y-4">
              <MediaInput
                value={form.imageUrl}
                onChange={(url) => set("imageUrl", url)}
              />
              <Field label="Image alt text">
                <Input
                  value={form.imageAlt}
                  onChange={(e) => set("imageAlt", e.target.value)}
                />
              </Field>
            </div>
          </Section>

          <Section title="Registration">
            <div className="space-y-4">
              <Toggle
                checked={form.registrationEnabled ?? true}
                onChange={(v) => set("registrationEnabled", v)}
                label="Registration button enabled"
              />
              <Field label="Button label">
                <Input
                  value={form.ctaLabel}
                  onChange={(e) => set("ctaLabel", e.target.value)}
                />
              </Field>
            </div>
          </Section>
        </div>
      </div>

      {!isNew && !loadFailed && (
        <Section title="Registrations" className="mt-12">
          {registrations.length === 0 ? (
            <p className="text-sm text-slate-600">
              Nobody has registered for this event yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm text-slate-700">
                <thead className="border-b border-navy/20 text-slate-600">
                  <tr>
                    {["Name", "Email", "Phone", "Registered"].map((heading) => (
                      <th key={heading} className="py-2.5 pr-6 font-medium">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10">
                  {registrations.map((registration) => (
                    <tr key={registration.id}>
                      <td className="py-3 pr-6 font-medium text-navy">
                        {registration.name}
                      </td>
                      <td className="py-3 pr-6">
                        <a
                          href={`mailto:${registration.email}`}
                          className="hover:text-royal"
                        >
                          {registration.email}
                        </a>
                      </td>
                      <td className="py-3 pr-6">{registration.phone}</td>
                      <td className="py-3">
                        {new Date(registration.createdAt).toLocaleDateString(
                          undefined,
                          { dateStyle: "medium" },
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>
      )}
    </form>
  );
}
