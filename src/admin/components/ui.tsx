import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { cn, hasMediaUrl } from "../../lib/utils";
import { imageUrl } from "../../lib/images";
import { Globe } from "../../components/ui/Globe";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-navy">
        {label}
      </span>
      {children}
      {hint && (
        <span className="mt-1.5 block text-xs text-slate-500">{hint}</span>
      )}
    </label>
  );
}

const inputBase =
  "w-full rounded-md border border-navy/25 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 hover:border-navy/45 focus:border-royal focus:ring-2 focus:ring-royal/20 disabled:cursor-not-allowed disabled:bg-light disabled:text-slate-400 disabled:hover:border-navy/25";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputBase, props.className)} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(inputBase, props.className)} />;
}

export function Textarea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>,
) {
  return (
    <textarea
      {...props}
      className={cn(
        inputBase,
        "field-sizing-content min-h-24 resize-y",
        props.className,
      )}
    />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 text-left"
    >
      <span className="text-sm font-medium text-navy">{label}</span>
      <span
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors",
          checked ? "bg-royal" : "bg-slate-300",
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform",
            checked && "translate-x-5",
          )}
        />
      </span>
    </button>
  );
}

/** A titled group of fields, set off by a hairline rule rather than a box. */
export function Section({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border-t border-navy/20 pt-6", className)}>
      <h2 className="font-heading text-xl font-semibold text-navy">{title}</h2>
      {description && (
        <p className="mt-1 max-w-prose text-sm text-slate-600">{description}</p>
      )}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Top of every screen. `sticky` keeps the save button and its result in view. */
export function PageHeader({
  title,
  description,
  backTo,
  backLabel,
  actions,
  sticky = false,
  message,
  error,
}: {
  title: string;
  description?: string;
  backTo?: string;
  backLabel?: string;
  actions?: ReactNode;
  sticky?: boolean;
  message?: string | null;
  error?: string | null;
}) {
  return (
    <header
      className={cn(
        "-mx-5 bg-white px-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12",
        sticky
          ? "sticky top-0 z-20 border-b border-navy/10 py-4 lg:py-5"
          : "pb-2 pt-8 lg:pt-10",
      )}
    >
      {backTo && (
        <Link
          to={backTo}
          className="mb-1 inline-flex items-center gap-1.5 text-sm text-slate-600 transition-colors hover:text-royal"
        >
          <ArrowLeft size={15} /> {backLabel}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1
            className={cn(
              "font-heading font-semibold tracking-tight text-navy",
              sticky ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl",
            )}
          >
            {title}
          </h1>
          {description && (
            <p
              className={cn(
                "mt-1.5 text-sm text-slate-600",
                sticky && "hidden sm:block",
              )}
            >
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>
      {message && <Notice className="mt-4">{message}</Notice>}
      {error && (
        <Notice tone="error" className="mt-4">
          {error}
        </Notice>
      )}
    </header>
  );
}

export function Notice({
  tone = "success",
  className,
  children,
}: {
  tone?: "success" | "error";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-md px-4 py-3 text-sm",
        tone === "error" ? "bg-red-50 text-red-800" : "bg-royal/10 text-royal",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="border-y border-navy/15 py-14 text-center">
      <p className="font-heading text-xl text-navy">{title}</p>
      {children && (
        <div className="mx-auto mt-2 max-w-sm text-sm text-slate-600">
          {children}
        </div>
      )}
    </div>
  );
}

export function StatusTag({ published }: { published?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-sm",
        published ? "text-navy" : "text-slate-500",
      )}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          published ? "bg-royal" : "border border-slate-400",
        )}
      />
      {published ? "Published" : "Draft"}
    </span>
  );
}

/** List thumbnail; items without an image get the globe motif. */
export function Thumb({ url }: { url?: string }) {
  if (hasMediaUrl(url)) {
    return (
      <img
        src={imageUrl(url, 480)}
        alt=""
        loading="lazy"
        className="h-14 w-20 shrink-0 object-cover sm:h-16 sm:w-24"
      />
    );
  }
  return (
    <div className="relative h-14 w-20 shrink-0 overflow-hidden bg-navy sm:h-16 sm:w-24">
      <Globe className="absolute -right-4 top-1 h-24 w-24 text-white/50" />
    </div>
  );
}

type ButtonVariant = "primary" | "ghost" | "danger";

const buttonBase =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-royal text-white hover:bg-navy",
  ghost: "border border-navy/30 text-navy hover:border-navy hover:bg-light",
  danger:
    "border border-red-700/40 text-red-700 hover:bg-red-50 disabled:hover:bg-transparent",
};

export function AdminButton({
  variant = "primary",
  className,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
}) {
  return (
    <button
      {...props}
      type={type}
      className={cn(buttonBase, buttonVariants[variant], className)}
    />
  );
}

export function AdminButtonLink({
  to,
  variant = "primary",
  children,
}: {
  to: string;
  variant?: ButtonVariant;
  children: ReactNode;
}) {
  return (
    <Link to={to} className={cn(buttonBase, buttonVariants[variant])}>
      {children}
    </Link>
  );
}

const iconButton =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors disabled:cursor-not-allowed disabled:opacity-30";

export function IconButton({
  icon: Icon,
  label,
  danger = false,
  onClick,
  disabled,
}: {
  icon: LucideIcon;
  label: string;
  danger?: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={cn(
        iconButton,
        danger
          ? "hover:bg-red-50 hover:text-red-700"
          : "hover:bg-royal/10 hover:text-royal",
      )}
    >
      <Icon size={17} />
    </button>
  );
}
