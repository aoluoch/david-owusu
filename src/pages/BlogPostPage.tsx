import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { BlogPost } from "../types/content";
import { getPostBySlug } from "../lib/api";
import { PageHero } from "../components/sections/shared";
import { ButtonLink } from "../components/ui/Button";
import { Container } from "../components/ui/Container";
import { RichText } from "../components/ui/RichText";
import { PageLoader } from "../components/ui/PageLoader";
import { hasMediaUrl } from "../lib/utils";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  stripHtml,
  useSeo,
} from "../lib/seo";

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

export function BlogPostPage() {
  const { slug = "" } = useParams();
  const [loaded, setLoaded] = useState<{
    slug: string;
    post: BlogPost | null;
  } | null>(null);
  const loading = loaded?.slug !== slug;
  const post = loaded?.post ?? null;

  useSeo({
    title: loading ? "Article" : post?.title || "Article Not Found",
    description:
      post?.excerpt || stripHtml(post?.body || "") || "Article from Dr. David Owusu.",
    path: `/blog/${slug}`,
    image: post?.coverImageUrl || undefined,
    type: "article",
    publishedTime: post?.publishedAt,
    noindex: !loading && !post,
    jsonLd: post
      ? [
          articleJsonLd(post),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${slug}` },
          ]),
        ]
      : [],
  });

  useEffect(() => {
    let mounted = true;
    getPostBySlug(slug).then((p) => mounted && setLoaded({ slug, post: p }));
    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <PageLoader
        variant="page"
        label="Loading article"
      />
    );
  }

  if (!post) {
    return (
      <PageHero
        title="Article not found"
        description="This article may have been removed or renamed."
      >
        <ButtonLink to="/blog">See all articles</ButtonLink>
      </PageHero>
    );
  }

  return (
    <>
      <PageHero
        title={post.title}
        description={[post.author, formatDate(post.publishedAt)]
          .filter(Boolean)
          .join(", ")}
      />

      <article className="bg-white py-16 lg:py-24">
        <Container>
          {hasMediaUrl(post.coverImageUrl) && (
            <img
              src={post.coverImageUrl}
              alt={post.coverImageAlt}
              decoding="async"
              fetchPriority="high"
              width={1200}
              height={675}
              className="mb-14 max-h-[40rem] w-full bg-light object-contain"
            />
          )}
          <div className="mx-auto max-w-[44rem]">
            <RichText html={post.body} className="text-lg" />
            {post.tags.length > 0 && (
              <p className="mt-12 text-slate-500">
                Filed under {post.tags.join(", ")}
              </p>
            )}
            <nav
              aria-label="Related pages"
              className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-navy/20 pt-8"
            >
              <Link to="/blog" className="link-line font-medium text-royal">
                Read more articles
              </Link>
              <Link to="/leadership" className="link-line font-medium text-royal">
                Explore leadership resources
              </Link>
            </nav>
          </div>
        </Container>
      </article>
    </>
  );
}
