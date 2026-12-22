import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, Copy, ImageUp, Loader2, Trash2, X } from "lucide-react";
import { PageLoader } from "../../components/ui/PageLoader";
import { uploadMedia } from "../../lib/api";
import { ACCEPTED_IMAGE_TYPES, imageUrl } from "../../lib/images";
import {
  deleteLibraryImage,
  formatBytes,
  loadLibrary,
  type LibraryImage,
} from "../../lib/mediaLibrary";
import { cn } from "../../lib/utils";
import { AdminButton, EmptyState, IconButton, Notice } from "./ui";

const filters = ["All", "In use", "Not used"] as const;
type Filter = (typeof filters)[number];

const describe = (image: LibraryImage) =>
  image.usedIn.length > 0 ? `Used in ${image.usedIn.join(", ")}` : "Not used";

/**
 * Modal window. Rendered outside the page's forms and labels, so clicks inside
 * it cannot submit or focus the field that opened it.
 */
export function Modal({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-[92dvh] w-[min(64rem,calc(100vw-1.5rem))] overflow-y-auto rounded-md bg-white backdrop:bg-navy/80"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-navy/10 bg-white px-5 py-3 sm:px-6">
        <h2 className="font-heading text-xl font-semibold text-navy">
          {label}
        </h2>
        <IconButton icon={X} label="Close" onClick={onClose} />
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </dialog>,
    document.body,
  );
}

