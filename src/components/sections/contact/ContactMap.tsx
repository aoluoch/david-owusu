import { useContent } from "../../../lib/ContentContext";
import { SplitSection } from "../../ui/SplitSection";

export function ContactMap() {
  const { contact } = useContent();
  if (!contact.address) return null;

  return (
    <SplitSection heading="Head office">
      <p className="text-lead text-navy">{contact.address}</p>
    </SplitSection>
  );
}
