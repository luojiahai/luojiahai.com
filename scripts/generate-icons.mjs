// Regenerates the site icons in static/ from assets/icon.svg (the shark-fin
// mark) and the header avatar from assets/avatar.jpg.
// Run with: pnpm icons
import sharp from "sharp";
import { copyFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const icon = join(root, "assets/icon.svg");
const avatar = join(root, "assets/avatar.jpg");

// sharp draws the SVG at the resize target, so every size is a fresh vector
// render. Flattening onto ink keeps every icon opaque even if the artwork
// stops filling its viewBox: iOS paints transparent touch-icon pixels black.
function iconPng(size) {
  return sharp(icon)
    .resize(size, size)
    .flatten({ background: "#0b0b0b" })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

// The touch icon needs no padding: iOS rounds the corners itself.
for (const [name, size] of [
  ["icon.png", 512],
  ["icon-192.png", 192],
  ["apple-icon.png", 180],
]) {
  writeFileSync(join(root, "static", name), await iconPng(size));
  console.log(`wrote static/${name} (${size}x${size})`);
}

copyFileSync(icon, join(root, "static/icon.svg"));
console.log("wrote static/icon.svg");

// ICO container with PNG entries, which every browser since IE 11 reads.
const icoSizes = [48, 32, 16];
const images = await Promise.all(icoSizes.map(iconPng));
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

// The header brand plate and the OG card footer show the avatar.
writeFileSync(
  join(root, "static/avatar-128.png"),
  await sharp(avatar).resize(128, 128).png({ compressionLevel: 9 }).toBuffer(),
);
console.log("wrote static/avatar-128.png (128x128)");
