import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  ExternalLink,
  FileText,
  GalleryHorizontalEnd,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  PanelsTopLeft,
  ShieldCheck,
  X,
} from "lucide-react";
import { Globe } from "../components/ui/Globe";
import { useAuth } from "../lib/AuthContext";
import { cn } from "../lib/utils";
import { useSeo } from "../lib/seo";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/content", label: "Site content", icon: PanelsTopLeft },
  { to: "/admin/events", label: "Events", icon: CalendarDays },
  { to: "/admin/blog", label: "Blog", icon: FileText },
  { to: "/admin/gallery", label: "Gallery", icon: GalleryHorizontalEnd },
  { to: "/admin/media", label: "Images", icon: Images },
  { to: "/admin/messages", label: "Messages", icon: Mail },
  { to: "/admin/admins", label: "Admins", icon: ShieldCheck, ownerOnly: true },
];

const linkBase =
  "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors";
const linkIdle = "text-white/75 hover:bg-white/5 hover:text-white";

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const items = navItems.filter((item) => !item.ownerOnly || user?.isOwner);

  useSeo({
    title: "Website Administration",
    description: "Private website administration area.",
    path: "/admin",
    noindex: true,
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-white">
      <aside
        id="admin-menu"
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-hidden bg-navy text-white transition-[transform,visibility] duration-200 lg:visible lg:static lg:translate-x-0",
          open ? "visible translate-x-0" : "invisible -translate-x-full",
        )}
      >
        <Globe className="pointer-events-none absolute -bottom-20 -right-28 h-80 w-80 text-white/20" />

        <div className="relative flex items-start justify-between px-6 pb-6 pt-7">
          <Link to="/admin" onClick={() => setOpen(false)}>
            <span className="block font-heading text-xl font-semibold tracking-tight">
              David Owusu
            </span>
            <span className="mt-0.5 block text-sm text-white/60">
              Website admin
            </span>
          </Link>
          <button
            type="button"
            className="-mr-2 rounded-md p-2 lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav
          aria-label="Admin"
          className="relative flex-1 space-y-1 overflow-y-auto px-3"
        >
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  linkBase,
                  isActive ? "bg-white/10 font-medium text-gold" : linkIdle,
                )
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="relative mx-3 space-y-1 border-t border-white/15 py-4">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className={cn(linkBase, linkIdle)}
          >
            <ExternalLink size={18} /> View site
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className={cn(linkBase, linkIdle)}
          >
            <LogOut size={18} /> Log out
          </button>
          <p
            className="truncate px-3 pt-2 text-xs text-white/60"
            title={user?.email}
          >
            {user?.name || user?.email}
          </p>
        </div>
      </aside>

      {open && (
        <div
          className="fixed inset-0 z-30 bg-navy/60 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between bg-navy px-5 py-3 text-white sm:px-8 lg:hidden">
          <Link to="/admin" className="font-heading text-lg font-semibold">
            David Owusu
          </Link>
          <button
            type="button"
            className="-mr-2 rounded-md p-2"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="admin-menu"
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
        </div>

        <main className="flex-1 overflow-y-auto px-5 pb-16 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
