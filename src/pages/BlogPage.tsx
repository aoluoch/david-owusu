import { useContent } from "../lib/ContentContext";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { BlogPost } from "../types/content";
import { listPosts } from "../lib/api";
import { subscribe } from "../lib/supabase";
import { Container } from "../components/ui/Container";
import { Globe } from "../components/ui/Globe";
import { PageHero } from "../components/sections/shared";
import { PageLoader } from "../components/ui/PageLoader";
import { imageUrl } from "../lib/images";
import { cn, hasMediaUrl } from "../lib/utils";
import { breadcrumbJsonLd, useSeo } from "../lib/seo";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
}

export function BlogPage() {
  const { pageHeaders } = useContent();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useSeo({
    title: "Blog",
    description:
      "Articles, reflections, and teaching from Dr. David Owusu on leadership, faith, business, and enduring impact.",
    path: "/blog",
    jsonLd: [
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blog" },
      ]),
    ],
  });

  useEffect(() => {
    let mounted = true;
    const load = () =>
      listPosts({ publishedOnly: true })
        .then((p) => mounted && setPosts(p))
        .catch(() => {})
        .finally(() => mounted && setLoading(false));
    load();
    // Live updates when posts are created/edited/deleted in the admin.
    const unsubscribe = subscribe(["blog_posts"], () => {
      load();
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return (
    <>
      <PageHero
        title={pageHeaders.blog.title}
        description={pageHeaders.blog.description}
      />

      <section className="bg-white py-16 sm:py-20 lg:py-28">
        <Container>
          {loading ? (
            <PageLoader variant="page" label="Loading articles" />
          ) : posts.length === 0 ? (
            <p className="text-lead text-navy">
              No articles published yet. Please check back soon.
            </p>
          ) : (
            <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, i) => (
                <li
                  key={post.id ?? post.slug}
                  className={cn(i === 0 && "sm:col-span-2 lg:col-span-3")}
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className={cn(
                      "group block",
                      i === 0 && "grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8",
                    )}
                  >
                    <div
                      className={cn(
                        "aspect-[3/2] overflow-hidden bg-navy",
                        i === 0 && "lg:col-span-7",
                      )}
                    >
                      {hasMediaUrl(post.coverImageUrl) ? (
                        <img
                          src={imageUrl(post.coverImageUrl, i === 0 ? 1200 : 640)}
                          alt=""
                          loading={i === 0 ? "eager" : "lazy"}
                          decoding="async"
                          width={960}
                          height={640}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Globe className="-mr-10 ml-auto h-[140%] text-blue-200/40" />
                      )}
                    </div>
                    <div className={cn(i === 0 ? "lg:col-span-5" : "mt-5")}>
                      <p className="text-sm text-slate-500">
                        {[formatDate(post.publishedAt), post.tags[0]]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      <h2
                        className={cn(
                          "mt-2 text-navy transition-colors group-hover:text-royal",
                          i === 0
                            ? "text-title"
                            : "text-2xl font-semibold tracking-tight",
                        )}
                      >
                        {post.title}
                      </h2>
                      <p className="mt-3 leading-relaxed text-slate-600">
                        {post.excerpt}
                      </p>
                      {post.author && (
                        <p className="mt-4 text-sm text-navy">{post.author}</p>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Container>
      </section>
    </>
  );
}
