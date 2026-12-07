// Makes a list of all photos in public/images/gallery
// and saves it to src/lib/gallery.json (runs automatically before dev and build).
import fs from "node:fs";
import path from "node:path";

const galleryDir = path.join(process.cwd(), "public", "images", "gallery");
const outputFile = path.join(process.cwd(), "src", "lib", "gallery.json");

let photos = [];
try {
  photos = fs
    .readdirSync(galleryDir)
    .filter((file) => /\.(jpe?g|png|webp)$/i.test(file))
    .sort()
    .map((file) => `/images/gallery/${file}`);
} catch {
  // folder missing or empty: keep an empty list
}

fs.writeFileSync(outputFile, JSON.stringify(photos, null, 2));
console.log(`Gallery: ${photos.length} photos`);