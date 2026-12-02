// Generates public/images/portrait.{webp,png} (1000px) and portrait-720.{webp,png} (phones) from the owner's transparent
// cutout (R49: uses the sharp that Next installs). R2d: the transparent rows above the hair are trimmed first, so the
// image starts at the top of the hair (the desktop hero lines that edge up with the h1 top). Output aspect 1000/914.
// Usage: node scripts/make-portrait.mjs <source.png>
import sharp from "sharp";
const src = process.argv[2];
if (!src) throw new Error("usage: node scripts/make-portrait.mjs <source.png>");

// First row whose strongest pixel reaches this alpha counts as the top of the hair. Rows above it are only a faint
// anti-aliased fringe (alpha 1-33 on the owner's cutout), invisible on the page; 64 makes the source's row 108 the
// first one, the same crop as prototype v8's img/cutout-tight.png (1254x1146 before resizing).
const HAIR_ALPHA = 64;
const { data, info } = await sharp(src).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
let top = -1;
for (let y = 0; y < info.height && top < 0; y += 1) {
  for (let x = 0; x < info.width; x += 1) {
    if (data[y * info.width + x] >= HAIR_ALPHA) {
      top = y;
      break;
    }
  }
}
if (top < 0) throw new Error(`no pixel with alpha >= ${HAIR_ALPHA} in ${src}`);
const trimmed = await sharp(src).extract({ left: 0, top, width: info.width, height: info.height - top }).png().toBuffer();
console.log(`trimmed ${top} rows: ${info.width}x${info.height - top}`);

// Desktop: the portrait box is at most ~470 CSS px wide (cols 8-12 of the 1160px grid); 1000px covers a 2x screen and a
// 3x phone (340 CSS px).
const base = sharp(trimmed).resize({ width: 1000 });
await base.clone().webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile("public/images/portrait.webp");
await base.clone().png({ palette: true, quality: 85, effort: 10, compressionLevel: 9 }).toFile("public/images/portrait.png");
// Phones (R2d): the hero shows the portrait min(340px, 86vw) wide above the text; 720px covers a 2x screen (and the
// 1.75x Lighthouse phone, where this image is the LCP element).
const small = sharp(trimmed).resize({ width: 720 });
await small.clone().webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile("public/images/portrait-720.webp");
await small.clone().png({ palette: true, quality: 85, effort: 10, compressionLevel: 9 }).toFile("public/images/portrait-720.png");
