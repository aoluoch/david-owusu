import { useContent } from "../../../lib/ContentContext";
import { hasMediaUrl } from "../../../lib/utils";
import { Container } from "../../ui/Container";
import { Reveal } from "../../ui/Reveal";
import { SectionHeading } from "../../ui/SectionHeading";

export function LeadershipBooks() {
  const { leadership, headings } = useContent();
  if (leadership.books.length === 0) return null;

  return (
    <section id="books" className="bg-royal py-16 text-white sm:py-20 lg:py-28">
      <Container>
        <SectionHeading
          {...headings.books}
          invert
        />
        <Reveal className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {leadership.books.map((book) => (
            <article key={book.title}>
              {hasMediaUrl(book.coverUrl) ? (
                <img
                  src={book.coverUrl}
                  alt={`Cover of ${book.title}`}
                  className="aspect-[3/4] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                  width={480}
                  height={640}
                />
              ) : (
                <div
                  aria-hidden
                  className="flex aspect-[3/4] items-end bg-navy p-8 font-heading text-3xl font-semibold leading-tight text-gold"
                >
                  {book.title}
                </div>
              )}
              <h3 className="mt-6 text-2xl font-semibold tracking-tight">
                {book.title}
              </h3>
              <p className="mt-2 leading-relaxed text-blue-100">
                {book.description}
              </p>
              {book.purchaseUrl && book.purchaseUrl !== "#" && (
                <a
                  href={book.purchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-line mt-4 inline-block font-medium text-gold"
                >
                  Get the book
                </a>
              )}
            </article>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
