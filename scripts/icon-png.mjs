/**
 * Renders app/icon1.png — the raster copy of the tab icon, for Google.
 *
 * Google Search only reads favicons in BMP, GIF, ICO, PNG, JPEG, PPM or TIFF.
 * app/icon.tsx serves image/svg+xml and nothing else, so search results fell
 * back to the generic globe. Next emits a <link rel="icon"> per numbered icon
 * file, so shipping this alongside icon.tsx gives browsers the crisp vector and
 * Google something it can decode. 96x96 because Google asks for a square that
 * is a multiple of 48.
 *
 * Run with `node scripts/icon-png.mjs` after changing the mark or the brand
 * colour in site.config.ts. Same reasoning as og-image.mjs for keeping it a
 * build-time script: a raster encoder has no business in a size-capped Worker.
 *
 * The geometry below is a deliberate copy of app/icon.tsx, which has to stay a
 * Route Handler and cannot be imported from a plain .mjs script.
 * tests/unit/icon.test.ts asserts the two produce identical SVG, so changing
 * one without the other fails the suite instead of quietly shipping two marks.
 */
import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Grid columns/rows occupied by the three finder rings. */
const FINDERS = [
  [0, 0],
  [5, 0],
  [0, 5],
];

/** Data modules, as [column, row] on the 8x8 grid. */
const MODULES = [
  [4, 0], [3, 2], [2, 3], [4, 3], [7, 3], [1, 4], [3, 4],
  [4, 4], [4, 5], [7, 5], [3, 6], [4, 6], [7, 6], [4, 7], [6, 7],
];

const M = 3; // module size in viewBox units
const PAD = 4; // quiet zone around the grid
const at = (n) => PAD + n * M;

/** Byte-identical to the SVG app/icon.tsx serves. */
export function markSvg(brand) {
  const fg = "#ffffff";
  const bg = brand;

  const finders = FINDERS.map(
    ([c, r]) =>
      `<rect x="${at(c)}" y="${at(r)}" width="${M * 3}" height="${M * 3}" rx="1" fill="${fg}"/>` +
      `<rect x="${at(c + 1)}" y="${at(r + 1)}" width="${M}" height="${M}" fill="${bg}"/>`,
  ).join("");

  const modules = MODULES.map(
    ([c, r]) => `<rect x="${at(c)}" y="${at(r)}" width="${M}" height="${M}" fill="${fg}"/>`,
  ).join("");

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
    `<rect width="32" height="32" rx="7" fill="${bg}"/>` +
    finders +
    modules +
    `</svg>`
  );
}

/** Brand colour, read out of site.config.ts the same way og-image.mjs reads it. */
export function brandColor() {
  const config = readFileSync(join(root, "site.config.ts"), "utf8");
  return config.match(/brand:\s*\n?\s*"([^"]+)"/)?.[1] ?? "#4f46e5";
}

export const SIZE = 96;

// Written only when run directly, so the drift test can import markSvg.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = join(root, "app", "icon1.png");
  await sharp(Buffer.from(markSvg(brandColor())))
    .resize(SIZE, SIZE)
    .png({ compressionLevel: 9 })
    .toFile(out);
  console.log(
    `wrote app/icon1.png — ${SIZE}x${SIZE} — ${(statSync(out).size / 1024).toFixed(1)} KB`,
  );
}
