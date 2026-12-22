import { useRef, useState, type FormEvent } from "react";
import { Loader2, X } from "lucide-react";
import type { EventItem } from "../../../types/content";
import { createEventRegistration, slugify } from "../../../lib/api";
import { Button } from "../../ui/Button";

interface EventRegistrationButtonProps {
  event: EventItem;
  variant?: "primary" | "gold" | "outline" | "outlineDark";
  size?: "md" | "lg";
  className?: string;
}

const inputClass =
  "w-full min-w-0 rounded-md border border-slate-400 bg-white px-4 py-3 text-base text-navy transition-colors hover:border-navy focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/25";

const fields = [
  { name: "name", label: "Full name", type: "text", maxLength: 200, autoComplete: "name" },
  { name: "email", label: "Email", type: "email", maxLength: 254, autoComplete: "email" },
  { name: "phone", label: "Phone", type: "tel", maxLength: 50, autoComplete: "tel" },
];

export function EventRegistrationButton({
  event,
  variant = "primary",
  size = "md",
  className,
}: EventRegistrationButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (event.registrationEnabled === false) return null;

  const eventId = event.id ?? event.slug ?? slugify(event.title);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = e.currentTarget;
    const data = new FormData(form);
    // Hidden field that only bots fill in: accept silently, store nothing.
    if (data.get("website")) {
      setSubmitted(true);
      setSubmitting(false);
      return;
    }

    try {
      await createEventRegistration({
        eventId,
        eventTitle: event.title,
        name: String(data.get("name") ?? "").trim(),
        email: String(data.get("email") ?? "").trim(),
        phone: String(data.get("phone") ?? "").trim(),
      });
      setSubmitted(true);
      form.reset();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const close = () => dialogRef.current?.close();

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        onClick={() => {
          setSubmitted(false);
          setError(null);
          dialogRef.current?.showModal();
        }}
      >
        {event.ctaLabel || "Register Now"}
      </Button>

      <dialog
        ref={dialogRef}
        aria-label={`Register for ${event.title}`}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-auto w-[calc(100%-2rem)] max-w-lg whitespace-normal bg-white text-left backdrop:bg-navy/80"
      >
        <div className="p-6 sm:p-9">
          <div className="mb-7 flex items-start justify-between gap-4">
            <h2 className="min-w-0 break-words text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
              {submitted ? "You're registered" : `Register for ${event.title}`}
            </h2>
            <button
              type="button"
              onClick={close}
              className="-mr-2 -mt-1 rounded-md p-2 text-slate-600 hover:text-navy"
              aria-label="Close registration form"
            >
              <X size={22} />
            </button>
          </div>

          {submitted ? (
            <div role="status">
              <p className="leading-relaxed text-slate-600">
                Thank you. The team has your details for {event.title}.
              </p>
              <Button type="button" size="md" className="mt-7" onClick={close}>
                Done
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              {fields.map(({ label, ...field }) => (
                <label key={field.name} className="block">
                  <span className="mb-1.5 block text-sm font-medium text-navy">
                    {label}
                  </span>
                  <input {...field} required className={inputClass} />
                </label>
              ))}
              {error && (
                <p role="alert" className="font-medium text-red-700">
                  {error}
                </p>
              )}
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting && <Loader2 size={18} className="animate-spin" />}
                Submit registration
              </Button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
