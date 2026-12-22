import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import type { IconName, SiteContent } from "../types/content";
import { emptySiteContent } from "../data/siteContent";
import {
  fetchSiteContentBlob,
  saveSiteContentBlob,
  type SiteContentBlob,
} from "../lib/api";
import { useContentMeta } from "../lib/ContentContext";
import { cn } from "../lib/utils";
import { PageLoader } from "../components/ui/PageLoader";
import {
  AdminButton,
  Field,
  Input,
  PageHeader,
  Section,
  Select,
  Textarea,
  Toggle,
} from "./components/ui";
import {
  FaqPanel,
  HeadingsPanel,
  IconSelect,
  InfluencePanel,
  LegalPanel,
  MenuPanel,
  StatsPanel,
} from "./ContentPanels";
import { MediaInput } from "./components/MediaInput";
import { ItemListEditor, StringListEditor } from "./components/ListEditor";

function baseBlob(): SiteContentBlob {
  const blob: Partial<SiteContent> = structuredClone(emptySiteContent);
  delete (blob as { events?: unknown }).events;
  return blob as SiteContentBlob;
}

type Tab =
  | "general"
  | "hero"
  | "home"
  | "headings"
  | "institutions"
  | "testimonials"
  | "about"
  | "leadership"
  | "corporate"
  | "contact"
  | "legal"
  | "advanced";

const tabs: { id: Tab; label: string }[] = [
  { id: "general", label: "General and buttons" },
  { id: "hero", label: "Home opening" },
  { id: "home", label: "Home sections" },
  { id: "headings", label: "Titles and headings" },
  { id: "institutions", label: "Institutions" },
  { id: "testimonials", label: "Testimonials" },
  { id: "about", label: "About page" },
  { id: "leadership", label: "Leadership page" },
  { id: "corporate", label: "Corporate page" },
  { id: "contact", label: "Contact and footer" },
  { id: "legal", label: "Legal pages" },
  { id: "advanced", label: "Advanced (JSON)" },
];

