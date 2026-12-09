/**
 * Second pass: upgrade culture images that are still low resolution.
 *
 * Only entries whose current WebP is narrower than 1000px are considered.
 * For each, we try the Wikipedia Indonesia lead image and a couple of
 * Wikimedia Commons searches, then keep the largest relevant candidate.
 *
 * Usage:
 *   npm run images:upgrade
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

sharp.cache(false);

const ROOT = process.cwd();
const BUDAYA_FILE = path.join(ROOT, "app", "data", "budaya.ts");
const BUDAYA_DIR = path.join(ROOT, "public", "images", "budaya");
const CREDITS_FILE = path.join(ROOT, "public", "images", "credits.json");

const UA =
  "JelajahNusantaraImageFetcher/1.3 (educational Indonesian culture project; contact: arkanafadla82@gmail.com)";
const DELAY_MS = 1100;
const MAX_WIDTH = 1500;
const MAX_HEIGHT = 1900;
const WEBP_QUALITY = 82;
const TARGET_WIDTH = 1000;

const BAD_WORDS = [
  "map",
  "peta",
  "logo",
  "flag",
  "bendera",
  "lambang",
  "locator",
  "diagram",
  "chart",
  "stamp",
  "postage",
  "banknote",
  "coat of arms",
  "icon",
  "seal",
  "pdf",
  "svg",
  "drawing",
  "painting",
  "sketch",
  "poster",
  "cover",
  "dekorasi",
  "rangkaian",
  "buket",
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const normalize = (value = "") =>
  value
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const stripHtml = (value = "") =>
  value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

const isBad = (value = "") => {
  const text = normalize(value);
  return BAD_WORDS.some((word) => text.includes(word));
};

function readEntries(content) {
  const entries = [];
  const objectRegex = /\{([\s\S]*?)\n\s*\},/g;
  let match;
  while ((match = objectRegex.exec(content)) !== null) {
    const block = match[1];
    const value = (key) => block.match(new RegExp(`${key}:\\s*"([^"]+)"`))?.[1];
    const entry = {
      nama: value("nama"),
      slug: value("slug"),
      daerah: value("daerah"),
      kategori: value("kategori"),
      gambar: value("gambar"),
    };
    if (entry.nama && entry.slug && entry.gambar) entries.push(entry);
  }
  return entries;
}

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function setImagePath(content, slug, newPath) {
  const regex = new RegExp(
    `(slug:\\s*"${escapeRegex(slug)}",[\\s\\S]{0,500}?gambar:\\s*")[^"]+(")`,
  );
  if (!regex.test(content)) {
    throw new Error(`Tidak menemukan field gambar untuk slug: ${slug}`);
  }
  return content.replace(regex, `$1${newPath}$2`);
}

async function fetchJson(url, attempt = 0) {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
    });
    if (response.status === 429) {
      const wait = 12000 * (attempt + 1);
      console.log(`      rate limited, menunggu ${wait / 1000}s...`);
      await sleep(wait);
      if (attempt >= 4) throw new Error("Rate limited");
      return fetchJson(url, attempt + 1);
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    if (attempt >= 2) throw error;
    await sleep(2000 * (attempt + 1));
    return fetchJson(url, attempt + 1);
  }
}

async function download(url) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": UA, Accept: "image/*" },
        redirect: "follow",
      });
      if (response.status === 429) {
        await sleep(10000 * (attempt + 1));
        continue;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.length < 5_000) throw new Error("File terlalu kecil");
      return buffer;
    } catch (error) {
      if (attempt === 3) throw error;
      await sleep(1500 * (attempt + 1));
    }
  }
  throw new Error("Gagal mengunduh gambar");
}

function tokenList(value) {
  return normalize(value)
    .split(" ")
    .filter((token) => token.length > 2);
}

function scoreCandidate(title, width, height, entry) {
  if (!width || !height) return -1;
  const ratio = width / height;
  if (ratio < 0.45 || ratio > 3.2) return -1;
  if (isBad(title)) return -1;

  const normalizedTitle = normalize(title.replace(/^file:/i, ""));
  const fullName = normalize(entry.nama);
  const tokens = tokenList(entry.nama);
  const matched = tokens.filter((token) => normalizedTitle.includes(token));
  const ratioName = tokens.length ? matched.length / tokens.length : 0;

  if (!normalizedTitle.includes(fullName) && ratioName < 0.6) return -1;

  let score = Math.round(ratioName * 40);
  if (normalizedTitle.includes(fullName)) score += 30;
  if (width >= 2200) score += 22;
  else if (width >= 1600) score += 16;
  else if (width >= 1200) score += 11;
  else if (width >= 1000) score += 7;
  if (ratio >= 0.66 && ratio <= 1.9) score += 5;
  return score;
}

async function commonsCredit(fileTitle) {
  if (!fileTitle) return null;
  try {
    const url = new URL("https://commons.wikimedia.org/w/api.php");
    url.searchParams.set("action", "query");
    url.searchParams.set("titles", `File:${fileTitle}`);
    url.searchParams.set("prop", "imageinfo");
    url.searchParams.set("iiprop", "url|size|mime|extmetadata");
    url.searchParams.set("format", "json");
    const json = await fetchJson(url);
    for (const page of Object.values(json.query?.pages || {})) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      const meta = info.extmetadata || {};
      return {
        title: fileTitle,
        creator: stripHtml(meta.Artist?.value || ""),
        license: stripHtml(meta.LicenseShortName?.value || ""),
        licenseUrl: meta.LicenseUrl?.value || "",
        source: "Wikimedia Commons",
        sourceUrl: info.descriptionurl || "",
        imageUrl: info.url || "",
      };
    }
  } catch {
    // ignore
  }
  return null;
}

async function fromWikipedia(entry) {
  const url = new URL("https://id.wikipedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("titles", entry.nama);
  url.searchParams.set("redirects", "1");
  url.searchParams.set("prop", "pageimages");
  url.searchParams.set("piprop", "name|thumbnail|original");
  url.searchParams.set("pithumbsize", "2000");
  url.searchParams.set("format", "json");

  const json = await fetchJson(url);
  for (const page of Object.values(json.query?.pages || {})) {
    if (page.missing !== undefined) continue;
    const name = page.pageimage || "";
    if (isBad(name)) continue;
    const src = page.thumbnail?.source || page.original?.source;
    const width = page.thumbnail?.width || page.original?.width || 0;
    const height = page.thumbnail?.height || page.original?.height || 0;
    if (!src || !width || !height) continue;
    if (scoreCandidate(name, width, height, entry) < 0) continue;

    const credit = (await commonsCredit(name)) || {
      title: page.title,
      creator: "",
      license: "",
      licenseUrl: "",
      source: "Wikipedia Indonesia",
      sourceUrl: `https://id.wikipedia.org/wiki/${encodeURIComponent(
        page.title.replace(/ /g, "_"),
      )}`,
      imageUrl: page.original?.source || src,
    };
    return { src, width, height, credit, score: scoreCandidate(name, width, height, entry) };
  }
  return null;
}

async function fromCommons(query, entry) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("generator", "search");
  url.searchParams.set("gsrsearch", `filetype:bitmap ${query}`);
  url.searchParams.set("gsrnamespace", "6");
  url.searchParams.set("gsrlimit", "20");
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url|size|mime|extmetadata");
  url.searchParams.set("iiurlwidth", "2000");
  url.searchParams.set("format", "json");

  const json = await fetchJson(url);
  let best = null;

  for (const page of Object.values(json.query?.pages || {})) {
    const info = page.imageinfo?.[0];
    if (!info || !/image\/(jpeg|png|webp)/.test(info.mime || "")) continue;
    const title = page.title.replace(/^File:/i, "");
    const score = scoreCandidate(title, info.width, info.height, entry);
    if (score < 0) continue;

    if (
      !best ||
      score > best.score ||
      (score === best.score && info.width > best.width)
    ) {
      const meta = info.extmetadata || {};
      best = {
        score,
        src: info.thumburl || info.url,
        width: info.width,
        height: info.height,
        credit: {
          title,
          creator: stripHtml(meta.Artist?.value || ""),
          license: stripHtml(meta.LicenseShortName?.value || ""),
          licenseUrl: meta.LicenseUrl?.value || "",
          source: "Wikimedia Commons",
          sourceUrl: info.descriptionurl || "",
          imageUrl: info.url || "",
        },
      };
    }
  }

  return best;
}

async function saveWebp(input, outputPath) {
  const metadata = await sharp(input).metadata();
  const width = Math.min(MAX_WIDTH, metadata.width || MAX_WIDTH);
  const height = Math.min(MAX_HEIGHT, metadata.height || MAX_HEIGHT);
  const buffer = await sharp(input)
    .rotate()
    .resize({ width, height, fit: "inside", withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY, effort: 6, smartSubsample: true })
    .toBuffer();
  fs.writeFileSync(outputPath, buffer);
  const output = await sharp(buffer).metadata();
  return { width: output.width || 0, height: output.height || 0 };
}

async function main() {
  console.log("JelajahNusantara — low-res culture upgrade");
  console.log("===========================================");

  let content = fs.readFileSync(BUDAYA_FILE, "utf8");
  const entries = readEntries(content);
  const credits = JSON.parse(
    fs.existsSync(CREDITS_FILE) ? fs.readFileSync(CREDITS_FILE, "utf8") : "{}",
  );
  credits.budaya = credits.budaya || {};

  const low = [];
  for (const entry of entries) {
    const file = path.join(ROOT, "public", entry.gambar);
    if (!fs.existsSync(file)) {
      low.push({ entry, width: 0 });
      continue;
    }
    try {
      const meta = await sharp(fs.readFileSync(file)).metadata();
      if ((meta.width || 0) < TARGET_WIDTH) low.push({ entry, width: meta.width || 0 });
    } catch {
      low.push({ entry, width: 0 });
    }
  }

  console.log(`${low.length} entri di bawah ${TARGET_WIDTH}px.\n`);
  let upgraded = 0;

  for (let index = 0; index < low.length; index += 1) {
    const { entry, width: currentWidth } = low[index];
    console.log(
      `[${index + 1}/${low.length}] ${entry.nama} (${entry.daerah}) — ${currentWidth}px`,
    );

    const queries = [
      entry.nama,
      `${entry.nama} ${entry.kategori}`,
      `${entry.nama} ${entry.daerah}`,
    ];
    const candidates = [];

    try {
      const wiki = await fromWikipedia(entry);
      if (wiki) candidates.push(wiki);
    } catch (error) {
      console.log(`      wikipedia gagal: ${error.message}`);
    }
    await sleep(DELAY_MS);

    for (const query of queries) {
      try {
        const found = await fromCommons(query, entry);
        if (found) candidates.push(found);
      } catch (error) {
        console.log(`      commons "${query}" gagal: ${error.message}`);
      }
      await sleep(DELAY_MS);
    }

    const best = candidates
      .filter((candidate) => candidate.width > currentWidth + 200)
      .sort((a, b) => b.score - a.score || b.width - a.width)[0];

    if (!best) {
      console.log("      dilewati: tidak ada kandidat yang lebih besar.");
      continue;
    }

    try {
      const buffer = await download(best.src);
      const targetRelative = `/images/budaya/${entry.slug}.webp`;
      const targetFile = path.join(BUDAYA_DIR, `${entry.slug}.webp`);
      const saved = await saveWebp(buffer, targetFile);

      if (saved.width <= currentWidth) {
        console.log(`      dilewati: hasil ${saved.width}px tidak lebih besar.`);
        continue;
      }

      content = setImagePath(content, entry.slug, targetRelative);
      credits.budaya[entry.slug] = {
        nama: entry.nama,
        daerah: entry.daerah,
        kategori: entry.kategori,
        file: targetRelative,
        ...best.credit,
      };
      upgraded += 1;
      console.log(
        `      ok ${best.width}x${best.height} -> ${saved.width}x${saved.height}`,
      );
    } catch (error) {
      console.log(`      gagal menyimpan: ${error.message}`);
    }
  }

  fs.writeFileSync(BUDAYA_FILE, content, "utf8");
  credits.generatedAt = new Date().toISOString();
  fs.writeFileSync(CREDITS_FILE, JSON.stringify(credits, null, 2), "utf8");

  console.log(`\nSelesai. upgrade=${upgraded} dari ${low.length} entri low-res.`);
}

await main();
