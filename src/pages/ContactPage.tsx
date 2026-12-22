import { useContent } from "../lib/ContentContext";
import { ContactFAQ, ContactPanel } from "../components/sections/contact";
import { PageHero } from "../components/sections/shared";
import { breadcrumbJsonLd, useSeo } from "../lib/seo";

export function ContactPage() {
  const { pageHeaders } = useContent();
  useSeo({
    title: "Contact David Owusu",
    description:
      "Contact Dr. David Owusu's team about speaking, coaching, partnerships, prayer, media, or general inquiries.",
    path: "/contact",
    jsonLd: [
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
      ]),
    ],
  });

  return (
    <>
      <PageHero
        title={pageHeaders.contact.title}
        description={pageHeaders.contact.description}
      />
      <ContactPanel />
      <ContactFAQ />
    </>
  );
}
