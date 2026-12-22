import { useContent } from "../lib/ContentContext";
import { Container } from "../components/ui/Container";
import { InquiryForm } from "../components/forms/InquiryForm";
import { PageHero } from "../components/sections/shared";
import { breadcrumbJsonLd, useSeo } from "../lib/seo";

export function InvitePage() {
  const { pageHeaders, headings } = useContent();
  useSeo({
    title: "Invite David Owusu to Speak",
    description:
      "Invite Dr. David Owusu to speak at your conference, leadership gathering, ministry event, or corporate engagement.",
    path: "/invite",
    jsonLd: [
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Invite David", path: "/invite" },
      ]),
    ],
  });

  return (
    <>
      <PageHero
        title={pageHeaders.invite.title}
        description={pageHeaders.invite.description}
      />
      <section className="bg-white py-16 sm:py-20 lg:py-28">
        <Container>
          <div className="min-w-0 max-w-3xl">
            <InquiryForm
              defaultType="Speaking Invitation"
              title={headings.inviteForm.heading}
              subjectLabel="Event name & preferred date(s)"
              messagePlaceholder="Describe your audience, theme, location, and what you're hoping David will address…"
            />
          </div>
        </Container>
      </section>
    </>
  );
}
