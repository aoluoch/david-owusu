import { useRef, useState } from "react";
import { ImageUp, Images, Loader2 } from "lucide-react";
import { uploadMedia } from "../../lib/api";
import { ACCEPTED_IMAGE_TYPES, imageUrl } from "../../lib/images";
import { isSupabaseConfigured } from "../../lib/supabase";
import { hasMediaUrl } from "../../lib/utils";
import { MediaLibrary, Modal } from "./MediaLibrary";
import { Input } from "./ui";

const smallButton =
  "inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-navy/30 px-3 py-2.5 text-sm font-medium text-navy transition-colors hover:border-navy hover:bg-light disabled:cursor-not-allowed disabled:opacity-50";

interface MediaInputProps {
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  /** Set to false when the screen already shows the image. */
  preview?: boolean;
}

/**
 * Image field: choose from the library, upload a new file, or paste a URL.
 */
export function MediaInput({
  value,
  onChange,
  placeholder,
  preview = true,
}: MediaInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const url = await uploadMedia(file);
      onChange(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? "Choose, upload, or paste a link"}
      />
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          disabled={!isSupabaseConfigured}
          onClick={() => setChoosing(true)}
          className={smallButton}
        >
          <Images size={16} /> Choose
        </button>
        <button
          type="button"
          disabled={uploading || !isSupabaseConfigured}
          onClick={() => inputRef.current?.click()}
          title={
            isSupabaseConfigured
              ? "Upload image"
              : "Configure Supabase to enable uploads"
          }
          className={smallButton}
        >
          {uploading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <ImageUp size={16} />
          )}
          Upload
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
      {error && <p role="alert" className="mt-1.5 text-xs text-red-700">{error}</p>}
      {preview && hasMediaUrl(value) && (
        <img
          src={imageUrl(value, 480)}
          alt="Current image"
          className="mt-3 max-h-44 w-auto max-w-full object-contain"
        />
      )}
      {choosing && (
        <Modal label="Choose an image" onClose={() => setChoosing(false)}>
          <MediaLibrary
            selected={value}
            onPick={(url) => {
              onChange(url);
              setChoosing(false);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
