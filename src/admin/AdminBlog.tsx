import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import type { BlogPost } from "../types/content";
import { deletePost, listPosts } from "../lib/api";
import { PageLoader } from "../components/ui/PageLoader";
import {
  AdminButtonLink,
  EmptyState,
  IconButton,
  PageHeader,
  StatusTag,
  Thumb,
} from "./components/ui";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(undefined, { dateStyle: "medium" });
}

export function AdminBlog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    listPosts()
      .then(setPosts)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Failed to load."),
      )
      .finally(() => setLoading(false));
  };

  // The initial request owns this screen's loading state.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(load, []);

  const handleDelete = async (post: BlogPost) => {
    if (!post.id) return;
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`))
      return;
    try {
      await deletePost(post.id);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete.");
    }
  };

  return (
    <>
      <PageHeader
        title="Blog"
        description="Articles, newest first."
        error={error}
        actions={
          <AdminButtonLink to="/admin/blog/new">
            <Plus size={16} /> New article
          </AdminButtonLink>
        }
      />

      <div className="mt-6">
        {loading ? (
          <PageLoader variant="inline" />
        ) : posts.length === 0 ? (
          !error && <EmptyState title="No articles yet">Write the first one. You can save it as a draft until it is ready.</EmptyState>
        ) : (
          <ul className="divide-y divide-navy/10 border-y border-navy/15">
            {posts.map((post) => (
              <li key={post.id} className="flex items-center gap-4 py-4 sm:gap-6">
                <Thumb url={post.coverImageUrl} />
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/admin/blog/${post.id}`}
                    className="font-heading text-lg font-semibold leading-snug text-navy transition-colors hover:text-royal"
                  >
                    {post.title}
                  </Link>
                  <p className="mt-0.5 text-sm text-slate-600">{[formatDate(post.publishedAt), post.author].filter(Boolean).join(", ")}</p>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 sm:hidden">
                    <StatusTag published={post.published} />
                  </div>
                </div>
                <div className="hidden w-28 shrink-0 space-y-1 sm:block">
                  <StatusTag published={post.published} />
                </div>
                <IconButton
                  icon={Trash2}
                  label={`Delete ${post.title}`}
                  danger
                  onClick={() => handleDelete(post)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