export function AdminContent() {
  const { refresh } = useContentMeta();
  const [content, setContent] = useState<SiteContentBlob>(baseBlob);
  const [params, setParams] = useSearchParams();
  const tab = tabs.find((t) => t.id === params.get("tab"))?.id ?? "general";
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [jsonText, setJsonText] = useState("");

  useEffect(() => {
    fetchSiteContentBlob()
      .then((stored) => {
        if (stored) {
          setContent((prev) => deepMerge(prev, stored));
        }
      })
      .catch((e) => {
        // Saving now would replace the stored content with an empty form.
        setLoadFailed(true);
        setError(e instanceof Error ? e.message : "Failed to load content.");
      })
      .finally(() => setLoading(false));
  }, []);

  const jsonPreview = useMemo(
    () => JSON.stringify(content, null, 2),
    [content],
  );

  /** Immutably update a nested part of the content. */
  const patch = (producer: (draft: SiteContentBlob) => void) => {
    setContent((prev) => {
      const draft = structuredClone(prev);
      producer(draft);
      return draft;
    });
  };

  const handleTabChange = (next: Tab) => {
    if (next === "advanced") setJsonText(jsonPreview);
    setParams({ tab: next }, { replace: true });
  };

  const handleSave = async () => {
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      await saveSiteContentBlob(content);
      await refresh();
      setMessage("Content saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save content.");
    } finally {
      setSaving(false);
    }
  };

  const applyJson = () => {
    setError(null);
    try {
      const parsed = JSON.parse(jsonText) as Partial<SiteContentBlob>;
      // Anything left out keeps its default, so no form is missing its field.
      setContent(deepMerge(baseBlob(), parsed));
      setMessage("JSON applied. Click Save to persist.");
    } catch {
      setError("Invalid JSON — please fix and try again.");
    }
  };

  if (loading) {
    return <PageLoader variant="inline" label="Loading content" />;
  }

  return (
    <>
      <PageHeader
        sticky
        title="Site content"
        description="The text, images and buttons across the site."
        message={message}
        error={error}
        actions={
          <AdminButton onClick={handleSave} disabled={saving || loadFailed}>
            {saving && <Loader2 size={16} className="animate-spin" />}
            Save changes
          </AdminButton>
        }
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-12">
        <div className="lg:hidden">
          <Field label="Section">
            <Select
              value={tab}
              onChange={(e) => handleTabChange(e.target.value as Tab)}
            >
              {tabs.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <nav aria-label="Content sections" className="hidden lg:block">
          <ul className="sticky top-36 space-y-1">
            {tabs.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => handleTabChange(t.id)}
                  aria-current={tab === t.id ? "true" : undefined}
                  className={cn(
                    "w-full rounded-md px-3 py-2 text-left text-sm transition-colors",
                    tab === t.id
                      ? "bg-navy font-medium text-white"
                      : "text-slate-600 hover:bg-light hover:text-navy",
                  )}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
      {tab === "general" && (
        <div className="grid gap-12 xl:grid-cols-2">
          <Section title="Brand">
            <div className="space-y-5">
              <Field label="Brand name">
                <Input
                  value={content.brand.name}
                  onChange={(e) => patch((d) => (d.brand.name = e.target.value))}
                />
              </Field>
              <Field label="Tagline">
                <Textarea
                  value={content.brand.tagline}
                  onChange={(e) =>
                    patch((d) => (d.brand.tagline = e.target.value))
                  }
                />
              </Field>
            </div>
          </Section>

          <Section title="Menu bar buttons">
            <div className="space-y-5">
              <div className="space-y-4 rounded-md bg-light p-4 sm:p-5">
                <h3 className="font-heading text-base font-semibold text-navy">
                  Primary button
                </h3>
                <Field label="Label">
                  <Input
                    value={content.ctaButtons.primary.label}
                    onChange={(e) =>
                      patch((d) => (d.ctaButtons.primary.label = e.target.value))
                    }
                  />
                </Field>
                <Field label="Link" hint="/contact or https://…">
                  <Input
                    value={content.ctaButtons.primary.to}
                    onChange={(e) =>
                      patch((d) => (d.ctaButtons.primary.to = e.target.value))
                    }
                  />
                </Field>
              </div>
              <div className="space-y-4 rounded-md bg-light p-4 sm:p-5">
                <h3 className="font-heading text-base font-semibold text-navy">
                  Secondary button
                </h3>
                <Field label="Label">
                  <Input
                    value={content.ctaButtons.secondary.label}
                    onChange={(e) =>
                      patch(
                        (d) => (d.ctaButtons.secondary.label = e.target.value),
                      )
                    }
                  />
                </Field>
                <Field label="Link" hint="/contact or https://…">
                  <Input
                    value={content.ctaButtons.secondary.to}
                    onChange={(e) =>
                      patch((d) => (d.ctaButtons.secondary.to = e.target.value))
                    }
                  />
                </Field>
              </div>
            </div>
          </Section>
          <MenuPanel content={content} patch={patch} />
        </div>
      )}

      {tab === "hero" && (
        <Section title="Homepage opening screen">
          <div className="grid gap-5 xl:grid-cols-2">
            <Field label="Headline">
              <Textarea
                value={content.hero.headline}
                onChange={(e) => patch((d) => (d.hero.headline = e.target.value))}
              />
            </Field>
            <Field label="Subheadline">
              <Textarea
                value={content.hero.subheadline}
                onChange={(e) =>
                  patch((d) => (d.hero.subheadline = e.target.value))
                }
              />
            </Field>
            <Field label="Primary button label">
              <Input
                value={content.hero.primaryCta.label}
                onChange={(e) =>
                  patch((d) => (d.hero.primaryCta.label = e.target.value))
                }
              />
            </Field>
            <Field label="Primary button link">
              <Input
                value={content.hero.primaryCta.to}
                onChange={(e) =>
                  patch((d) => (d.hero.primaryCta.to = e.target.value))
                }
              />
            </Field>
            <Field label="Secondary button label">
              <Input
                value={content.hero.secondaryCta.label}
                onChange={(e) =>
                  patch((d) => (d.hero.secondaryCta.label = e.target.value))
                }
              />
            </Field>
            <Field label="Secondary button link">
              <Input
                value={content.hero.secondaryCta.to}
                onChange={(e) =>
                  patch((d) => (d.hero.secondaryCta.to = e.target.value))
                }
              />
            </Field>
            <div className="xl:col-span-2">
              <Field label="Portrait image">
                <MediaInput
                  value={content.hero.portraitUrl}
                  onChange={(url) => patch((d) => (d.hero.portraitUrl = url))}
                />
              </Field>
            </div>
            <Field label="Portrait alt text">
              <Input
                value={content.hero.portraitAlt}
                onChange={(e) =>
                  patch((d) => (d.hero.portraitAlt = e.target.value))
                }
              />
            </Field>
          </div>
        </Section>
      )}

      {tab === "home" && (
        <div className="space-y-12">
          <Section title="About preview">
            <div className="grid gap-5 xl:grid-cols-2">
              <Field label="Heading">
                <Input
                  value={content.aboutPreview.heading}
                  onChange={(e) =>
                    patch((d) => (d.aboutPreview.heading = e.target.value))
                  }
                />
              </Field>
              <div className="xl:col-span-2">
                <Field label="Body">
                  <Textarea
                    value={content.aboutPreview.body}
                    onChange={(e) =>
                      patch((d) => (d.aboutPreview.body = e.target.value))
                    }
                  />
                </Field>
              </div>
              <Field label="Button label">
                <Input
                  value={content.aboutPreview.ctaLabel}
                  onChange={(e) =>
                    patch((d) => (d.aboutPreview.ctaLabel = e.target.value))
                  }
                />
              </Field>
              <Field label="Button link">
                <Input
                  value={content.aboutPreview.ctaTo}
                  onChange={(e) =>
                    patch((d) => (d.aboutPreview.ctaTo = e.target.value))
                  }
                />
              </Field>
              <div className="xl:col-span-2">
                <Field label="Image">
                  <MediaInput
                    value={content.aboutPreview.imageUrl}
                    onChange={(url) =>
                      patch((d) => (d.aboutPreview.imageUrl = url))
                    }
                  />
                </Field>
              </div>
              <Field label="Image description">
                <Input
                  value={content.aboutPreview.imageAlt}
                  onChange={(e) =>
                    patch((d) => (d.aboutPreview.imageAlt = e.target.value))
                  }
                />
              </Field>
            </div>
          </Section>

          <div className="grid gap-12 xl:grid-cols-2">
            <Section title="Vision">
              <div className="space-y-5">
                <Field label="Title">
                  <Input
                    value={content.visionMission.vision.title}
                    onChange={(e) =>
                      patch(
                        (d) => (d.visionMission.vision.title = e.target.value),
                      )
                    }
                  />
                </Field>
                <Field label="Body">
                  <Textarea
                    value={content.visionMission.vision.body}
                    onChange={(e) =>
                      patch(
                        (d) => (d.visionMission.vision.body = e.target.value),
                      )
                    }
                  />
                </Field>
              </div>
            </Section>
            <Section title="Mission">
              <div className="space-y-5">
                <Field label="Title">
                  <Input
                    value={content.visionMission.mission.title}
                    onChange={(e) =>
                      patch(
                        (d) => (d.visionMission.mission.title = e.target.value),
                      )
                    }
                  />
                </Field>
                <Field label="Body">
                  <Textarea
                    value={content.visionMission.mission.body}
                    onChange={(e) =>
                      patch(
                        (d) => (d.visionMission.mission.body = e.target.value),
                      )
                    }
                  />
                </Field>
              </div>
            </Section>
          </div>
          <StatsPanel content={content} patch={patch} />
          <InfluencePanel content={content} patch={patch} />
        </div>
      )}

      {tab === "headings" && <HeadingsPanel content={content} patch={patch} />}

      {tab === "legal" && <LegalPanel content={content} patch={patch} />}

      {tab === "institutions" && (
        <Section title="Institutions">
          <ItemListEditor
            items={content.organizations}
            onChange={(v) => patch((d) => (d.organizations = v))}
            template={() => ({
              name: "",
              description: "",
              logoUrl: "",
              websiteEnabled: false,
              websiteUrl: "",
            })}
            itemLabel="Institution"
            addLabel="Add institution or initiative"
            renderItem={(item, update) => {
              const websiteEnabled =
                item.websiteEnabled ?? Boolean(item.websiteUrl?.trim());

              return (
                <>
                  <Field label="Name">
                    <Input
                      value={item.name}
                      onChange={(e) => update({ name: e.target.value })}
                    />
                  </Field>
                  <Field label="Description">
                    <Textarea
                      value={item.description}
                      onChange={(e) => update({ description: e.target.value })}
                    />
                  </Field>
                  <Field
                    label="Logo image"
                    hint="Leave blank to show a generated institution placeholder."
                  >
                    <MediaInput
                      value={item.logoUrl}
                      onChange={(url) => update({ logoUrl: url })}
                    />
                  </Field>
                  <Toggle
                    checked={websiteEnabled}
                    onChange={(checked) => update({ websiteEnabled: checked })}
                    label="Show Visit Website link"
                  />
                  <Field label="Website link">
                    <Input
                      value={item.websiteUrl ?? ""}
                      onChange={(e) => update({ websiteUrl: e.target.value })}
                      placeholder="https://..."
                      disabled={!websiteEnabled}
                    />
                  </Field>
                </>
              );
            }}
          />
        </Section>
      )}

      {tab === "testimonials" && (
        <Section title="Testimonials">
          <ItemListEditor
            items={content.testimonials}
            onChange={(v) => patch((d) => (d.testimonials = v))}
            template={() => ({
              quote: "",
              name: "",
              role: "",
              photoUrl: "",
              rating: 5,
            })}
            itemLabel="Testimonial"
            addLabel="Add testimonial"
            renderItem={(item, update) => (
              <>
                <Field label="Quote">
                  <Textarea
                    value={item.quote}
                    onChange={(e) => update({ quote: e.target.value })}
                    className="min-h-28"
                  />
                </Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Name">
                    <Input
                      value={item.name}
                      onChange={(e) => update({ name: e.target.value })}
                    />
                  </Field>
                  <Field label="Role">
                    <Input
                      value={item.role}
                      onChange={(e) => update({ role: e.target.value })}
                    />
                  </Field>
                </div>
                <Field label="Photo">
                  <MediaInput
                    value={item.photoUrl}
                    onChange={(url) => update({ photoUrl: url })}
                  />
                </Field>
              </>
            )}
          />
        </Section>
      )}

      {tab === "about" && (
        <div className="space-y-12">
          <Section title="Image and quote">
            <div className="space-y-5">
              <Field label="Hero image">
                <MediaInput
                  value={content.about.heroImage}
                  onChange={(url) => patch((d) => (d.about.heroImage = url))}
                />
              </Field>
              <Field label="Pull quote">
                <Textarea
                  value={content.about.quote}
                  onChange={(e) => patch((d) => (d.about.quote = e.target.value))}
                />
              </Field>
            </div>
          </Section>

          <Section title="Biography" description="Each entry is a paragraph shown on the About page.">
            <StringListEditor
              items={content.about.biography}
              onChange={(v) => patch((d) => (d.about.biography = v))}
              multiline
              placeholder="Biography paragraph…"
              addLabel="Add paragraph"
            />
          </Section>

          {/* Life journey / milestone timeline editor intentionally hidden. */}

          <Section title="Values">
            <ItemListEditor
              items={content.about.values}
              onChange={(v) => patch((d) => (d.about.values = v))}
              template={() => ({
                title: "",
                description: "",
                icon: "sparkles" as IconName,
              })}
              itemLabel="Value"
              addLabel="Add value"
              renderItem={(item, update) => (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Title">
                      <Input
                        value={item.title}
                        onChange={(e) => update({ title: e.target.value })}
                      />
                    </Field>
                    <Field label="Icon">
                        <IconSelect
                          value={item.icon}
                          onChange={(icon) => update({ icon })}
                        />
                      </Field>
                  </div>
                  <Field label="Description">
                    <Textarea
                      value={item.description}
                      onChange={(e) => update({ description: e.target.value })}
                    />
                  </Field>
                </>
              )}
            />
          </Section>

          <Section title="Education and awards">
            <StringListEditor
              items={content.about.awards}
              onChange={(v) => patch((d) => (d.about.awards = v))}
              placeholder="Degree or award…"
              addLabel="Add entry"
            />
          </Section>
        </div>
      )}

      {tab === "leadership" && (
        <div className="space-y-12">
          <Section title="Philosophy">
            <Field label="Leadership philosophy">
              <Textarea
                value={content.leadership.philosophy}
                onChange={(e) =>
                  patch((d) => (d.leadership.philosophy = e.target.value))
                }
                className="min-h-32"
              />
            </Field>
          </Section>

          <Section title="Principles">
            <ItemListEditor
              items={content.leadership.principles}
              onChange={(v) => patch((d) => (d.leadership.principles = v))}
              template={() => ({ title: "", description: "" })}
              itemLabel="Principle"
              addLabel="Add principle"
              renderItem={(item, update) => (
                <>
                  <Field label="Title">
                    <Input
                      value={item.title}
                      onChange={(e) => update({ title: e.target.value })}
                    />
                  </Field>
                  <Field label="Description">
                    <Textarea
                      value={item.description}
                      onChange={(e) => update({ description: e.target.value })}
                    />
                  </Field>
                </>
              )}
            />
          </Section>

          <Section title="Programs">
            <ItemListEditor
              items={content.leadership.programs}
              onChange={(v) => patch((d) => (d.leadership.programs = v))}
              template={() => ({
                title: "",
                description: "",
                icon: "briefcase" as IconName,
              })}
              itemLabel="Program"
              addLabel="Add program"
              renderItem={(item, update) => (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Title">
                      <Input
                        value={item.title}
                        onChange={(e) => update({ title: e.target.value })}
                      />
                    </Field>
                    <Field label="Icon">
                        <IconSelect
                          value={item.icon}
                          onChange={(icon) => update({ icon })}
                        />
                      </Field>
                  </div>
                  <Field label="Description">
                    <Textarea
                      value={item.description}
                      onChange={(e) => update({ description: e.target.value })}
                    />
                  </Field>
                </>
              )}
            />
          </Section>

          <Section title="Books">
            <ItemListEditor
              items={content.leadership.books}
              onChange={(v) => patch((d) => (d.leadership.books = v))}
              template={() => ({
                title: "",
                description: "",
                coverUrl: "",
                purchaseUrl: "",
              })}
              itemLabel="Book"
              addLabel="Add book"
              renderItem={(item, update) => (
                <>
                  <Field label="Title">
                    <Input
                      value={item.title}
                      onChange={(e) => update({ title: e.target.value })}
                    />
                  </Field>
                  <Field label="Description">
                    <Textarea
                      value={item.description}
                      onChange={(e) => update({ description: e.target.value })}
                    />
                  </Field>
                  <Field label="Cover image">
                    <MediaInput
                      value={item.coverUrl}
                      onChange={(url) => update({ coverUrl: url })}
                    />
                  </Field>
                  <Field label="Purchase link">
                    <Input
                      value={item.purchaseUrl ?? ""}
                      onChange={(e) => update({ purchaseUrl: e.target.value })}
                      placeholder="https://…"
                    />
                  </Field>
                </>
              )}
            />
          </Section>

          <Section title="Speaking topics">
            <StringListEditor
              items={content.leadership.speakingTopics}
              onChange={(v) => patch((d) => (d.leadership.speakingTopics = v))}
              placeholder="Speaking topic…"
              addLabel="Add topic"
            />
          </Section>
        </div>
      )}

      {tab === "corporate" && (
        <div className="space-y-12">
          <Section title="Corporate bio">
            <Field label="Introduction">
              <Textarea
                value={content.corporate.bio}
                onChange={(e) =>
                  patch((d) => (d.corporate.bio = e.target.value))
                }
                className="min-h-32"
              />
            </Field>
          </Section>

          <Section title="Services">
            <ItemListEditor
              items={content.corporate.services}
              onChange={(v) => patch((d) => (d.corporate.services = v))}
              template={() => ({
                title: "",
                description: "",
                icon: "briefcase" as IconName,
              })}
              itemLabel="Service"
              addLabel="Add service"
              renderItem={(item, update) => (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Title">
                      <Input
                        value={item.title}
                        onChange={(e) => update({ title: e.target.value })}
                      />
                    </Field>
                    <Field label="Icon">
                        <IconSelect
                          value={item.icon}
                          onChange={(icon) => update({ icon })}
                        />
                      </Field>
                  </div>
                  <Field label="Description">
                    <Textarea
                      value={item.description}
                      onChange={(e) => update({ description: e.target.value })}
                    />
                  </Field>
                </>
              )}
            />
          </Section>

          <Section title="Industries" description="Listed on the Corporate page.">
            <StringListEditor
              items={content.corporate.industries}
              onChange={(v) => patch((d) => (d.corporate.industries = v))}
              placeholder="Industry…"
              addLabel="Add industry"
            />
          </Section>

          {/* Corporate case studies editor intentionally hidden. */}
        </div>
      )}

      {tab === "contact" && (
        <div className="grid gap-12 xl:grid-cols-2">
          <Section title="Contact details">
            <div className="space-y-5">
              <Field label="Email">
                <Input
                  value={content.contact.email}
                  onChange={(e) =>
                    patch((d) => (d.contact.email = e.target.value))
                  }
                />
              </Field>
              <Field label="Phone">
                <Input
                  value={content.contact.phone}
                  onChange={(e) =>
                    patch((d) => (d.contact.phone = e.target.value))
                  }
                />
              </Field>
              <Field label="Address">
                <Input
                  value={content.contact.address}
                  onChange={(e) =>
                    patch((d) => (d.contact.address = e.target.value))
                  }
                />
              </Field>
            </div>
          </Section>

          <Section title="Footer">
            <div className="space-y-5">
              <Field label="Brand">
                <Input
                  value={content.footer.brand}
                  onChange={(e) =>
                    patch((d) => (d.footer.brand = e.target.value))
                  }
                />
              </Field>
              <Field label="Tagline">
                <Textarea
                  value={content.footer.tagline}
                  onChange={(e) =>
                    patch((d) => (d.footer.tagline = e.target.value))
                  }
                />
              </Field>
              <Field label="Copyright">
                <Input
                  value={content.footer.copyright}
                  onChange={(e) =>
                    patch((d) => (d.footer.copyright = e.target.value))
                  }
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
                <Field label="Footer email">
                  <Input
                    value={content.footer.contact.email}
                    onChange={(e) =>
                      patch((d) => (d.footer.contact.email = e.target.value))
                    }
                  />
                </Field>
                <Field label="Footer phone">
                  <Input
                    value={content.footer.contact.phone}
                    onChange={(e) =>
                      patch((d) => (d.footer.contact.phone = e.target.value))
                    }
                  />
                </Field>
                <Field label="Footer address">
                  <Input
                    value={content.footer.contact.address}
                    onChange={(e) =>
                      patch((d) => (d.footer.contact.address = e.target.value))
                    }
                  />
                </Field>
              </div>
            </div>
          </Section>

          <FaqPanel content={content} patch={patch} />

          <Section title="Footer link columns" className="xl:col-span-2">
            <ItemListEditor
              items={content.footer.columns}
              onChange={(v) => patch((d) => (d.footer.columns = v))}
              template={() => ({ title: "", links: [] })}
              itemLabel="Column"
              addLabel="Add column"
              renderItem={(column, update) => (
                <>
                  <Field label="Column title">
                    <Input
                      value={column.title}
                      onChange={(e) => update({ title: e.target.value })}
                    />
                  </Field>
                  <ItemListEditor
                    items={column.links}
                    onChange={(links) => update({ links })}
                    template={() => ({ label: "", to: "" })}
                    itemLabel="Link"
                    addLabel="Add link"
                    renderItem={(link, updateLink) => (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="Label">
                          <Input
                            value={link.label}
                            onChange={(e) =>
                              updateLink({ label: e.target.value })
                            }
                          />
                        </Field>
                        <Field
                          label="URL"
                          hint="/about, #section, or https://..."
                        >
                          <Input
                            value={link.to}
                            onChange={(e) => updateLink({ to: e.target.value })}
                          />
                        </Field>
                      </div>
                    )}
                  />
                </>
              )}
            />
          </Section>

          <Section title="Social media links" className="xl:col-span-2">
            <ItemListEditor
              items={content.footer.socialLinks}
              onChange={(v) => patch((d) => (d.footer.socialLinks = v))}
              template={() => ({ label: "LinkedIn", to: "#" })}
              itemLabel="Social link"
              addLabel="Add social link"
              renderItem={(item, update) => (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label="Platform"
                    hint="LinkedIn, X, Instagram, Facebook, TikTok, or YouTube"
                  >
                    <Input
                      value={item.label}
                      onChange={(e) => update({ label: e.target.value })}
                    />
                  </Field>
                  <Field label="URL" hint="Opens in a new browser tab">
                    <Input
                      value={item.to}
                      onChange={(e) => update({ to: e.target.value })}
                    />
                  </Field>
                </div>
              )}
            />
          </Section>
        </div>
      )}

      {tab === "advanced" && (
        <Section title="Full content (JSON)" description="The same content as the other sections, as one JSON document. Useful for backups. Edit it, click Apply, then Save changes.">
          <Textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="min-h-[480px] font-mono text-xs"
            spellCheck={false}
          />
          <div className="mt-4">
            <AdminButton variant="ghost" onClick={applyJson}>
              Apply JSON
            </AdminButton>
          </div>
        </Section>
      )}
        </div>
      </div>
    </>
  );
}

/* Local deep-merge (defaults + stored overrides) so the editor always has a
 * complete object to bind form fields to. */
function deepMerge<T>(base: T, override: Partial<T> | undefined | null): T {
  if (override === undefined || override === null) return base;
  if (Array.isArray(base) || typeof base !== "object") {
    return (override as T) ?? base;
  }
  const result: Record<string, unknown> = {
    ...(base as Record<string, unknown>),
  };
  for (const key of Object.keys(override)) {
    const baseValue = (base as Record<string, unknown>)[key];
    const overrideValue = (override as Record<string, unknown>)[key];
    if (
      baseValue &&
      typeof baseValue === "object" &&
      !Array.isArray(baseValue) &&
      overrideValue &&
      typeof overrideValue === "object" &&
      !Array.isArray(overrideValue)
    ) {
      result[key] = deepMerge(baseValue, overrideValue as Partial<unknown>);
    } else if (overrideValue !== undefined) {
      result[key] = overrideValue;
    }
  }
  return result as T;
}
