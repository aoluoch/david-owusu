import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AdminBar } from "../components/layout/AdminBar";
import { Footer } from "../components/layout/Footer";
import { Navbar } from "../components/layout/Navbar";

export function MainLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <AdminBar />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
