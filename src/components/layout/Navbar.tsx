import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useContent } from "../../lib/ContentContext";
import { cn } from "../../lib/utils";
import { SmartButtonLink } from "../ui/Button";
import { Container } from "../ui/Container";

export function Navbar() {
  const { brand, nav, ctaButtons } = useContent();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Route changes, including browser navigation, dismiss the mobile menu.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <nav
      aria-label="Main"
      className="sticky top-0 z-50 border-b border-navy/10 bg-white"
    >
      <Container className="flex h-18 items-center justify-between gap-6">
        <Link
          to="/"
          className="whitespace-nowrap font-heading text-xl font-semibold tracking-tight text-navy"
        >
          {brand.name}
        </Link>

        <div className="hidden h-full items-center gap-6 lg:flex xl:gap-8">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "flex h-full items-center border-b-2 pt-0.5 text-sm transition-colors",
                  isActive
                    ? "border-gold font-medium text-navy"
                    : "border-transparent text-slate-600 hover:text-royal",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <span className="hidden xl:block">
            <SmartButtonLink
              to={ctaButtons.secondary.to}
              variant="outlineDark"
              size="md"
            >
              {ctaButtons.secondary.label}
            </SmartButtonLink>
          </span>
          <SmartButtonLink to={ctaButtons.primary.to} variant="primary" size="md">
            {ctaButtons.primary.label}
          </SmartButtonLink>
        </div>

        <button
          type="button"
          className="-mr-2 rounded-md p-2 text-navy lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </Container>

      {open && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto bg-navy px-5 pb-10 pt-4 sm:px-8 lg:hidden"
        >
          <ul className="divide-y divide-white/15">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    cn(
                      "block py-3.5 font-heading text-2xl",
                      isActive ? "text-gold" : "text-white",
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3">
            <SmartButtonLink to={ctaButtons.primary.to} variant="gold">
              {ctaButtons.primary.label}
            </SmartButtonLink>
            <SmartButtonLink to={ctaButtons.secondary.to} variant="outline">
              {ctaButtons.secondary.label}
            </SmartButtonLink>
          </div>
        </div>
      )}
    </nav>
  );
}
