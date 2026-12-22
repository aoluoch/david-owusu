import { useContent } from "../lib/ContentContext";
import { Container } from "../components/ui/Container";
import { InquiryForm } from "../components/forms/InquiryForm";
import { PageHero } from "../components/sections/shared";
import { breadcrumbJsonLd, useSeo } from "../lib/seo";

export function PartnerPage() {
  const { pageHeaders, headings } = useContent();
  useSeo({
    title: "Partner With David Owusu",
    description:
      "Explore partnerships that advance leadership, ministry, enterprise, and community transformation with David Owusu.",
    path: "/partner",
    jsonLd: [
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Partner", path: "/partner" },
      ]),
    ],
  });

  return (
    <>
      <PageHero
        title={pageHeaders.partner.title}
        description={pageHeaders.partner.description}
      />
      <section className="bg-white py-16 sm:py-20 lg:py-28">
        <Container>
          <div className="min-w-0 max-w-3xl">
            <InquiryForm
              defaultType="Partnership"
              title={headings.partnerForm.heading}
              subjectLabel="Organization & area of partnership"
              messagePlaceholder="Tell us about your organization and the kind of partnership you have in mind…"
            />
          </div>
        </Container>
      </section>
    </>
  );
}
