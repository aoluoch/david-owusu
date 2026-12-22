/** Every picture the site can use: uploads in storage, plus the starting photos. */

import { fetchSiteContentBlob, listEvents, listPosts } from "./api";
import { variantFolder } from "./images";
import { MEDIA_BUCKET, supabase } from "./supabase";

export interface LibraryImage {
  /** The largest file, as stored in content. */
  url: string;
  /** Paths in the bucket; empty for photos that ship with the site. */
  files: string[];
  /** Storage used by all sizes together. */
  bytes: number;
  /** ISO date, or "" for photos that ship with the site. */
  uploadedAt: string;
  /** Where the published or draft content uses it. */
  usedIn: string[];
}

const PAGE_SIZE = 1000;

const contentLabels: Record<string, string> = {
  hero: "Home opening",
  aboutPreview: "Home page",
  galleryPreview: "Gallery",
  organizations: "Institutions",
  testimonials: "Testimonials",
  about: "About page",
  leadership: "Leadership page",
  corporate: "Corporate page",
};

async function listFiles() {
  const files: { path: string; bytes: number; createdAt: string }[] = [];
  let cursor: string | undefined;
  do {
    const { data, error } = await supabase.storage
      .from(MEDIA_BUCKET)
      .listV2({ limit: PAGE_SIZE, with_delimiter: false, cursor });
    if (error) throw new Error("Could not load the images. Please try again.");
    for (const object of data.objects) {
      files.push({
        path: object.key ?? object.name,
        bytes: Number(object.metadata?.size ?? 0),
        createdAt: object.created_at,
      });
    }
    cursor = data.hasNext ? data.nextCursor : undefined;
  } while (cursor);
  return files;
}

const widthOf = (path: string) => Number(path.match(/\/w(\d+)\./)?.[1] ?? 0);

export async function loadLibrary(): Promise<LibraryImage[]> {
  const [files, blob, events, posts] = await Promise.all([
    listFiles(),
    fetchSiteContentBlob(),
    listEvents(),
    listPosts(),
  ]);

  const places = [
    ...Object.entries(blob ?? {}).map(([key, value]) => ({
      label: contentLabels[key] ?? "Site content",
      text: JSON.stringify(value),
    })),
    ...events.map((event) => ({
      label: `Event: ${event.title}`,
      text: JSON.stringify(event),
    })),
    ...posts.map((post) => ({
      label: `Article: ${post.title}`,
      text: JSON.stringify(post),
    })),
  ];
  const usedIn = (folder: string) => [
    ...new Set(
      places.filter(({ text }) => text.includes(folder)).map((p) => p.label),
    ),
  ];

  const uploads = new Map<string, typeof files>();
  for (const file of files) {
    const folder = file.path.split("/")[0];
    uploads.set(folder, [...(uploads.get(folder) ?? []), file]);
  }
  const bucket = supabase.storage.from(MEDIA_BUCKET);
  const images: LibraryImage[] = [...uploads].map(([folder, sizes]) => {
    const largest = sizes.reduce((a, b) =>
      widthOf(b.path) > widthOf(a.path) ? b : a,
    );
    return {
      url: bucket.getPublicUrl(largest.path).data.publicUrl,
      files: sizes.map(({ path }) => path),
      bytes: sizes.reduce((total, { bytes }) => total + bytes, 0),
      uploadedAt: largest.createdAt,
      usedIn: usedIn(`/${folder}/`),
    };
  });
  images.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));

  // Photos that ship with the site are not in the bucket; find them by use.
  const shipped = new Set(
    places.flatMap(({ text }) => text.match(/"\/media\/[^"]+\.webp"/g) ?? []),
  );
  for (const quoted of shipped) {
    const url = quoted.slice(1, -1);
    images.push({
      url,
      files: [],
      bytes: 0,
      uploadedAt: "",
      usedIn: usedIn(variantFolder(url)),
    });
  }
  return images;
}

export async function deleteLibraryImage(image: LibraryImage): Promise<void> {
  const { data, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .remove(image.files);
  // Without permission, storage removes nothing and reports no error.
  if (error || data.length === 0) {
    throw new Error("Could not delete the image. Please try again.");
  }
}

export function formatBytes(bytes: number): string {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
