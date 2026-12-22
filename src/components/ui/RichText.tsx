import { sanitizeHtml } from "../../lib/sanitize";
import { cn } from "../../lib/utils";

interface RichTextProps {
  html: string;
  className?: string;
}

/**
 * Renders admin-authored HTML (from the RichTextEditor) with brand-styled
 * typography. Sanitized on every render, whatever the source.
 */
export function RichText({ html, className }: RichTextProps) {
  return (
    <div
      className={cn("richtext", className)}
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
    />
  );
}
