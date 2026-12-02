import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadCaseStudies } from "@/lib/content/caseStudies";
import { site } from "@/lib/site/data";
import { findJobSearchPhrases } from "../support/quietSearch";

const OUT = path.resolve(__dirname, "../../out");

/** Reads a file from `out/`; a missing build fails loudly instead of skipping. */
function readOut(rel: string): Buffer {
  const file = path.join(OUT, rel);
  if (!fs.existsSync(file)) throw new Error(`out/${rel} is missing. Run \`npm run test:build\` (it builds first).`);
  return fs.readFileSync(file);
}

/** Content of `<meta property|name="key" content="...">` (attribute order independent). */
function meta(html: string, key: string): string | undefined {
  for (const tag of html.match(/<meta\b[^>]*>/g) ?? []) {
    const k = /(?:property|name)="([^"]*)"/.exec(tag)?.[1];
    if (k === key) return /content="([^"]*)"/.exec(tag)?.[1];
  }
  return undefined;
}

/** Width and height from the PNG IHDR chunk (bytes 16-23, big endian). */
function pngSize(buf: Buffer): { width: number; height: number } {
  expect(buf.subarray(1, 4).toString("ascii")).toBe("PNG");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

/** Maps an absolute og:image URL to its file under `out/`. */
function ogImageFile(url: string): string {
  return decodeURIComponent(new URL(url).pathname).replace(/^\//, "");
}

const home = () => readOut("index.html").toString("utf8");
const engine = () => readOut("work/engine/index.html").toString("utf8");

describe("link previews (build output)", () => {
  // Catches: the broken link preview we have today (no og tags, or image size missing so scrapers crop or skip it).
  it("home page declares a complete Open Graph card with a 1200x630 image", () => {
    const html = home();
    expect(meta(html, "og:image")).toMatch(/^https?:\/\//);
    expect(meta(html, "og:image:width")).toBe("1200");
    expect(meta(html, "og:image:height")).toBe("630");
    expect(meta(html, "og:title")).toBeTruthy();
    expect(meta(html, "og:description")).toBeTruthy();
    expect(meta(html, "og:url")).toMatch(/^https?:\/\//);
    expect(meta(html, "twitter:card")).toBe("summary_large_image");
  });

  // Catches: a case study link preview falling back to the lede or the site description instead of the approved
  // "its title + the first TL;DR line" (W8), in either the meta tags or the Open Graph card.
  it.each(["engine", "ads", "jebmap", "studio"])("/work/%s/ preview uses the study title and its first TL;DR line", (slug) => {
    const study = loadCaseStudies().find((s) => s.slug === slug);
    if (study === undefined) throw new Error(`study ${slug} missing`);
    const html = readOut(`work/${slug}/index.html`).toString("utf8");
    // React escapes apostrophes in static markup.
    const esc = (t: string) => t.replaceAll("'", "&#x27;");
    expect(meta(html, "description")).toBe(esc(study.tldr[0]));
    expect(meta(html, "og:description")).toBe(esc(study.tldr[0]));
    expect(meta(html, "og:title")).toBe(esc(study.title));
    expect(/<title>([^<]*)<\/title>/.exec(html)?.[1]).toBe(esc(study.title));
  });

  // Catches: the home preview drifting from the approved W1 title and description.
  it("home preview carries the approved W1 title and description", () => {
    const html = home();
    expect(meta(html, "description")).toBe(site.meta.description);
    expect(meta(html, "og:description")).toBe(site.meta.description);
    expect(meta(html, "og:title")).toBe(site.meta.title.replaceAll("&", "&amp;")); // attribute values are HTML-escaped
  });

  // Catches: og:image pointing at a file that was never generated, or generated at the wrong size (cropped previews).
  it.each([
    ["home", home],
    ["/work/engine/", engine],
  ])("the og:image PNG for %s exists in out/ and is 1200x630", (_name, page) => {
    const url = meta(page(), "og:image");
    expect(url).toBeTruthy();
    expect(pngSize(readOut(ogImageFile(url as string)))).toEqual({ width: 1200, height: 630 });
  });

  // Catches: case study pages sharing the home card or lacking their own canonical URL.
  it("case study page has its own og:image and an absolute canonical with trailing slash", () => {
    const html = engine();
    expect(meta(html, "og:image")).not.toBe(meta(home(), "og:image"));
    expect(/<link rel="canonical" href="([^"]*)"/.exec(html)?.[1]).toMatch(/^https?:\/\/.+\/work\/engine\/$/);
  });
});

describe("case study markup (build output)", () => {
  // Catches: Decisions wrapping the MDX <strong> lead in a second <strong> (nested strong strong markup).
  it("engine decisions render each bold lead as one strong, never strong inside strong", () => {
    const list = /<ol class="cs-decisions">([\s\S]*?)<\/ol>/.exec(engine())?.[1];
    expect(list).toBeTruthy();
    const doc = list as string;
    const items = doc.match(/<li\b/g)?.length ?? 0;
    expect(items).toBeGreaterThan(0);
    expect(doc.match(/<strong\b/g)?.length ?? 0).toBe(items);
    expect(doc).not.toMatch(/<strong\b[^>]*>\s*<strong\b/);
  });

  // Catches: Numbers wrapping the MDX <strong> value in a second <strong> (nested strong strong markup).
  it("jebmap numbers render each value as one strong, never strong inside strong", () => {
    const list = /<ul class="cs-numbers">([\s\S]*?)<\/ul>/.exec(readOut("work/jebmap/index.html").toString("utf8"))?.[1];
    expect(list).toBeTruthy();
    const doc = list as string;
    const items = doc.match(/<li\b/g)?.length ?? 0;
    expect(items).toBeGreaterThan(0);
    expect(doc.match(/<strong\b/g)?.length ?? 0).toBe(items);
    expect(doc).not.toMatch(/<strong\b[^>]*>\s*<strong\b/);
  });
});

describe("case study layout order (build output)", () => {
  // Catches: the figure drifting back below the TL;DR box (R32), or the stale engine caption returning (R33).
  it.each(["engine", "ads", "jebmap", "studio"])("/work/%s/ renders header, then figure, then TL;DR, then body", (slug) => {
    const html = readOut(`work/${slug}/index.html`).toString("utf8");
    const at = (needle: string) => {
      const i = html.indexOf(needle);
      expect(i, needle).toBeGreaterThan(-1);
      return i;
    };
    expect(at('class="cs-head"')).toBeLessThan(at('class="cs-fig"'));
    expect(at('class="cs-fig"')).toBeLessThan(at(site.labels.caseStudy.tldrHeading));
    expect(at(site.labels.caseStudy.tldrHeading)).toBeLessThan(at('class="cs-body"'));
    expect(html).not.toContain("the product the pipeline powers");
  });
});

describe("sitemap, robots, manifest and JSON-LD (build output)", () => {
  // Catches: a sitemap that lists pages that 404 (none of the four studies is card-only now) or omits real case studies.
  it("sitemap lists every case study page", () => {
    const xml = readOut("sitemap.xml").toString("utf8");
    expect(xml).toContain("/work/engine/</loc>");
    expect(xml).toContain("/work/ads/</loc>");
    expect(xml).toContain("/work/jebmap/</loc>");
    expect(xml).toContain("/work/studio/</loc>");
  });

  // Catches: the stale hand-written robots.txt pointing at a different domain's sitemap.
  it("robots.txt allows crawling and points at the sitemap on the site URL", () => {
    const txt = readOut("robots.txt").toString("utf8");
    expect(txt).toMatch(/Allow: \//);
    expect(txt).toMatch(/Sitemap: https?:\/\/\S+\/sitemap\.xml/);
    expect(txt).not.toContain("zulqarnainabbas.com");
  });

  // Catches: no installable-app manifest, or one without a start_url.
  it("manifest.webmanifest is valid JSON with name and start_url", () => {
    const m: unknown = JSON.parse(readOut("manifest.webmanifest").toString("utf8"));
    expect(m).toMatchObject({ start_url: "/", display: "standalone" });
  });

  // Catches: a favicon or manifest icon pointing at a file the build never emitted (the /favicon 404 Lighthouse flagged).
  it("home links an icon, and it and every manifest icon exist in out/", () => {
    const href = /<link rel="icon" href="([^"]*)"/.exec(home())?.[1];
    expect(href).toBeTruthy();
    const files = [href as string];
    const m = JSON.parse(readOut("manifest.webmanifest").toString("utf8")) as { icons?: { src: string }[] };
    expect(m.icons?.length ?? 0).toBeGreaterThan(0);
    for (const icon of m.icons ?? []) files.push(icon.src);
    for (const src of files) {
      const rel = new URL(src, "https://x.test").pathname.slice(1);
      expect(fs.existsSync(path.join(OUT, rel)), `out/${rel} (from ${src})`).toBe(true);
    }
  });

  // Catches: the 404 page showing the home page's tab title, so a broken link looks like the home page.
  it("404 page has its own title from site.notFound", () => {
    const title = /<title>([^<]*)<\/title>/.exec(readOut("404.html").toString("utf8"))?.[1];
    // React escapes apostrophes in static markup.
    expect(title).toBe(`${site.notFound.heading} · ${site.name}`.replaceAll("'", "&#x27;"));
  });

  // Catches: structured data missing or typed wrong, so search engines can't tell the page is about a person,
  // or the Person carrying an address other than the site's contact email (owner's choice 2026-12-02: include it).
  it("home page has ProfilePage JSON-LD whose mainEntity is a Person with the site email", () => {
    const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(home());
    expect(m).not.toBeNull();
    const data: unknown = JSON.parse((m as RegExpExecArray)[1]);
    expect(data).toMatchObject({ "@type": "ProfilePage", mainEntity: { "@type": "Person", email: site.email } });
    expect((m as RegExpExecArray)[1]).not.toMatch(/@gmail|mailto:/);
  });

  // Catches: one of canonical, og:url, og:image, sitemap, robots or the JSON-LD url still on an old origin (the
  // netlify.app default) after the move to zulqarnainabbas.dev, or hard-coded instead of coming from siteUrl().
  it("every absolute URL in the build uses the site origin", () => {
    const origin = process.env.SITE_URL?.trim().replace(/\/+$/, "") || "https://zulqarnainabbas.dev";
    const html = home();
    const ld = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1] ?? "{}") as {
      mainEntity?: { url?: string };
    };
    const urls = [
      /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1],
      /<link rel="canonical" href="([^"]*)"/.exec(engine())?.[1],
      meta(html, "og:url"),
      meta(html, "og:image"),
      meta(engine(), "og:image"),
      ld.mainEntity?.url,
      ...[...readOut("sitemap.xml").toString("utf8").matchAll(/<loc>([^<]*)<\/loc>/g)].map((x) => x[1]),
      /Sitemap: (\S+)/.exec(readOut("robots.txt").toString("utf8"))?.[1],
    ];
    expect(urls.length).toBeGreaterThan(8);
    for (const url of urls) expect(url?.startsWith(`${origin}/`), String(url)).toBe(true);
  });
});

