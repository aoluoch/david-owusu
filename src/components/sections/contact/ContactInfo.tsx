import { useContent } from "../../../lib/ContentContext";

export function ContactInfo() {
  const { contact, headings } = useContent();
  const rows = [
    {
      label: "Email",
      value: contact.email,
      href: `mailto:${contact.email}`,
    },
    {
      label: "Phone",
      value: contact.phone,
      href: `tel:${contact.phone.replace(/\s+/g, "")}`,
    },
    { label: "Address", value: contact.address },
  ].filter((row) => row.value);

  return (
    <div className="lg:sticky lg:top-32">
      <h2 className="text-title text-navy">{headings.contactOffice.heading}</h2>
      <p className="mt-5 max-w-[40ch] leading-relaxed text-slate-600">
        {headings.contactOffice.subheading}
      </p>
      <dl className="mt-8 border-b border-navy/20">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-[6rem_1fr] gap-4 border-t border-navy/20 py-4"
          >
            <dt className="text-slate-500">{row.label}</dt>
            <dd className="min-w-0 break-words text-navy">
              {row.href ? (
                <a href={row.href} className="link-line text-royal">
                  {row.value}
                </a>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
