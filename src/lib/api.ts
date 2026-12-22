/**
 * Data-access layer built on top of Supabase.
 *
 * - Site content is a single `site_content` row holding JSON that matches (a
 *   subset of) the `SiteContent` shape.
 * - Events and blog posts have their own tables with slugs and rich-text bodies.
 *
 * Functions throw on failure so the admin area never mistakes a failed load
 * for empty content and saves over it.
 */

import { emptySiteContent } from "../data/siteContent";
import type {
  BlogPost,
  EventItem,
  GalleryImage,
  SiteContent,
  Submission,
} from "../types/content";
import { createImageVariants } from "./images";
import { sanitizeHtml } from "./sanitize";
import { MEDIA_BUCKET, isSupabaseConfigured, supabase } from "./supabase";
import { slugify } from "./utils";

export { slugify };

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */
/* -------------------------------------------------------------------------- */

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

/** Turn a database error into something a person can act on. */
function toError(error: { code?: string; message: string }, fallback: string) {
  switch (error.code) {
    case "PT429":
      return new Error("Too many messages. Please try again later.");
    case "23505":
      return new Error("That slug is already in use. Please choose another.");
    case "23514":
      return new Error("Some details are missing, too long, or not valid.");
    case "42501":
      return new Error("You do not have permission to do that. If you signed in a while ago, sign in again.");
    default:
      return new Error(fallback);
  }
}

/* -------------------------------------------------------------------------- */
/* Mapping between database rows and domain types                              */
/* -------------------------------------------------------------------------- */

interface EventRow {
  id: string;
  slug: string;
  title: string;
  event_date: string;
  location: string;
  image_url: string;
  image_alt: string;
  cta_label: string;
  cta_to: string;
  registration_enabled: boolean;
  featured: boolean;
  description: string;
  body: string;
  published: boolean;
  sort_order: number;
}

interface PostRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_image_url: string;
  cover_image_alt: string;
  author: string;
  tags: string[];
  published: boolean;
  published_at: string;
}

interface SubmissionRow {
  id: string;
  type: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  subject: string;
  message: string;
  read: boolean;
  created_at: string;
}

function mapEvent(row: EventRow): EventItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    date: row.event_date,
    location: row.location,
    imageUrl: row.image_url,
    imageAlt: row.image_alt || row.title,
    ctaLabel: row.cta_label || "Register Now",
    ctaTo: row.cta_to,
    registrationEnabled: row.registration_enabled,
    featured: row.featured,
    description: row.description || undefined,
    body: row.body || undefined,
    published: row.published,
    order: row.sort_order,
  };
}

function eventToRow(event: Partial<EventItem>): Omit<EventRow, "id"> {
  return {
    slug: event.slug ?? "",
    title: event.title ?? "",
    event_date: event.date ?? "",
    location: event.location ?? "",
    image_url: event.imageUrl?.trim() ?? "",
    image_alt: event.imageAlt ?? "",
    cta_label: event.ctaLabel ?? "",
    cta_to: event.ctaTo ?? "",
    registration_enabled: event.registrationEnabled ?? true,
    featured: event.featured ?? false,
    description: event.description ?? "",
    body: sanitizeHtml(event.body ?? ""),
    published: event.published ?? true,
    sort_order: Math.trunc(event.order ?? 0) || 0,
  };
}

function mapPost(row: PostRow): BlogPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    coverImageUrl: row.cover_image_url,
    coverImageAlt: row.cover_image_alt || row.title,
    author: row.author,
    tags: row.tags,
    published: row.published,
    publishedAt: row.published_at,
  };
}

function postToRow(post: Partial<BlogPost>): Omit<PostRow, "id"> {
  return {
    slug: post.slug ?? "",
    title: post.title ?? "",
    excerpt: post.excerpt ?? "",
    body: sanitizeHtml(post.body ?? ""),
    cover_image_url: post.coverImageUrl?.trim() ?? "",
    cover_image_alt: post.coverImageAlt ?? "",
    author: post.author ?? "",
    tags: post.tags ?? [],
    published: post.published ?? true,
    published_at: post.publishedAt || new Date().toISOString(),
  };
}

function mapSubmission(row: SubmissionRow): Submission {
  return {
    id: row.id,
    type: row.type,
    name: row.name,
    email: row.email,
    phone: row.phone || undefined,
    organization: row.organization || undefined,
    subject: row.subject || undefined,
    message: row.message,
    read: row.read,
    createdAt: row.created_at,
  };
}

