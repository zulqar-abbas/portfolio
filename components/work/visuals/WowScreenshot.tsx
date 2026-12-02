/**
 * Static screenshot of the WOW Webinar homepage (`public/images/wow-webinar.jpg`, 1440x900).
 * Explicit width/height reserve the box (no layout shift); lazy and async decoded. `alt` comes from
 * `site.visuals["engine-anim"].imageAlt` via the caller. Server component. Used by `CaseVisual`.
 */
export function WowScreenshot({ alt }: { alt: string }) {
  return (
    // Static export with unoptimized images: a plain <img> is the simplest correct choice.
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/images/wow-webinar.jpg" alt={alt} width={1440} height={900} loading="lazy" decoding="async" className="wk-shot" />
  );
}
