// Regenerates the site icons in static/ from assets/icon.jpg.
// Run with: pnpm icons
import sharp from "sharp";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "assets/icon.jpg");

const pngs = [
  ["icon.png", 512],
  ["icon-192.png", 192],
  ["apple-icon.png", 180],
  ["icon-128.png", 128],
];
const icoSizes = [48, 32, 16];

function png(size) {
  return sharp(source).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
}

for (const [name, size] of pngs) {
  writeFileSync(join(root, "static", name), await png(size));
  console.log(`wrote static/${name} (${size}x${size})`);
}

// ICO container with PNG entries, which every browser since IE 11 reads.
const images = await Promise.all(icoSizes.map(png));
const header = Buffer.alloc(6 + images.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);
let offset = header.length;
images.forEach((image, i) => {
  const entry = 6 + i * 16;
  header[entry] = icoSizes[i];
  header[entry + 1] = icoSizes[i];
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(image.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += image.length;
});
writeFileSync(join(root, "static/favicon.ico"), Buffer.concat([header, ...images]));
console.log(`wrote static/favicon.ico (${icoSizes.join(", ")})`);
