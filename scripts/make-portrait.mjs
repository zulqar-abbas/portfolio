// Generates public/images/portrait.{webp,png} from the owner's transparent cutout (R49: uses the sharp that Next installs).
// Usage: node scripts/make-portrait.mjs <source.png>
import sharp from "sharp";
const src = process.argv[2];
if (!src) throw new Error("usage: node scripts/make-portrait.mjs <source.png>");
const base = sharp(src).resize({ width: 1000 });
await base.clone().webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile("public/images/portrait.webp");
await base.clone().png({ palette: true, quality: 85, effort: 10, compressionLevel: 9 }).toFile("public/images/portrait.png");
