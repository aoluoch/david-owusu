import { useState, type ReactNode } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Globe } from "../../components/ui/Globe";
import { useAuth } from "../../lib/AuthContext";
import { AdminButton, Field, Input, Notice } from "./ui";

/** Shared frame for signing in and resetting a password. */
export function AuthScreen({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const { configured } = useAuth();
  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] bg-white lg:grid-cols-2 lg:grid-rows-1">
      <div className="relative flex flex-col justify-between overflow-hidden bg-navy px-6 py-8 text-white sm:px-10 lg:p-14">
        <Globe
          arcs
          className="absolute -right-24 -top-10 h-72 w-72 text-white/25 lg:-right-40 lg:top-1/2 lg:h-[44rem] lg:w-[44rem] lg:-translate-y-1/2"
        />
        <Link
          to="/"
          className="relative font-heading text-xl font-semibold tracking-tight"
        >
          David Owusu
        </Link>
        <p className="text-display relative mt-10 max-w-sm text-3xl sm:text-4xl lg:mt-0 lg:text-6xl">
          Website admin
        </p>
      </div>

      <div className="flex items-start justify-center px-6 py-12 sm:px-10 lg:items-center">
        <div className="w-full max-w-sm">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-navy">
            {title}
          </h1>
          {description && (
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {description}
            </p>
          )}
          {!configured && (
            <Notice tone="error" className="mt-5">
              Supabase is not configured. Set <code>VITE_SUPABASE_URL</code> and{" "}
              <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in your{" "}
              <code>.env</code>.
            </Notice>
          )}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}

/** A form that shows progress on its button and any error above it. */
export function AuthForm({
  submitLabel,
  onSubmit,
  children,
}: {
  submitLabel: string;
  onSubmit: () => Promise<void>;
  children?: ReactNode;
}) {
  const { configured } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onSubmit();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {children}
      {error && <Notice tone="error">{error}</Notice>}
      <AdminButton
        type="submit"
        disabled={busy || !configured}
        className="w-full"
      >
        {busy && <Loader2 size={16} className="animate-spin" />}
        {submitLabel}
      </AdminButton>
    </form>
  );
}

export function PasswordField({
  label,
  hint,
  value,
  onChange,
  autoComplete,
  minLength,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  // The button sits outside the label, so clicking the label never toggles it.
  return (
    <div className="relative">
      <Field label={label} hint={hint}>
        <Input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          minLength={minLength}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          className="pr-12"
        />
      </Field>
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-pressed={visible}
        aria-label={`Show ${label.toLowerCase()}`}
        title={visible ? "Hide password" : "Show password"}
        className="absolute right-1 top-[1.875rem] flex h-9 w-10 items-center justify-center rounded-md text-slate-500 transition-colors hover:text-royal"
      >
        <Icon size={18} />
      </button>
    </div>
  );
}

export function CodeField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label="6-digit code">
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9 ]{6,7}"
        maxLength={7}
        className="text-center text-lg tracking-[0.4em]"
      />
    </Field>
  );
}
