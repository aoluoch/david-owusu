import { createBrowserRouter } from "react-router-dom";
import { RESET_PASSWORD_PATH } from "../lib/supabase";
import { MainLayout } from "../layouts/MainLayout";
import { HomePage } from "../pages/HomePage";
import { PageLoader } from "../components/ui/PageLoader";
import { RequireAuth } from "../admin/RequireAuth";

const routeFallback = <PageLoader variant="fullscreen" label="Loading page" />;

// Load non-home routes only when matched. The public homepage no longer
// downloads the entire admin dashboard and every other page up front.
export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    hydrateFallbackElement: routeFallback,
    children: [
      { index: true, element: <HomePage /> },
      { path: "about", lazy: async () => ({ Component: (await import("../pages/AboutPage")).AboutPage }) },
      { path: "leadership", lazy: async () => ({ Component: (await import("../pages/LeadershipPage")).LeadershipPage }) },
      { path: "corporate", lazy: async () => ({ Component: (await import("../pages/CorporatePage")).CorporatePage }) },
      { path: "events", lazy: async () => ({ Component: (await import("../pages/EventsPage")).EventsPage }) },
      { path: "events/:slug", lazy: async () => ({ Component: (await import("../pages/EventDetailPage")).EventDetailPage }) },
      { path: "blog", lazy: async () => ({ Component: (await import("../pages/BlogPage")).BlogPage }) },
      { path: "blog/:slug", lazy: async () => ({ Component: (await import("../pages/BlogPostPage")).BlogPostPage }) },
      { path: "gallery", lazy: async () => ({ Component: (await import("../pages/GalleryPage")).GalleryPage }) },
      { path: "contact", lazy: async () => ({ Component: (await import("../pages/ContactPage")).ContactPage }) },
      { path: "invite", lazy: async () => ({ Component: (await import("../pages/InvitePage")).InvitePage }) },
      { path: "partner", lazy: async () => ({ Component: (await import("../pages/PartnerPage")).PartnerPage }) },
      { path: "privacy-policy", lazy: async () => {
          const { LegalPage } = await import("../pages/LegalPage");
          return { Component: () => <LegalPage page="privacy" /> };
        } },
      {
        path: "terms-and-conditions",
        lazy: async () => {
          const { LegalPage } = await import("../pages/LegalPage");
          return { Component: () => <LegalPage page="terms" /> };
        },
      },
      { path: "*", lazy: async () => ({ Component: (await import("../pages/NotFoundPage")).NotFoundPage }) },
    ],
  },
  { path: "/admin/login", hydrateFallbackElement: routeFallback, lazy: async () => ({ Component: (await import("../admin/AdminLogin")).AdminLogin }) },
  { path: RESET_PASSWORD_PATH, hydrateFallbackElement: routeFallback, lazy: async () => ({ Component: (await import("../admin/AdminResetPassword")).AdminResetPassword }) },
  {
    path: "/admin",
    hydrateFallbackElement: routeFallback,
    lazy: async () => {
      const { AdminLayout } = await import("../admin/AdminLayout");
      return {
        Component: function ProtectedAdminLayout() {
          return <RequireAuth><AdminLayout /></RequireAuth>;
        },
      };
    },
    children: [
      { index: true, lazy: async () => ({ Component: (await import("../admin/AdminDashboard")).AdminDashboard }) },
      { path: "content", lazy: async () => ({ Component: (await import("../admin/AdminContent")).AdminContent }) },
      { path: "events", lazy: async () => ({ Component: (await import("../admin/AdminEvents")).AdminEvents }) },
      { path: "events/new", lazy: async () => ({ Component: (await import("../admin/AdminEventEdit")).AdminEventEdit }) },
      { path: "events/:id", lazy: async () => ({ Component: (await import("../admin/AdminEventEdit")).AdminEventEdit }) },
      { path: "blog", lazy: async () => ({ Component: (await import("../admin/AdminBlog")).AdminBlog }) },
      { path: "blog/new", lazy: async () => ({ Component: (await import("../admin/AdminBlogEdit")).AdminBlogEdit }) },
      { path: "blog/:id", lazy: async () => ({ Component: (await import("../admin/AdminBlogEdit")).AdminBlogEdit }) },
      { path: "gallery", lazy: async () => ({ Component: (await import("../admin/AdminGallery")).AdminGallery }) },
      { path: "media", lazy: async () => ({ Component: (await import("../admin/AdminMedia")).AdminMedia }) },
      { path: "messages", lazy: async () => ({ Component: (await import("../admin/AdminMessages")).AdminMessages }) },
      { path: "admins", lazy: async () => ({ Component: (await import("../admin/AdminAdmins")).AdminAdmins }) },
    ],
  },
]);