/* -------------------------------------------------------------------------- */
/* Site content (single JSON row)                                              */
/* -------------------------------------------------------------------------- */

/** Everything except `events`, which live in their own table. */
export type SiteContentBlob = Omit<SiteContent, "events">;

const SITE_CONTENT_ID = "main";

export async function fetchSiteContentBlob(): Promise<Partial<SiteContentBlob> | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from("site_content")
    .select("data")
    .eq("id", SITE_CONTENT_ID)
    .maybeSingle();
  if (error) throw toError(error, "Could not load the site content.");
  return (data?.data as Partial<SiteContentBlob> | undefined) ?? null;
}

/** Full content for the public site: stored content plus published events. */
export async function fetchSiteContent(): Promise<SiteContent> {
  const [blob, events] = await Promise.all([
    fetchSiteContentBlob(),
    listEvents({ publishedOnly: true }),
  ]);
  const content = deepMerge(
    emptySiteContent,
    blob as Partial<SiteContent> | null,
  );
  return { ...content, events };
}

/** Persist the site content (everything except events). */
export async function saveSiteContentBlob(
  content: SiteContentBlob,
): Promise<void> {
  const { error } = await supabase
    .from("site_content")
    .upsert({ id: SITE_CONTENT_ID, data: content });
  if (error) throw toError(error, "Could not save the site content.");
}

/* -------------------------------------------------------------------------- */
/* Events                                                                      */
/* -------------------------------------------------------------------------- */

export async function listEvents(
  opts: { publishedOnly?: boolean } = {},
): Promise<EventItem[]> {
  if (!isSupabaseConfigured) return [];
  let query = supabase
    .from("events")
    .select("*")
    .order("sort_order")
    .order("created_at");
  if (opts.publishedOnly) query = query.eq("published", true);
  const { data, error } = await query;
  if (error) throw toError(error, "Could not load events.");
  return (data as EventRow[]).map(mapEvent);
}

export async function getEventBySlug(slug: string): Promise<EventItem | null> {
  if (!isSupabaseConfigured) return null;
  const { data } = await supabase
    .from("events")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return data ? mapEvent(data as EventRow) : null;
}

export async function getEvent(id: string): Promise<EventItem> {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw toError(error, "Could not load this event.");
  return mapEvent(data as EventRow);
}

export async function createEvent(event: Partial<EventItem>): Promise<void> {
  const { error } = await supabase.from("events").insert(eventToRow(event));
  if (error) throw toError(error, "Could not create the event.");
}

export async function updateEvent(
  id: string,
  event: Partial<EventItem>,
): Promise<void> {
  // `.select().single()` turns "no row was updated" into an error.
  const { error } = await supabase
    .from("events")
    .update(eventToRow(event))
    .eq("id", id)
    .select("id")
    .single();
  if (error) throw toError(error, "Could not save the event.");
}

export async function deleteEvent(id: string): Promise<void> {
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw toError(error, "Could not delete the event.");
}

/* -------------------------------------------------------------------------- */
/* Blog                                                                        */
/* -------------------------------------------------------------------------- */

export async function listPosts(
  opts: { publishedOnly?: boolean } = {},
): Promise<BlogPost[]> {
  if (!isSupabaseConfigured) return [];
  let query = supabase
    .from("blog_posts")
    .select("*")
    .order("published_at", { ascending: false });
  if (opts.publishedOnly) query = query.eq("published", true);
  const { data, error } = await query;
  if (error) throw toError(error, "Could not load articles.");
  return (data as PostRow[]).map(mapPost);
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  if (!isSupabaseConfigured) return null;
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return data ? mapPost(data as PostRow) : null;
}

export async function getPost(id: string): Promise<BlogPost> {
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw toError(error, "Could not load this article.");
  return mapPost(data as PostRow);
}

export async function createPost(post: Partial<BlogPost>): Promise<void> {
  const { error } = await supabase.from("blog_posts").insert(postToRow(post));
  if (error) throw toError(error, "Could not create the article.");
}

export async function updatePost(
  id: string,
  post: Partial<BlogPost>,
): Promise<void> {
  const { error } = await supabase
    .from("blog_posts")
    .update(postToRow(post))
    .eq("id", id)
    .select("id")
    .single();
  if (error) throw toError(error, "Could not save the article.");
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) throw toError(error, "Could not delete the article.");
}

