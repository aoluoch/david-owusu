import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn, isExternalUrl } from "../../lib/utils";

type Variant = "primary" | "gold" | "outline" | "outlineDark";
type Size = "md" | "lg";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

interface LinkButtonProps extends CommonProps {
  to: string;
}

interface AnchorButtonProps extends CommonProps {
  href: string;
  target?: string;
  rel?: string;
}

interface ActionButtonProps extends CommonProps {
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-royal text-white hover:bg-navy",
  gold: "bg-gold text-navy hover:bg-white",
  outline:
    "border border-white/40 text-white hover:border-white hover:bg-white hover:text-navy",
  outlineDark:
    "border border-navy/30 text-navy hover:border-navy hover:bg-navy hover:text-white",
};

const sizes: Record<Size, string> = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60";

function classes(variant: Variant, size: Size, className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export function ButtonLink({
  to,
  variant = "primary",
  size = "lg",
  className,
  children,
}: LinkButtonProps) {
  return (
    <Link to={to} className={classes(variant, size, className)}>
      {children}
    </Link>
  );
}

/**
 * Renders an internal react-router link or an external anchor automatically,
 * based on the `to` value. Use for admin-configurable destinations (e.g. the
 * navbar CTA buttons, event "Register" links) that may point anywhere.
 */
export function SmartButtonLink({
  to,
  variant = "primary",
  size = "lg",
  className,
  children,
}: LinkButtonProps) {
  if (isExternalUrl(to)) {
    const external = /^(https?:)?\/\//i.test(to);
    return (
      <a
        href={to}
        className={classes(variant, size, className)}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link to={to} className={classes(variant, size, className)}>
      {children}
    </Link>
  );
}

export function ButtonAnchor({
  href,
  variant = "primary",
  size = "lg",
  className,
  children,
  ...rest
}: AnchorButtonProps) {
  return (
    <a href={href} className={classes(variant, size, className)} {...rest}>
      {children}
    </a>
  );
}

export function Button({
  variant = "primary",
  size = "lg",
  className,
  children,
  ...rest
}: ActionButtonProps) {
  return (
    <button className={classes(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}
