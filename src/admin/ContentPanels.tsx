import type { SiteContentBlob } from "../lib/api";
import type { HeadingKey, LegalPageContent, PageKey } from "../types/content";
import { ICON_NAMES, type IconName } from "../types/content";
import { Icon } from "../components/ui/Icon";
import { ItemListEditor, StringListEditor } from "./components/ListEditor";
import { Field, Input, Section, Select, Textarea } from "./components/ui";

interface PanelProps {
  content: SiteContentBlob;
  /** Update a nested part of the content. */
  patch: (producer: (draft: SiteContentBlob) => void) => void;
}

export function IconSelect({
  value,
  onChange,
}: {
  value: IconName;
  onChange: (icon: IconName) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <Icon name={value} size={24} className="shrink-0 text-royal" />
      <Select
        value={value}
        onChange={(e) => onChange(e.target.value as IconName)}
      >
        {ICON_NAMES.map((name) => (
          <option key={name} value={name}>
            {name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, " ")}
          </option>
        ))}
      </Select>
    </div>
  );
}

export function MenuPanel({ content, patch }: PanelProps) {
  return (
    <Section
      title="Menu links"
      description="The links across the top of every page, in this order."
      className="xl:col-span-2"
    >
      <ItemListEditor
        items={content.nav}
        onChange={(v) => patch((d) => (d.nav = v))}
        template={() => ({ label: "", to: "/" })}
        itemLabel="Link"
        addLabel="Add link"
        renderItem={(link, update) => (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Label">
              <Input
                value={link.label}
                onChange={(e) => update({ label: e.target.value })}
              />
            </Field>
            <Field label="Page" hint="e.g. /about">
              <Input
                value={link.to}
                onChange={(e) => update({ to: e.target.value })}
              />
            </Field>
          </div>
        )}
      />
    </Section>
  );
}

export function StatsPanel({ content, patch }: PanelProps) {
  return (
    <Section
      title="Key numbers"
      description="The blue band under the opening screen. Four fit best."
    >
      <ItemListEditor
        items={content.stats}
        onChange={(v) => patch((d) => (d.stats = v))}
        template={() => ({
          value: 0,
          label: "",
          suffix: "",
          icon: "globe" as IconName,
        })}
        itemLabel="Number"
        addLabel="Add number"
        renderItem={(stat, update) => (
          <div className="grid gap-3 sm:grid-cols-[7rem_7rem_1fr]">
            <Field label="Number">
              <Input
                type="number"
                min={0}
                value={stat.value}
                onChange={(e) => update({ value: Number(e.target.value) || 0 })}
              />
            </Field>
            <Field label="After it">
              <Input
                value={stat.suffix ?? "+"}
                placeholder="e.g. +"
                onChange={(e) => update({ suffix: e.target.value })}
              />
            </Field>
            <Field label="Label">
              <Input
                value={stat.label}
                onChange={(e) => update({ label: e.target.value })}
              />
            </Field>
          </div>
        )}
      />
    </Section>
  );
}

export function InfluencePanel({ content, patch }: PanelProps) {
  return (
    <Section title="Areas of influence">
      <ItemListEditor
        items={content.influenceAreas}
        onChange={(v) => patch((d) => (d.influenceAreas = v))}
        template={() => ({
          title: "",
          description: "",
          icon: "globe" as IconName,
        })}
        itemLabel="Area"
        addLabel="Add area"
        renderItem={(area, update) => (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Title">
                <Input
                  value={area.title}
                  onChange={(e) => update({ title: e.target.value })}
                />
              </Field>
              <Field label="Icon">
                <IconSelect
                  value={area.icon}
                  onChange={(icon) => update({ icon })}
                />
              </Field>
            </div>
            <Field label="Description">
              <Textarea
                value={area.description}
                onChange={(e) => update({ description: e.target.value })}
              />
            </Field>
          </>
        )}
      />
    </Section>
  );
}

export function FaqPanel({ content, patch }: PanelProps) {
  return (
    <Section title="Frequently asked questions" className="xl:col-span-2">
      <ItemListEditor
        items={content.contact.faqs}
        onChange={(v) => patch((d) => (d.contact.faqs = v))}
        template={() => ({ q: "", a: "" })}
        itemLabel="Question"
        addLabel="Add question"
        renderItem={(faq, update) => (
          <>
            <Field label="Question">
              <Input
                value={faq.q}
                onChange={(e) => update({ q: e.target.value })}
              />
            </Field>
            <Field label="Answer">
              <Textarea
                value={faq.a}
                onChange={(e) => update({ a: e.target.value })}
              />
            </Field>
          </>
        )}
      />
    </Section>
  );
}

