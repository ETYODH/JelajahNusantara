import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

sharp.cache(false);

const dir = path.join(process.cwd(), "public", "images", process.argv[2] || "daerah");
const files = fs
  .readdirSync(dir)
  .filter((file) => file.endsWith(".webp"))
  .sort();

const rows = [];
for (const file of files) {
  try {
    const meta = await sharp(fs.readFileSync(path.join(dir, file))).metadata();
    rows.push({ file, width: meta.width || 0, height: meta.height || 0 });
  } catch {
    rows.push({ file, width: 0, height: 0 });
  }
}

rows.sort((a, b) => a.width - b.width);
const low = rows.filter((row) => row.width < 1000);

console.log(`total=${rows.length} below1000=${low.length}`);
for (const row of low) console.log(`${row.width}x${row.height}  ${row.file}`);
