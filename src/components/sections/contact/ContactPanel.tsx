import { Container } from "../../ui/Container";
import { ContactForm } from "./ContactForm";
import { ContactInfo } from "./ContactInfo";

export function ContactPanel() {
  return (
    <section className="bg-white py-16 sm:py-20 lg:py-28">
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:order-last lg:col-span-7 lg:col-start-6">
            <ContactForm />
          </div>
          <div className="min-w-0 lg:col-span-4 lg:row-start-1">
            <ContactInfo />
          </div>
        </div>
      </Container>
    </section>
  );
}
