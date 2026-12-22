import { MediaLibrary } from "./components/MediaLibrary";
import { PageHeader } from "./components/ui";

export function AdminMedia() {
  return (
    <>
      <PageHeader
        title="Images"
        description="Every image on the site. Drag files here to add more; they are compressed for you."
      />
      <div className="mt-6">
        <MediaLibrary />
      </div>
    </>
  );
}
