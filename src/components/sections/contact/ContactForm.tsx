import { useContent } from "../../../lib/ContentContext";
import type { SubmissionType } from "../../../types/content";
import { InquiryForm } from "../../forms/InquiryForm";

const inquiryTypes: SubmissionType[] = [
  "Speaking Invitation",
  "Business Inquiry",
  "Prayer Request",
  "Media Request",
  "Partnership",
];

/**
 * Public contact form. Submissions are saved to Supabase and surface in the
 * admin "Messages" area.
 */
export function ContactForm() {
  const { headings } = useContent();
  return (
    <InquiryForm
      defaultType="Speaking Invitation"
      types={inquiryTypes}
      title={headings.contactForm.heading}
      messagePlaceholder="Tell us more about how we can help…"
    />
  );
}
