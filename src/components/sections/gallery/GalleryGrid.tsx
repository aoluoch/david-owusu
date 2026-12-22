import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { useContent } from "../../../lib/ContentContext";
import { imageSrcSet, imageUrl } from "../../../lib/images";
import { cn, hasMediaUrl } from "../../../lib/utils";
import { Container } from "../../ui/Container";

const THUMB_SIZES = "(min-width: 1024px) 33vw, 50vw";
const LIGHTBOX_WIDTH = 1600;

export function GalleryGrid() {
  const { galleryPreview } = useContent();
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [lightbox, setLightbox] = useState<{ url: string; alt: string } | null>(
    null,
  );
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (lightbox) dialogRef.current?.showModal();
  }, [lightbox]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    galleryPreview.forEach((img) => {
      if (img.category) set.add(img.category);
    });
    return ["All", ...Array.from(set)];
  }, [galleryPreview]);

  const filtered = useMemo(
    () =>
      (activeCategory === "All"
        ? galleryPreview
        : galleryPreview.filter((img) => img.category === activeCategory)
      ).filter((img) => hasMediaUrl(img.url)),
    [activeCategory, galleryPreview],
  );

  if (!galleryPreview.some((img) => hasMediaUrl(img.url))) {
    return (
      <section className="bg-white py-16 sm:py-20 lg:py-28">
        <Container>
          <p className="text-lead text-navy">
            Photos are on their way. Please check back soon.
          </p>
        </Container>
      </section>
    );
  }

  return (
    <section className="bg-white py-12 lg:py-20">
      <Container>
        {categories.length > 2 && (
          <div className="mb-10 flex flex-wrap gap-x-7 gap-y-3 border-b border-navy/20">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={activeCategory === cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "-mb-px border-b-2 pb-3 transition-colors",
                  activeCategory === cat
                    ? "border-gold font-medium text-navy"
                    : "border-transparent text-slate-600 hover:text-royal",
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {filtered.map((img, i) => (
            <button
              key={img.url + i}
              type="button"
              onClick={() => setLightbox(img)}
              aria-label={`Enlarge photo${img.alt ? `: ${img.alt}` : ""}`}
              className={cn(
                "group block overflow-hidden bg-light",
                i === 0 && "col-span-2 lg:row-span-2",
              )}
            >
              <img
                src={imageUrl(img.url, 640)}
                srcSet={imageSrcSet(img.url)}
                sizes={i === 0 ? "(min-width: 1024px) 66vw, 100vw" : THUMB_SIZES}
                alt={img.alt}
                loading={i < 6 ? "eager" : "lazy"}
                decoding="async"
                width={960}
                height={720}
                className="aspect-[4/3] h-full w-full object-cover transition-opacity group-hover:opacity-85"
              />
            </button>
          ))}
        </div>
      </Container>

      <dialog
        ref={dialogRef}
        aria-label="Enlarged photo"
        onClose={() => setLightbox(null)}
        onClick={() => dialogRef.current?.close()}
        className="m-auto max-h-none max-w-none bg-transparent p-4 backdrop:bg-navy/95"
      >
        {lightbox && (
          <figure>
            <img
              src={imageUrl(lightbox.url, LIGHTBOX_WIDTH)}
              alt={lightbox.alt}
              decoding="async"
              className="max-h-[82vh] max-w-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <figcaption className="mt-3 flex items-start justify-between gap-6 text-blue-100">
              <span>{lightbox.alt}</span>
              <button
                type="button"
                aria-label="Close photo"
                className="shrink-0 rounded-md p-1 text-white hover:text-gold"
              >
                <X size={26} />
              </button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </section>
  );
}
