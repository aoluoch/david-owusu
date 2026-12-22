import { useEffect, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import type { GalleryImage } from "../types/content";
import { fetchGallery, saveGallery } from "../lib/api";
import { useContentMeta } from "../lib/ContentContext";
import { PageLoader } from "../components/ui/PageLoader";
import { Globe } from "../components/ui/Globe";
import { imageUrl } from "../lib/images";
import { hasMediaUrl } from "../lib/utils";
import {
  AdminButton,
  EmptyState,
  Field,
  Input,
  PageHeader,
} from "./components/ui";
import { RowControls } from "./components/ListEditor";
import { MediaInput } from "./components/MediaInput";

const emptyImage: GalleryImage = { url: "", alt: "", category: "" };

export function AdminGallery() {
  const { refresh } = useContentMeta();
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchGallery()
      .then((gallery) => setImages(gallery))
      .catch((e) => {
        // Saving now would replace the stored gallery with an empty one.
        setLoadFailed(true);
        setError(e instanceof Error ? e.message : "Failed to load gallery.");
      })
      .finally(() => setLoading(false));
  }, []);

  const update = (index: number, patch: Partial<GalleryImage>) =>
    setImages((prev) =>
      prev.map((img, i) => (i === index ? { ...img, ...patch } : img)),
    );

  const addImage = () => setImages((prev) => [...prev, { ...emptyImage }]);

  const handleSave = async () => {
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      // Drop entries with no image so we never persist empty tiles.
      const cleaned = images
        .filter((img) => img.url.trim())
        .map((img) => ({
          url: img.url.trim(),
          alt: img.alt.trim(),
          category: img.category?.trim() || undefined,
        }));
      await saveGallery(cleaned);
      setImages(cleaned);
      await refresh();
      setMessage("Gallery saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save gallery.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageLoader variant="inline" label="Loading gallery" />;
  }

  return (
    <>
      <PageHeader
        sticky
        title="Gallery"
        description="Photos on the Gallery page. Uploads are resized automatically."
        message={message}
        error={error}
        actions={
          <>
            <AdminButton
              variant="ghost"
              onClick={addImage}
              disabled={loadFailed}
            >
              <Plus size={16} /> Add image
            </AdminButton>
            <AdminButton onClick={handleSave} disabled={saving || loadFailed}>
              {saving && <Loader2 size={16} className="animate-spin" />}
              Save
            </AdminButton>
          </>
        }
      />

      <div className="mt-8">
        {images.length === 0 ? (
          !loadFailed && (
            <EmptyState title="No photos yet">
              Add an image, upload a photo, then save.
            </EmptyState>
          )
        ) : (
          <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
            {images.map((img, index) => (
              <li key={index} className="space-y-4">
                <div className="relative aspect-[4/3] overflow-hidden bg-navy">
                  {hasMediaUrl(img.url) ? (
                    <img
                      src={imageUrl(img.url, 960)}
                      alt={img.alt}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Globe className="absolute -bottom-16 -right-16 h-80 w-80 text-white/40" />
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-base font-semibold text-navy">
                    Image {index + 1}
                  </h2>
                  <RowControls
                    items={images}
                    index={index}
                    onChange={setImages}
                  />
                </div>
                <Field label="Image">
                  <MediaInput
                    value={img.url}
                    onChange={(url) => update(index, { url })}
                    preview={false}
                  />
                </Field>
                <Field
                  label="Description"
                  hint="Read aloud to visitors who cannot see the photo"
                >
                  <Input
                    value={img.alt}
                    onChange={(e) => update(index, { alt: e.target.value })}
                    placeholder="e.g. David speaking at a conference"
                  />
                </Field>
                <Field label="Category" hint="Groups photos into filter tabs">
                  <Input
                    value={img.category ?? ""}
                    onChange={(e) =>
                      update(index, { category: e.target.value })
                    }
                    placeholder="e.g. Conferences"
                  />
                </Field>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
