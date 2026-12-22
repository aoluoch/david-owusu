import { useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import type { SubmissionType } from "../../types/content";
import { createSubmission } from "../../lib/api";
import { cn } from "../../lib/utils";
import { Button } from "../ui/Button";

interface InquiryFormProps {
  /** The submission type saved with the message. */
  defaultType: SubmissionType;
  /** When provided, shows a type picker so the visitor can change the type. */
  types?: SubmissionType[];
  title?: string;
  /** Optional extra single-line field (e.g. event, dates, engagement). */
  subjectLabel?: string;
  messagePlaceholder?: string;
  className?: string;
}

const inputClass =
  "w-full min-w-0 rounded-md border border-slate-400 bg-white px-4 py-3 text-base text-navy transition-colors placeholder:text-slate-500 hover:border-navy focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/25";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-sm font-medium text-navy">{label}</span>
      {children}
    </label>
  );
}

export function InquiryForm({
  defaultType,
  types,
  title = "Send a message",
  subjectLabel,
  messagePlaceholder,
  className,
}: InquiryFormProps) {
  const [type, setType] = useState<SubmissionType>(defaultType);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const form = e.currentTarget;
    const data = new FormData(form);
    const firstName = String(data.get("firstName") ?? "").trim();
    const lastName = String(data.get("lastName") ?? "").trim();
    // Hidden field that only bots fill in: accept silently, store nothing.
    if (data.get("website")) {
      setSubmitted(true);
      setSubmitting(false);
      return;
    }
    try {
      await createSubmission({
        type,
        name: [firstName, lastName].filter(Boolean).join(" "),
        email: String(data.get("email") ?? "").trim(),
        phone: String(data.get("phone") ?? "").trim(),
        organization: String(data.get("organization") ?? "").trim(),
        subject: String(data.get("subject") ?? "").trim(),
        message: String(data.get("message") ?? "").trim(),
      });
      setSubmitted(true);
      form.reset();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className={cn("border-t-2 border-gold bg-light p-8 sm:p-12", className)}
      >
        <h2 className="text-title text-navy">
          Thank you, your message has been received.
        </h2>
        <p className="mt-4 text-lg text-slate-600">
          David&apos;s team will get back to you as soon as possible.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="link-line mt-8 font-medium text-royal"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cn("min-w-0", className)}>
      <h2 className="text-title mb-8 text-navy">{title}</h2>

      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        {types && types.length > 1 && (
          <div className="sm:col-span-2">
            <Field label="What is this about?">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as SubmissionType)}
                className={cn(inputClass, "cursor-pointer")}
              >
                {types.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        )}
        <Field label="First name">
          <input
            type="text"
            name="firstName"
            maxLength={100}
            required
            autoComplete="given-name"
            className={inputClass}
          />
        </Field>
        <Field label="Last name">
          <input
            type="text"
            name="lastName"
            maxLength={99}
            required
            autoComplete="family-name"
            className={inputClass}
          />
        </Field>
        <Field label="Email">
          <input
            type="email"
            name="email"
            maxLength={254}
            required
            autoComplete="email"
            className={inputClass}
          />
        </Field>
        <Field label="Phone">
          <input
            type="tel"
            name="phone"
            maxLength={50}
            required
            autoComplete="tel"
            className={inputClass}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Organization">
            <input
              type="text"
              name="organization"
              maxLength={255}
              required
              autoComplete="organization"
              className={inputClass}
            />
          </Field>
        </div>
        {subjectLabel && (
          <div className="sm:col-span-2">
            <Field label={subjectLabel}>
              <input
                type="text"
                name="subject"
                maxLength={500}
                required
                className={inputClass}
              />
            </Field>
          </div>
        )}
        <div className="sm:col-span-2">
          <Field label="Message">
            <textarea
              name="message"
              maxLength={5000}
              required
              rows={6}
              placeholder={messagePlaceholder}
              className={cn(inputClass, "min-h-36 resize-y")}
            />
          </Field>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-6 font-medium text-red-700">
          {error}
        </p>
      )}
      <Button
        type="submit"
        disabled={submitting}
        className="mt-8 w-full sm:w-auto"
      >
        {submitting && <Loader2 size={18} className="animate-spin" />}
        Send message
      </Button>
    </form>
  );
}
