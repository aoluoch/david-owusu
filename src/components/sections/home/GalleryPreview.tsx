import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useContent } from "../../../lib/ContentContext";
import { imageSrcSet, imageUrl } from "../../../lib/images";
import { cn, hasMediaUrl } from "../../../lib/utils";
import { Container } from "../../ui/Container";
import { Reveal } from "../../ui/Reveal";
import { SectionHeading } from "../../ui/SectionHeading";

/** One large picture with up to four smaller ones beside it. */
export function GalleryPreview() {
  const { galleryPreview, headings } = useContent();
  const images = galleryPreview.filter((img) => hasMediaUrl(img.url));
  if (images.length === 0) return null;
  const shown = images.slice(0, images.length >= 5 ? 5 : images.length >= 3 ? 3 : 1);

  return (
    <section id="gallery" className="bg-light py-16 sm:py-20 lg:py-28">
      <Container>
        <SectionHeading
          {...headings.gallery}
        />
        <Reveal>
          <div
            className={cn(
              "grid grid-cols-2 gap-3 sm:gap-4",
              shown.length === 5 && "lg:grid-cols-4",
              shown.length === 3 && "lg:grid-cols-3",
            )}
          >
            {shown.map((img, i) => (
              <img
                key={img.url + i}
                className={cn(
                  "h-full w-full bg-navy/10 object-cover",
                  i === 0 ? "col-span-2 row-span-2 aspect-[4/3]" : "aspect-[4/3]",
                )}
                loading="lazy"
                decoding="async"
                width={960}
                height={720}
                src={imageUrl(img.url, i === 0 ? 960 : 480)}
                srcSet={imageSrcSet(img.url)}
                sizes={
                  i === 0
                    ? "(min-width: 1024px) 50vw, 100vw"
                    : "(min-width: 1024px) 25vw, 50vw"
                }
                alt={img.alt}
              />
            ))}
          </div>
        </Reveal>
        <Link
          to="/gallery"
          className="group mt-8 inline-flex items-center gap-2 font-medium text-royal"
        >
          <span className="link-line">View the full gallery</span>
          <ArrowRight
            size={18}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      </Container>
    </section>
  );
}
