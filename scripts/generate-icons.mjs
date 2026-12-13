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

// The icon's viewBox is 88 units wide. sharp rasterizes an SVG at its own
// size by default, so set the density to draw it at the target size instead
// of scaling up a blurry 88px bitmap.
const ICON_VIEWBOX = 88;
function rasterize(size) {
  return sharp(icon, { density: Math.ceil((72 * size) / ICON_VIEWBOX) }).resize(size, size);
}
function iconPng(size) {
  return rasterize(size).png({ compressionLevel: 9 }).toBuffer();
}

for (const [name, size] of [
  ["icon.png", 512],
  ["icon-192.png", 192],
]) {
  writeFileSync(join(root, "static", name), await iconPng(size));
  console.log(`wrote static/${name} (${size}x${size})`);
}

copyFileSync(icon, join(root, "static/icon.svg"));
console.log("wrote static/icon.svg");

// iOS fills transparency with black and rounds the corners itself, so the
// touch icon sits on the bench colour (the manifest's theme_color) with room
// to spare around the disc.
const APPLE_SIZE = 180;
const APPLE_MARK = 136;
const inset = (APPLE_SIZE - APPLE_MARK) / 2;
writeFileSync(
  join(root, "static/apple-icon.png"),
  await sharp({
    create: { width: APPLE_SIZE, height: APPLE_SIZE, channels: 3, background: "#d2d1c7" },
  })
    .composite([{ input: await iconPng(APPLE_MARK), left: inset, top: inset }])
    .png({ compressionLevel: 9 })
    .toBuffer(),
);
console.log(`wrote static/apple-icon.png (${APPLE_SIZE}x${APPLE_SIZE})`);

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