const pages: { key: PageKey; label: string; headings: [HeadingKey, string][] }[] =
  [
    {
      key: "about",
      label: "About",
      headings: [
        ["biography", "Biography"],
        ["values", "Values"],
        ["awards", "Education and awards"],
      ],
    },
    {
      key: "leadership",
      label: "Leadership",
      headings: [
        ["philosophy", "Philosophy"],
        ["principles", "Principles"],
        ["programs", "Programs"],
        ["books", "Books"],
        ["speakingTopics", "Speaking topics"],
      ],
    },
    {
      key: "corporate",
      label: "Corporate",
      headings: [
        ["corporateBio", "Introduction"],
        ["services", "Services"],
        ["industries", "Industries"],
      ],
    },
    {
      key: "events",
      label: "Events",
      headings: [
        ["eventsUpcoming", "Upcoming events"],
        ["eventsPast", "Past events"],
      ],
    },
    { key: "blog", label: "Blog", headings: [] },
    { key: "gallery", label: "Gallery", headings: [] },
    {
      key: "contact",
      label: "Contact",
      headings: [
        ["contactOffice", "Office details"],
        ["contactForm", "Message form"],
        ["faqs", "Questions"],
      ],
    },
    { key: "invite", label: "Invite", headings: [["inviteForm", "Form"]] },
    { key: "partner", label: "Partner", headings: [["partnerForm", "Form"]] },
  ];

const homeHeadings: [HeadingKey, string][] = [
  ["influence", "Areas of influence"],
  ["organizations", "Institutions (also on Corporate)"],
  ["upcomingEvents", "Events"],
  ["testimonials", "Testimonials"],
  ["gallery", "Gallery"],
];

/** Sections that show only a heading, so there is no introduction to edit. */
const headingOnly: HeadingKey[] = ["contactForm", "inviteForm", "partnerForm"];

function HeadingFields({
  content,
  patch,
  items,
}: PanelProps & { items: [HeadingKey, string][] }) {
  return items.map(([key, label]) => (
    <div key={key} className="space-y-4 rounded-md bg-light p-4 sm:p-5">
      <h3 className="font-heading text-base font-semibold text-navy">
        {label}
      </h3>
      <Field label="Heading">
        <Input
          value={content.headings[key].heading}
          onChange={(e) =>
            patch((d) => (d.headings[key].heading = e.target.value))
          }
        />
      </Field>
      {!headingOnly.includes(key) && (
        <Field label="Introduction" hint="Optional">
          <Textarea
            className="min-h-16"
            value={content.headings[key].subheading}
            onChange={(e) =>
              patch((d) => (d.headings[key].subheading = e.target.value))
            }
          />
        </Field>
      )}
    </div>
  ));
}

export function HeadingsPanel(props: PanelProps) {
  const { content, patch } = props;
  return (
    <div className="space-y-12">
      <Section title="Home page">
        <div className="space-y-5">
          <HeadingFields {...props} items={homeHeadings} />
        </div>
      </Section>
      {pages.map(({ key, label, headings }) => (
        <Section key={key} title={`${label} page`}>
          <div className="space-y-5">
            <Field label="Page title">
              <Input
                value={content.pageHeaders[key].title}
                onChange={(e) =>
                  patch((d) => (d.pageHeaders[key].title = e.target.value))
                }
              />
            </Field>
            <Field label="Page introduction">
              <Textarea
                value={content.pageHeaders[key].description}
                onChange={(e) =>
                  patch((d) => (d.pageHeaders[key].description = e.target.value))
                }
              />
            </Field>
            <HeadingFields {...props} items={headings} />
          </div>
        </Section>
      ))}
    </div>
  );
}

const legalPages = [
  { key: "privacy", label: "Privacy policy" },
  { key: "terms", label: "Terms and conditions" },
] as const;

export function LegalPanel({ content, patch }: PanelProps) {
  return (
    <div className="space-y-12">
      {legalPages.map(({ key, label }) => {
        const page = content.legal[key];
        const set = (change: Partial<LegalPageContent>) =>
          patch((d) => Object.assign(d.legal[key], change));
        return (
          <Section key={key} title={label}>
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Title">
                  <Input
                    value={page.title}
                    onChange={(e) => set({ title: e.target.value })}
                  />
                </Field>
                <Field label="Last updated" hint="e.g. August 7, 2026">
                  <Input
                    value={page.updatedAt}
                    onChange={(e) => set({ updatedAt: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="Introduction">
                <Textarea
                  value={page.introduction}
                  onChange={(e) => set({ introduction: e.target.value })}
                />
              </Field>
              <ItemListEditor
                items={page.sections}
                onChange={(sections) => set({ sections })}
                template={() => ({ title: "", body: [""] })}
                itemLabel="Section"
                addLabel="Add section"
                renderItem={(section, update) => (
                  <>
                    <Field label="Heading">
                      <Input
                        value={section.title}
                        onChange={(e) => update({ title: e.target.value })}
                      />
                    </Field>
                    <StringListEditor
                      items={section.body}
                      onChange={(body) => update({ body })}
                      multiline
                      placeholder="Paragraph"
                      addLabel="Add paragraph"
                    />
                  </>
                )}
              />
            </div>
          </Section>
        );
      })}
    </div>
  );
}
