// Generates public/images/portrait.{webp,png} (1000px) and portrait-480.{webp,png} (phones, P2) from the owner's transparent cutout (R49: uses the sharp that Next installs).
// Usage: node scripts/make-portrait.mjs <source.png>
import sharp from "sharp";
const src = process.argv[2];
if (!src) throw new Error("usage: node scripts/make-portrait.mjs <source.png>");
const base = sharp(src).resize({ width: 1000 });
await base.clone().webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile("public/images/portrait.webp");
await base.clone().png({ palette: true, quality: 85, effort: 10, compressionLevel: 9 }).toFile("public/images/portrait.png");
// Phone variants (P2): the hero shows the portrait about 220 CSS px wide under 820px; 480px covers a 2x screen.
const small = sharp(src).resize({ width: 480 });
await small.clone().webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile("public/images/portrait-480.webp");
await small.clone().png({ palette: true, quality: 85, effort: 10, compressionLevel: 9 }).toFile("public/images/portrait-480.png");
