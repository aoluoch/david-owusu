import { ButtonLink } from "../components/ui/Button";
import { PageHero } from "../components/sections/shared";
import { useSeo } from "../lib/seo";

export function NotFoundPage() {
  useSeo({
    title: "Page Not Found",
    description: "The requested page could not be found on the David Owusu website.",
    noindex: true,
  });

  return (
    <PageHero
      title="We can't find that page"
      description="It may have moved, or the link may be out of date."
    >
      <ButtonLink to="/">Return home</ButtonLink>
    </PageHero>
  );
}
