import type { Site } from "@/lib/site/schema";

/**
 * Recognition strip (mockup `.recog`): a four-column row (two, then one, on narrow containers) of
 * title + detail pairs from `site.recognition`. Server component; holds no copy.
 * Consumer: `ContractSection`.
 */
export function Recognition({ items }: { items: Site["recognition"] }) {
  return (
    <div className="recog">
      {items.map((item) => (
        <div key={item.title}>
          <b>{item.title}</b>
          <span>{item.detail}</span>
        </div>
      ))}
    </div>
  );
}
