import { ArrowUpRight } from "lucide-react";
import { useContent } from "../../../lib/ContentContext";
import { hasMediaUrl } from "../../../lib/utils";
import { Container } from "../../ui/Container";
import { Reveal } from "../../ui/Reveal";
import { SectionHeading } from "../../ui/SectionHeading";

interface FeaturedOrganizationsProps {
  limit?: number;
}

function isActiveWebsite(url?: string, enabled = true) {
  const normalized = url?.trim();
  return enabled && Boolean(normalized) && normalized !== "#";
}

export function FeaturedOrganizations({ limit }: FeaturedOrganizationsProps) {
  const { organizations, headings } = useContent();
  const visibleOrganizations =
    limit === undefined ? organizations : organizations.slice(0, limit);
  if (visibleOrganizations.length === 0) return null;

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-28">
      <Container>
        <SectionHeading
          {...headings.organizations}
        />
        <Reveal>
          <ul className="border-b border-navy/20">
            {visibleOrganizations.map((org) => (
              <li
                key={org.name}
                className="grid items-center gap-5 border-t border-navy/20 py-7 sm:grid-cols-[9rem_1fr] sm:gap-8 lg:grid-cols-[9rem_5fr_6fr_8.5rem]"
              >
                {hasMediaUrl(org.logoUrl) ? (
                  <img
                    src={org.logoUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    width={288}
                    height={192}
                    className="h-24 w-36 object-contain object-left"
                  />
                ) : (
                  <span aria-hidden className="hidden h-px w-12 bg-gold sm:block" />
                )}
                <h3 className="text-2xl font-semibold tracking-tight text-navy">
                  {org.name}
                </h3>
                <p className="leading-relaxed text-slate-600 sm:col-start-2 lg:col-start-auto">
                  {org.description}
                </p>
                {isActiveWebsite(org.websiteUrl, org.websiteEnabled !== false) && (
                  <a
                    href={org.websiteUrl?.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-royal sm:col-start-2 lg:col-start-auto"
                  >
                    <span className="link-line">Visit website</span>
                    <ArrowUpRight size={18} />
                    <span className="sr-only">: {org.name} (opens in a new tab)</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