/* -------------------------------------------------------------------------- */
/* Submissions (contact forms and event registrations)                         */
/* -------------------------------------------------------------------------- */

/**
 * Store a visitor message. Visitors can insert but never read submissions, so
 * the new row is deliberately not requested back.
 */
export async function createSubmission(
  submission: Omit<Submission, "id" | "read" | "createdAt">,
): Promise<void> {
  if (!isSupabaseConfigured) {
    throw new Error("Messaging is not configured yet. Please try again later.");
  }
  const { error } = await supabase.from("submissions").insert({
    type: submission.type,
    name: submission.name,
    email: submission.email,
    phone: submission.phone ?? "",
    organization: submission.organization ?? "",
    subject: submission.subject ?? "",
    message: submission.message,
  });
  if (error) {
    throw toError(error, "Your message could not be sent. Please try again.");
  }
}

export async function createEventRegistration(registration: {
  eventId: string;
  eventTitle: string;
  name: string;
  email: string;
  phone: string;
}): Promise<void> {
  if (!isSupabaseConfigured) {
    throw new Error("Registration is not configured yet. Please try again later.");
  }
  const { error } = await supabase.from("submissions").insert({
    type: "Event Registration",
    event_id: registration.eventId,
    name: registration.name,
    email: registration.email,
    phone: registration.phone,
    message: `Registration for ${registration.eventTitle}`,
  });
  if (error?.code === "42501") {
    throw new Error("Registration for this event is closed.");
  }
  if (error) throw toError(error, "Registration failed. Please try again.");
}

export async function listSubmissions(limit = 500): Promise<Submission[]> {
  const { data, error } = await supabase
    .from("submissions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw toError(error, "Could not load messages.");
  return (data as SubmissionRow[]).map(mapSubmission);
}

export async function countUnreadSubmissions(): Promise<number> {
  const { count, error } = await supabase
    .from("submissions")
    .select("id", { count: "exact", head: true })
    .eq("read", false);
  if (error) throw toError(error, "Could not load messages.");
  return count ?? 0;
}

export async function listEventRegistrations(
  eventId: string,
): Promise<Submission[]> {
  const { data, error } = await supabase
    .from("submissions")
    .select("*")
    .eq("event_id", eventId)
    .order("created_at", { ascending: false });
  if (error) throw toError(error, "Could not load registrations.");
  return (data as SubmissionRow[]).map(mapSubmission);
}

export async function setSubmissionRead(
  id: string,
  read: boolean,
): Promise<void> {
  const { error } = await supabase
    .from("submissions")
    .update({ read })
    .eq("id", id);
  if (error) throw toError(error, "Could not update the message.");
}

export async function deleteSubmission(id: string): Promise<void> {
  const { error } = await supabase.from("submissions").delete().eq("id", id);
  if (error) throw toError(error, "Could not delete the message.");
}

/* -------------------------------------------------------------------------- */
/* Gallery (stored inside the site content as `galleryPreview`)                */
/* -------------------------------------------------------------------------- */

export async function fetchGallery(): Promise<GalleryImage[]> {
  const blob = await fetchSiteContentBlob();
  return blob?.galleryPreview ?? [];
}

export async function saveGallery(gallery: GalleryImage[]): Promise<void> {
  // Re-read first so only this slice changes; a failed read aborts the save.
  const stored = (await fetchSiteContentBlob()) ?? {};
  await saveSiteContentBlob({
    ...stored,
    galleryPreview: gallery,
  } as SiteContentBlob);
}

/* -------------------------------------------------------------------------- */
/* Media                                                                       */
/* -------------------------------------------------------------------------- */

/** Store an image in every size, compressed, and return the largest one's URL. */
export async function uploadMedia(file: File): Promise<string> {
  const variants = await createImageVariants(file);
  const folder = crypto.randomUUID();
  const stored: string[] = [];

  try {
    // One at a time: each request then has the function's full CPU allowance.
    for (const png of variants) {
      const { data, error } = await supabase.functions.invoke<{ path: string }>(
        `compress-image?folder=${folder}`,
        { body: png },
      );
      if (error || !data) throw error ?? new Error("Empty response");
      stored.push(data.path);
    }
  } catch {
    if (stored.length > 0) {
      await supabase.storage.from(MEDIA_BUCKET).remove(stored);
    }
    throw new Error("Upload failed. Please try again.");
  }

  const full = stored[stored.length - 1];
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(full).data.publicUrl;
}
