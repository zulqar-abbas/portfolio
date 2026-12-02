import type { Site } from "@/lib/site/schema";

/**
 * Recognition strip (prototype `.recog`): a hairline row of four items (two per row under 1000px, one under 560px) of
 * title + detail pairs from `site.recognition`. Server component; holds no copy.
 * Consumer: `ContractSection`.
 */
export function Recognition({ items }: { items: Site["recognition"] }) {
  return (
    <div className="grid12 recog">
      {items.map((item) => (
        <div key={item.title}>
          <b>{item.title}</b>
          <span>{item.detail}</span>
        </div>
      ))}
    </div>
  );
}
