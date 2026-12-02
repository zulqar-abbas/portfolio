import { Section } from "@/components/ui/Section";
import { site } from "@/lib/site/data";
import "./home.css";

/** One note in the teaser: `tag` is the small label above the title. */
export interface NoteTeaser {
  title: string;
  tag: string;
  href: string;
}

/**
 * Notes teaser (mockup `.notes`). Returns `null` when `notes` is empty, which is always true today
 * (there is no notes data, R6). Heading/intro from `site.sections.notes`. Renders a
 * `data-section="notes"` list as the stable test hook. Server component. Consumer: `app/page.tsx`.
 */
export function NotesTeaser({ notes }: { notes: readonly NoteTeaser[] }) {
  if (notes.length === 0) return null;
  return (
    <Section id="notes" heading={site.sections.notes.heading} intro={site.sections.notes.intro}>
      <ul className="hm-notes" data-section="notes">
        {notes.map((note) => (
          <li key={note.href}>
            <a href={note.href}>
              <small>{note.tag}</small>
              <b>{note.title}</b>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