function ImageDetails({
  image,
  onDeleted,
}: {
  image: LibraryImage;
  onDeleted: () => void;
}) {
  const [size, setSize] = useState("");
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uploaded = image.files.length > 0;
  const inUse = image.usedIn.length > 0;

  const copy = async () => {
    setError(null);
    try {
      await navigator.clipboard.writeText(
        new URL(image.url, window.location.origin).href,
      );
      setCopied(true);
    } catch {
      setError("Your browser did not allow copying.");
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete this image for good? This cannot be undone."))
      return;
    setError(null);
    setDeleting(true);
    try {
      await deleteLibraryImage(image);
      onDeleted();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete the image.");
      setDeleting(false);
    }
  };

  const facts = [
    { label: "Used in", value: image.usedIn.join(", ") || "Nowhere yet" },
    { label: "Size", value: size },
    { label: "Storage", value: uploaded ? formatBytes(image.bytes) : "" },
    {
      label: "Added",
      value: uploaded
        ? new Date(image.uploadedAt).toLocaleDateString(undefined, {
            dateStyle: "medium",
          })
        : "Came with the website",
    },
  ].filter(({ value }) => value);

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_16rem]">
      <div className="flex items-center justify-center bg-light">
        <img
          src={image.url}
          alt=""
          onLoad={(e) =>
            setSize(
              `${e.currentTarget.naturalWidth} × ${e.currentTarget.naturalHeight} px`,
            )
          }
          className="max-h-[65dvh] max-w-full object-contain"
        />
      </div>
      <div>
        <dl className="divide-y divide-navy/10 border-y border-navy/15 text-sm">
          {facts.map(({ label, value }) => (
            <div key={label} className="py-3">
              <dt className="text-slate-500">{label}</dt>
              <dd className="mt-0.5 break-words font-medium text-navy">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 grid gap-3">
          <AdminButton variant="ghost" onClick={copy}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Link copied" : "Copy link"}
          </AdminButton>
          {uploaded && (
            <AdminButton
              variant="danger"
              onClick={remove}
              disabled={inUse || deleting}
            >
              {deleting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}
              Delete image
            </AdminButton>
          )}
        </div>
        {uploaded && inUse && (
          <p className="mt-3 text-xs text-slate-500">
            To delete it, first remove it from the places listed above.
          </p>
        )}
        {error && (
          <Notice tone="error" className="mt-4">
            {error}
          </Notice>
        )}
      </div>
    </div>
  );
}

/**
 * All images, newest first, with uploading by button or drag and drop. With
 * `onPick`, choosing an image returns its URL; otherwise it opens its details.
 */
export function MediaLibrary({
  onPick,
  selected,
}: {
  onPick?: (url: string) => void;
  selected?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState<LibraryImage[] | null>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [openUrl, setOpenUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      loadLibrary()
        .then(setImages)
        .catch((e) =>
          setError(e instanceof Error ? e.message : "Could not load images."),
        ),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);

  const upload = async (files: File[]) => {
    if (files.length === 0 || progress) return;
    setError(null);
    const failed: string[] = [];
    for (const [i, file] of files.entries()) {
      setProgress(
        files.length === 1
          ? "Compressing and uploading…"
          : `Uploading ${i + 1} of ${files.length}…`,
      );
      try {
        await uploadMedia(file);
      } catch (e) {
        failed.push(
          `${file.name}: ${e instanceof Error ? e.message : "Upload failed."}`,
        );
      }
    }
    setFilter("All");
    await load();
    setProgress(null);
    if (failed.length > 0) setError(failed.join(" "));
  };

  const shown = (images ?? []).filter(
    (image) =>
      filter === "All" || (filter === "In use") === image.usedIn.length > 0,
  );
  const open = images?.find((image) => image.url === openUrl);
  const stored = (images ?? []).reduce((total, { bytes }) => total + bytes, 0);

  return (
    <div
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setDragging(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        void upload([...e.dataTransfer.files]);
      }}
      className={cn(
        "rounded-md outline-2 outline-offset-8 outline-dashed",
        dragging ? "outline-royal" : "outline-transparent",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex rounded-md border border-navy/30 p-0.5">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  "whitespace-nowrap rounded-[0.25rem] px-3 py-1.5 text-sm font-medium transition-colors",
                  filter === f
                    ? "bg-navy text-white"
                    : "text-slate-600 hover:text-navy",
                )}
              >
                {f}
              </button>
            ))}
          </div>
          {images && (
            <p className="text-sm text-slate-600">
              {images.length} {images.length === 1 ? "image" : "images"}
              {stored > 0 && `, ${formatBytes(stored)} stored`}
            </p>
          )}
        </div>
        <AdminButton
          onClick={() => inputRef.current?.click()}
          disabled={progress !== null}
        >
          {progress ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <ImageUp size={16} />
          )}
          <span aria-live="polite">{progress ?? "Upload images"}</span>
        </AdminButton>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          className="hidden"
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            void upload(files);
          }}
        />
      </div>

      {error && (
        <Notice tone="error" className="mt-4">
          {error}
        </Notice>
      )}

      <div className="mt-6">
        {!images ? (
          !error && <PageLoader variant="inline" label="Loading images" />
        ) : shown.length === 0 ? (
          <EmptyState
            title={images.length === 0 ? "No images yet" : "Nothing here"}
          >
            {images.length === 0
              ? "Upload some, or drag them onto this page."
              : "No images match this filter."}
          </EmptyState>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {shown.map((image) => (
              <li key={image.url}>
                <button
                  type="button"
                  onClick={() =>
                    onPick ? onPick(image.url) : setOpenUrl(image.url)
                  }
                  aria-label={`${onPick ? "Choose" : "Open"} image. ${describe(image)}`}
                  aria-current={selected === image.url ? "true" : undefined}
                  className="group block w-full text-left"
                >
                  <span
                    className={cn(
                      "block overflow-hidden bg-light",
                      selected === image.url &&
                        "outline-3 outline-offset-2 outline-gold",
                    )}
                  >
                    <img
                      src={imageUrl(image.url, 480)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="aspect-square w-full object-cover transition-opacity group-hover:opacity-80"
                    />
                  </span>
                  <span
                    className={cn(
                      "mt-2 block truncate text-xs",
                      image.usedIn.length > 0
                        ? "text-navy"
                        : "text-slate-500",
                    )}
                  >
                    {describe(image)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {open && (
        <Modal label="Image details" onClose={() => setOpenUrl(null)}>
          <ImageDetails
            image={open}
            onDeleted={() => {
              setImages(
                (prev) => prev?.filter((i) => i.url !== open.url) ?? null,
              );
              setOpenUrl(null);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
