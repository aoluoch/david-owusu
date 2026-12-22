import { LayoutDashboard, Pencil } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext";
import { Container } from "../ui/Container";

/** Where each public page is edited. Matched by the start of the path. */
const editors: [path: string, editor: string][] = [
  ["/about", "/admin/content?tab=about"],
  ["/leadership", "/admin/content?tab=leadership"],
  ["/corporate", "/admin/content?tab=corporate"],
  ["/events", "/admin/events"],
  ["/blog", "/admin/blog"],
  ["/gallery", "/admin/gallery"],
  ["/contact", "/admin/content?tab=contact"],
  ["/invite", "/admin/content?tab=headings"],
  ["/partner", "/admin/content?tab=headings"],
  ["/privacy-policy", "/admin/content?tab=legal"],
  ["/terms-and-conditions", "/admin/content?tab=legal"],
];

/** Shown on the public site to a signed-in admin only. */
export function AdminBar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) return null;

  const editor =
    editors.find(([path]) => pathname.startsWith(path))?.[1] ??
    "/admin/content?tab=hero";
  const link =
    "inline-flex items-center gap-2 py-2.5 transition-colors hover:text-gold";

  return (
    <aside aria-label="Admin shortcuts" className="bg-navy text-sm text-white">
      <Container className="flex items-center justify-between gap-6">
        <Link to="/admin" className={link}>
          <LayoutDashboard size={16} /> Admin dashboard
        </Link>
        <Link to={editor} className={link}>
          <Pencil size={15} /> Edit this page
        </Link>
      </Container>
    </aside>
  );
}
