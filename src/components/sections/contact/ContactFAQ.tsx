import { Plus } from "lucide-react";
import { useContent } from "../../../lib/ContentContext";
import { SplitSection } from "../../ui/SplitSection";

export function ContactFAQ() {
  const { contact, headings } = useContent();
  if (contact.faqs.length === 0) return null;

  return (
    <SplitSection {...headings.faqs} background="light">
      <div className="border-b border-navy/20">
        {contact.faqs.map((faq, i) => (
          <details
            key={faq.q}
            name="faq"
            open={i === 0}
            className="group border-t border-navy/20"
          >
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-lg font-medium text-navy hover:text-royal [&::-webkit-details-marker]:hidden">
              {faq.q}
              <Plus
                size={22}
                strokeWidth={1.5}
                className="mt-0.5 shrink-0 text-royal transition-transform group-open:rotate-45"
              />
            </summary>
            <p className="max-w-[62ch] pb-7 leading-relaxed text-slate-600">
              {faq.a}
            </p>
          </details>
        ))}
      </div>
    </SplitSection>
  );
}
