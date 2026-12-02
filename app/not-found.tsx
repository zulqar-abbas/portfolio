import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site/data";
import "@/components/home/home.css";

/** Tab title for the 404 page: `<site.notFound.heading> · <site name>` (same pattern as case study titles). */
export const metadata: Metadata = { title: `${site.notFound.heading} · ${site.name}` };

/**
 * 404 page (emitted as `out/404.html` by the static export). Header and footer come from the root
 * layout; this renders heading, body and a home link from `site.notFound`.
 */
export default function NotFound() {
  return (
    <main className="hm-in hm-nf">
      <h1>{site.notFound.heading}</h1>
      <p>{site.notFound.body}</p>
      <Button href="/">{site.notFound.home}</Button>
    </main>
  );
}