/** Every exported HTML file under `out/`, as paths relative to `out/`. */
function htmlFiles(dir = OUT): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return htmlFiles(full);
    return e.name.endsWith(".html") ? [path.relative(OUT, full)] : [];
  });
}

describe("case study kickers (build output)", () => {
  // Catches: the page kicker (pageKicker, "Case study · WOW AI · 2026") and the home card kicker
  // ("WOW AI · 2026 · Tech lead") drifting into each other, so the page gains the role or the card loses it.
  it("engine page header and home card use their own kickers", () => {
    const kick = (html: string, cls: string): string[] =>
      [...html.matchAll(new RegExp(`<span class="${cls}">([\\s\\S]*?)</span>`, "g"))].map((m) => m[1].replaceAll("<!-- -->", ""));
    expect(kick(engine(), "cs-kick")).toEqual(["Case study · WOW AI · 2026"]);
    expect(kick(home(), "wk-kick")).toContain("WOW AI · 2026 · Tech lead");
    expect(kick(home(), "wk-kick").some((k) => k.startsWith("Case study"))).toBe(false);
  });
});

describe("copy rules on every exported page (build output)", () => {
  // Catches: a copy rule broken in MDX prose or case study data, which the home-only unit tests never see,
  // or "[Placeholder" copy (any case) reaching a built page while the draft guard is off or misses its source.
  it("no page has an em dash, Tencent, a placeholder marker or job-hunting phrases (scripts stripped)", () => {
    const files = htmlFiles();
    expect(files).toEqual(expect.arrayContaining(["index.html", "404.html", "work/engine/index.html", "work/ads/index.html", "work/jebmap/index.html", "work/studio/index.html"]));
    const rules: ReadonlyArray<[string, RegExp]> = [
      ["em dash", /\u2014/],
      ["Tencent", /tencent/i],
      ["placeholder marker", /\[placeholder/i],
    ];
    const findings = files.flatMap((rel) => {
      const text = readOut(rel).toString("utf8").replace(/<script\b[\s\S]*?<\/script>/gi, "");
      const ruleHits = rules.flatMap(([name, re]) => {
        const m = re.exec(text);
        return m === null ? [] : [`out/${rel}: ${name} near "${text.slice(Math.max(0, m.index - 30), m.index + 30)}"`];
      });
      return [...ruleHits, ...findJobSearchPhrases(text).map((phrase) => `out/${rel}: job-search phrase "${phrase}"`)];
    });
    expect(findings).toEqual([]);
  });
});
