import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Mail, MailOpen, RefreshCw, Reply, Trash2 } from "lucide-react";
import { useLocation } from "react-router-dom";
import type { Submission } from "../types/content";
import {
  deleteSubmission,
  listSubmissions,
  setSubmissionRead,
} from "../lib/api";
import { cn } from "../lib/utils";
import { PageLoader } from "../components/ui/PageLoader";
import { EmptyState, IconButton, PageHeader } from "./components/ui";

function formatDate(iso: string, withTime = true): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: withTime ? "short" : undefined,
      });
}

export function AdminMessages() {
  const [items, setItems] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const location = useLocation();
  // The dashboard links straight to one message.
  const [selectedId, setSelectedId] = useState<string | null>(
    (location.state as { messageId?: string } | null)?.messageId ?? null,
  );
  const linkedId = useRef(selectedId);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  // Opening a message marks it as read, however it was opened.
  const markRead = (id: string) => {
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, read: true } : x)),
    );
    setSubmissionRead(id, true).catch(() => {
      /* keep optimistic state */
    });
  };

  const load = () => {
    setLoading(true);
    setError(null);
    listSubmissions()
      .then((messages) => {
        setItems(messages);
        const opened = messages.find((m) => m.id === linkedId.current);
        linkedId.current = null;
        if (opened?.id && !opened.read) markRead(opened.id);
      })
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Failed to load messages."),
      )
      .finally(() => setLoading(false));
  };

  // The initial request owns this screen's loading state.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(load, []);

  const unreadCount = useMemo(
    () => items.filter((m) => !m.read).length,
    [items],
  );

  const visible = useMemo(
    () => (filter === "unread" ? items.filter((m) => !m.read) : items),
    [items, filter],
  );

  const selected = useMemo(
    () => items.find((m) => m.id === selectedId) ?? null,
    [items, selectedId],
  );

  const openMessage = (m: Submission) => {
    setSelectedId(m.id ?? null);
    if (!m.read && m.id) markRead(m.id);
  };

  const toggleRead = async (m: Submission) => {
    if (!m.id) return;
    const next = !m.read;
    setItems((prev) =>
      prev.map((x) => (x.id === m.id ? { ...x, read: next } : x)),
    );
    try {
      await setSubmissionRead(m.id, next);
    } catch {
      load();
    }
  };

  const handleDelete = async (m: Submission) => {
    if (!m.id) return;
    if (!window.confirm(`Delete this message from ${m.name}?`)) return;
    try {
      await deleteSubmission(m.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete.");
      return;
    }
    if (selectedId === m.id) setSelectedId(null);
    setItems((prev) => prev.filter((x) => x.id !== m.id));
  };

  return (
    <>
      <PageHeader
        title="Messages"
        description="Sent through the website forms."
        error={error}
        actions={
          <>
            <div className="flex rounded-md border border-navy/30 p-0.5">
              {(["all", "unread"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "rounded-[0.25rem] px-3 py-1.5 text-sm font-medium transition-colors",
                    filter === f
                      ? "bg-navy text-white"
                      : "text-slate-600 hover:text-navy",
                  )}
                >
                  {f === "all" ? "All" : `Unread (${unreadCount})`}
                </button>
              ))}
            </div>
            <IconButton icon={RefreshCw} label="Refresh" onClick={load} />
          </>
        }
      />

      <div className="mt-6">
        {loading ? (
          <PageLoader variant="inline" />
        ) : items.length === 0 ? (
          !error && (
            <EmptyState title="No messages yet">
              Inquiries and event registrations will arrive here.
            </EmptyState>
          )
        ) : (
          <div className="grid grid-cols-1 border-t border-navy/20 lg:grid-cols-5">
            {/* On small screens an open message replaces the list. */}
            <div
              className={cn(
                "lg:col-span-2 lg:block lg:max-h-[calc(100dvh-13rem)] lg:overflow-y-auto lg:border-r lg:border-navy/15",
                selected && "hidden",
              )}
            >
              {visible.length === 0 ? (
                <p className="py-6 text-sm text-slate-600">
                  No unread messages.
                </p>
              ) : (
                <ul className="divide-y divide-navy/10">
                  {visible.map((m) => (
                    <li key={m.id}>
                      <button
                        type="button"
                        onClick={() => openMessage(m)}
                        aria-current={selectedId === m.id ? "true" : undefined}
                        className={cn(
                          "block w-full px-4 py-4 text-left transition-colors",
                          selectedId === m.id
                            ? "bg-royal/10"
                            : "hover:bg-light",
                        )}
                      >
                        <span className="flex items-baseline justify-between gap-3">
                          <span
                            className={cn(
                              "flex min-w-0 items-center gap-2 text-sm",
                              m.read
                                ? "text-slate-700"
                                : "font-semibold text-navy",
                            )}
                          >
                            {!m.read && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-royal">
                                <span className="sr-only">Unread</span>
                              </span>
                            )}
                            <span className="truncate">
                              {m.name || "Anonymous"}
                            </span>
                          </span>
                          <span className="shrink-0 text-xs text-slate-500">
                            {formatDate(m.createdAt, false)}
                          </span>
                        </span>
                        <span className="mt-1 block truncate text-sm text-navy">
                          {m.type}
                        </span>
                        <span className="mt-0.5 block truncate text-sm text-slate-600">
                          {m.message}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div
              className={cn(
                "lg:col-span-3 lg:block lg:pl-10",
                !selected && "hidden",
              )}
            >
              {selected ? (
                <article className="pt-6">
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="mb-5 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-royal lg:hidden"
                  >
                    <ArrowLeft size={15} /> All messages
                  </button>
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="break-words font-heading text-2xl font-semibold text-navy sm:text-3xl">
                        {selected.name || "Anonymous"}
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-600">
                        {selected.type}, {formatDate(selected.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center">
                      <IconButton
                        icon={selected.read ? MailOpen : Mail}
                        label={selected.read ? "Mark as unread" : "Mark as read"}
                        onClick={() => toggleRead(selected)}
                      />
                      <IconButton
                        icon={Trash2}
                        label="Delete"
                        danger
                        onClick={() => handleDelete(selected)}
                      />
                    </div>
                  </div>

                  <dl className="mt-6 grid gap-x-8 gap-y-4 border-y border-navy/15 py-5 text-sm sm:grid-cols-2">
                    {[
                      {
                        label: "Email",
                        value: selected.email,
                        href: `mailto:${selected.email}`,
                      },
                      {
                        label: "Phone",
                        value: selected.phone,
                        href: `tel:${selected.phone}`,
                      },
                      { label: "Organization", value: selected.organization },
                      { label: "Subject", value: selected.subject },
                    ]
                      .filter(({ value }) => value)
                      .map(({ label, value, href }) => (
                        <div key={label} className="min-w-0">
                          <dt className="text-slate-500">{label}</dt>
                          <dd className="mt-0.5 break-words font-medium text-navy">
                            {href ? (
                              <a href={href} className="hover:text-royal">
                                {value}
                              </a>
                            ) : (
                              value
                            )}
                          </dd>
                        </div>
                      ))}
                  </dl>

                  <p className="mt-6 max-w-prose whitespace-pre-wrap break-words leading-relaxed text-slate-700">
                    {selected.message}
                  </p>

                  <a
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(
                      `Re: ${selected.type}`,
                    )}`}
                    className="mt-8 inline-flex items-center gap-2 rounded-md bg-royal px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy"
                  >
                    <Reply size={16} /> Reply by email
                  </a>
                </article>
              ) : (
                <p className="py-6 text-sm text-slate-600">
                  Select a message to read it.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
