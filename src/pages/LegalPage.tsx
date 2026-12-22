import { useContent } from "../lib/ContentContext";
import type { LegalPageContent } from "../types/content";
import { Container } from "../components/ui/Container";
import { PageHero } from "../components/sections/shared";
import { breadcrumbJsonLd, useSeo } from "../lib/seo";

interface LegalPageProps {
  page: "privacy" | "terms";
}

export function LegalPage({ page }: LegalPageProps) {
  const { legal } = useContent();
  const content: LegalPageContent = legal[page];
  const path = page === "privacy" ? "/privacy-policy" : "/terms-and-conditions";
  const fallbackTitle = page === "privacy" ? "Privacy Policy" : "Terms and Conditions";

  useSeo({
    title: content.title || fallbackTitle,
    description:
      content.introduction ||
      `Read the ${fallbackTitle.toLowerCase()} for the official David Owusu website.`,
    path,
    jsonLd: [
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: content.title || fallbackTitle, path },
      ]),
    ],
  });

  return (
    <>
      <PageHero
        title={content.title}
        description={`Last updated ${content.updatedAt}`}
      />
      <Container className="py-16 sm:py-20 lg:py-28">
        <p className="text-lead max-w-4xl text-navy">{content.introduction}</p>
        <div className="mt-14 border-b border-navy/20">
          {content.sections.map((section) => (
            <section
              key={section.title}
              className="grid gap-4 border-t border-navy/20 py-9 lg:grid-cols-12 lg:gap-8"
            >
              <h2 className="text-2xl font-semibold tracking-tight text-navy lg:col-span-4">
                {section.title}
              </h2>
              <div className="max-w-[68ch] space-y-4 leading-relaxed text-slate-600 lg:col-span-8">
                {section.body.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
