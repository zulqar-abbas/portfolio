import { Button } from "@/components/ui/Button";
import { Kicker } from "@/components/ui/Kicker";
import { Section } from "@/components/ui/Section";

/** Placeholder home page (Task 8 builds the real one). Uses base components to check fonts and colours. */
export default function HomePage() {
  return (
    <main>
      <Section heading="Placeholder section" intro="Fonts and Petrol colours check.">
        <Kicker>Kicker label</Kicker>
        <p data-probe="body">Body probe</p>
        <div className="flex flex-wrap gap-2.5">
          <Button href="#work">Primary link</Button>
          <Button variant="secondary">Secondary button</Button>
        </div>
      </Section>
    </main>
  );
}
