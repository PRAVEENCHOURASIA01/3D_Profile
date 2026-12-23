import sharp from "sharp";
import { mkdir } from "node:fs/promises";
const [id, file] = process.argv.slice(2);
if (!id || !file)
  throw Error("Use node scripts/encode.mjs <chapter id> <image.png>");
const source = sharp(file);
await mkdir("public/film", { recursive: true });
await source
  .clone()
  .webp({ quality: 92, effort: 5 })
  .toFile("public/film/" + id + ".webp");
await source
  .clone()
  .resize(1100)
  .webp({ quality: 84 })
  .toFile("public/film/" + id + "-small.webp");
await source
  .clone()
  .resize(260)
  .webp({ quality: 80 })
  .toFile("public/film/" + id + "-thumb.webp");
