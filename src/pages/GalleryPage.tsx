import { useContent } from "../lib/ContentContext";
import { GalleryGrid } from "../components/sections/gallery";
import { PageHero } from "../components/sections/shared";
import { breadcrumbJsonLd, useSeo } from "../lib/seo";

export function GalleryPage() {
  const { pageHeaders } = useContent();
  useSeo({
    title: "Gallery",
    description:
      "View moments from Dr. David Owusu's conferences, executive engagements, community outreach, and international tours.",
    path: "/gallery",
    jsonLd: [
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Gallery", path: "/gallery" },
      ]),
    ],
  });

  return (
    <>
      <PageHero
        title={pageHeaders.gallery.title}
        description={pageHeaders.gallery.description}
      />
      <GalleryGrid />
    </>
  );
}
