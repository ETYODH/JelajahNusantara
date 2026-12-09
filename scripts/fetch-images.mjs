/**
 * JelajahNusantara image pipeline.
 *
 * - Finds a high resolution, freely licensed image for every culture entry.
 * - Falls back to the original remote thumbnail when no free image is found.
 * - Normalizes every asset to WebP with tidy, slug-based file names.
 * - Rewrites the image paths in the data files and writes a credits manifest.
 *
 * Usage:
 *   npm run images:fetch
 *   npm run images:fetch -- --only=tari-saman,rendang
 */

import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const BUDAYA_FILE = path.join(ROOT, "app", "data", "budaya.ts");
const DAERAH_FILE = path.join(ROOT, "app", "data", "daerah.ts");
const IMAGE_DIR = path.join(ROOT, "public", "images");
const BUDAYA_DIR = path.join(IMAGE_DIR, "budaya");
const DAERAH_DIR = path.join(IMAGE_DIR, "daerah");
const BRAND_DIR = path.join(IMAGE_DIR, "brand");
const CREDITS_FILE = path.join(IMAGE_DIR, "credits.json");
const OLD_BUDAYA_CREDITS = path.join(BUDAYA_DIR, "sumber-gambar.json");
const OLD_DAERAH_CREDITS = path.join(DAERAH_DIR, "sumber-gambar.json");

const UA =
  "JelajahNusantaraImageFetcher/1.1 (educational Indonesian culture project; contact: arkanafadla82@gmail.com)";
const DELAY_MS = 1400;
const MAX_WIDTH = 1500;
const MAX_HEIGHT = 1900;
const WEBP_QUALITY = 80;

const onlyArg = process.argv.find((arg) => arg.startsWith("--only="));
const only = onlyArg
  ? new Set(onlyArg.replace("--only=", "").split(",").map((s) => s.trim()))
  : null;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const normalize = (value = "") =>
  value
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const stripHtml = (value = "") =>
  value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

function readEntries(content) {
  const entries = [];
  const objectRegex = /\{([\s\S]*?)\n\s*\},/g;
  let match;
  while ((match = objectRegex.exec(content)) !== null) {
    const block = match[1];
    const value = (key) =>
      block.match(new RegExp(`${key}:\\s*"([^"]+)"`))?.[1];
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
      headers: {
        "User-Agent": UA,
        Accept: "application/json",
      },
    });

    if (response.status === 429) {
      const wait = 15000 * (attempt + 1);
      console.log(`      rate limited, menunggu ${wait / 1000}s...`);
      await sleep(wait);
      if (attempt >= 4) throw new Error("Rate limited");
      return fetchJson(url, attempt + 1);
    }

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    if (attempt >= 2) throw error;
    await sleep(2500 * (attempt + 1));
    return fetchJson(url, attempt + 1);
  }
}

async function download(url) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": UA,
          Accept: "image/*",
        },
        redirect: "follow",
      });
      if (response.status === 429) {
        await sleep(12000 * (attempt + 1));
        continue;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.length < 4_000) throw new Error("File terlalu kecil");
      return buffer;
    } catch (error) {
      if (attempt === 3) throw error;
      await sleep(1500 * (attempt + 1));
    }
  }
  throw new Error("Gagal mengunduh gambar");
}

const BAD_TITLE_WORDS = [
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
  "svg",
  "icon",
  "coat of arms",
  "pdf",
  "tugu",
  "monumen",
  "kampung",
  "sekolah",
  "sd ",
  "smp ",
  "sma ",
  "kantor",
  "gedung",
  "prasasti",
  "makam",
  "rangkaian",
  "rangkain",
  "dekorasi",
  "buket",
  "cover",
  "poster",
];

function tokenList(value) {
  return normalize(value)
    .split(" ")
    .filter((token) => token.length > 2);
}

function scoreCandidate(title, width, height, item) {
  if (!width || !height) return -1;
  const ratio = width / height;
  if (ratio < 0.45 || ratio > 3.2) return -1;

  const normalizedTitle = normalize(title.replace(/^file:/i, ""));
  if (BAD_TITLE_WORDS.some((word) => normalizedTitle.includes(word))) {
    return -1;
  }

  const fullName = normalize(item.nama);
  const tokens = tokenList(item.nama);
  const matched = tokens.filter((token) => normalizedTitle.includes(token));
  const ratioName = tokens.length ? matched.length / tokens.length : 0;
  const exact = normalizedTitle.includes(fullName);

  if (!exact && ratioName < 0.75) return -1;

  let score = 0;
  if (exact) score += 70;
  if (normalizedTitle.startsWith(fullName)) score += 12;
  score += Math.round(ratioName * 30);

  if (normDaerah(item.daerah).some((token) => normalizedTitle.includes(token))) {
    score += 8;
  }

  if (width >= 2200) score += 14;
  else if (width >= 1500) score += 10;
  else if (width >= 1000) score += 6;
  else if (width >= 700) score += 2;

  if (ratio >= 0.66 && ratio <= 1.9) score += 6;
  if (normalize(title).includes("drawing") || normalize(title).includes("painting")) {
    score -= 12;
  }

  return score;
}

function normDaerah(value) {
  return tokenList(value).filter((token) => token.length > 3);
}

async function searchCommons(item) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("generator", "search");
  url.searchParams.set("gsrsearch", `filetype:bitmap ${item.nama} ${item.daerah}`);
  url.searchParams.set("gsrnamespace", "6");
  url.searchParams.set("gsrlimit", "12");
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url|size|mime|extmetadata");
  url.searchParams.set("iiurlwidth", "1600");
  url.searchParams.set("format", "json");

  const json = await fetchJson(url);
  const pages = Object.values(json.query?.pages || {});
  let best = null;

  for (const page of pages) {
    const info = page.imageinfo?.[0];
    if (!info || !/image\/(jpeg|png|webp)/.test(info.mime || "")) continue;

    const score = scoreCandidate(page.title, info.width, info.height, item);
    if (score < 0) continue;

    const meta = info.extmetadata || {};
    const candidate = {
      title: page.title.replace(/^File:/i, ""),
      width: info.width,
      height: info.height,
      score,
      url: info.thumburl || info.url,
      sourceUrl: info.descriptionurl || null,
      source: "Wikimedia Commons",
      creator: stripHtml(meta.Artist?.value || ""),
      license: stripHtml(meta.LicenseShortName?.value || ""),
      licenseUrl: meta.LicenseUrl?.value || "",
      imageUrl: info.url,
    };

    if (
      !best ||
      candidate.score > best.score ||
      (candidate.score === best.score && candidate.width > best.width)
    ) {
      best = candidate;
    }
  }

  return best;
}

async function searchWikipedia(item) {
  const url = new URL("https://id.wikipedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("generator", "search");
  url.searchParams.set("gsrsearch", item.nama);
  url.searchParams.set("gsrlimit", "5");
  url.searchParams.set("prop", "pageimages");
  url.searchParams.set("piprop", "thumbnail|original");
  url.searchParams.set("pithumbsize", "1600");
  url.searchParams.set("format", "json");

  const json = await fetchJson(url);
  const pages = Object.values(json.query?.pages || {});
  const fullName = normalize(item.nama);
  const tokens = tokenList(item.nama);
  let best = null;

  for (const page of pages) {
    const title = normalize(page.title);
    const matched = tokens.filter((token) => title.includes(token)).length;
    const ratio = tokens.length ? matched / tokens.length : 0;
    if (!title.includes(fullName) && ratio < 0.8) continue;
    if (BAD_TITLE_WORDS.some((word) => title.includes(word))) continue;

    const src = page.thumbnail?.source || page.original?.source;
    if (!src) continue;

    const width = page.thumbnail?.width || page.original?.width || 0;
    const height = page.thumbnail?.height || page.original?.height || 0;
    if (!width || !height) continue;
    const ar = width / height;
    if (ar < 0.45 || ar > 3.2) continue;

    const candidate = {
      title: page.title,
      width,
      height,
      score: 60 + Math.round(ratio * 20),
      url: src,
      sourceUrl: `https://id.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`,
      source: "Wikipedia Indonesia",
      creator: "",
      license: "",
      licenseUrl: "",
      imageUrl: src,
    };

    if (!best || candidate.width > best.width) best = candidate;
  }

  return best;
}

async function saveWebp(input, outputPath, { allowUpscale = false } = {}) {
  const metadata = await sharp(input).metadata();
  const sourceWidth = metadata.width || 0;
  const sourceHeight = metadata.height || 0;

  const maxWidth = allowUpscale
    ? Math.min(MAX_WIDTH, Math.max(sourceWidth, Math.min(1100, sourceWidth * 2)))
    : Math.min(MAX_WIDTH, sourceWidth);
  const maxHeight = allowUpscale
    ? Math.min(MAX_HEIGHT, Math.max(sourceHeight, Math.min(1500, sourceHeight * 2)))
    : Math.min(MAX_HEIGHT, sourceHeight);

  let pipeline = sharp(input)
    .rotate()
    .resize({
      width: Math.round(maxWidth),
      height: Math.round(maxHeight),
      fit: "inside",
      withoutEnlargement: !allowUpscale,
    });

  if (allowUpscale && sourceWidth < 1100) {
    pipeline = pipeline.sharpen({ sigma: 0.7, m1: 0.6, m2: 0.4 });
  }

  await pipeline
    .webp({ quality: WEBP_QUALITY, effort: 6, smartSubsample: true })
    .toFile(outputPath);

  const output = await fsp.stat(outputPath);
  return {
    width: Math.round(maxWidth),
    height: Math.round(maxHeight),
    size: output.size,
  };
}

function loadOldCredits(file) {
  const byFile = new Map();
  const bySlug = new Map();
  if (!fs.existsSync(file)) return { byFile, bySlug };

  try {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const [key, value] of Object.entries(data)) {
      if (key.includes(".")) byFile.set(key, value);
      else bySlug.set(key, value);
    }
  } catch {
    // ignore broken legacy file
  }
  return { byFile, bySlug };
}

function legacyCredit(entry, legacy) {
  const file = path.basename(entry.gambar);
  const credit = legacy.bySlug.get(entry.slug) || legacy.byFile.get(file);
  if (!credit) return null;
  return {
    title: credit.title || "",
    creator: credit.creator || "",
    license: credit.license
      ? `${credit.license}${credit.licenseVersion ? ` ${credit.licenseVersion}` : ""}`
      : "",
    licenseUrl: credit.licenseUrl || "",
    source: credit.source ? titleCase(credit.source) : "Sumber lama",
    sourceUrl: credit.sourceUrl || "",
    imageUrl: credit.imageUrl || "",
  };
}

function titleCase(value) {
  if (value.toLowerCase() === "wikimedia") return "Wikimedia Commons";
  if (value.toLowerCase() === "openverse") return "Openverse";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

async function processBudaya() {
  let content = fs.readFileSync(BUDAYA_FILE, "utf8");
  const entries = readEntries(content);
  if (!entries.length) throw new Error("Data budaya tidak ditemukan.");

  const legacy = loadOldCredits(OLD_BUDAYA_CREDITS);
  const credits = {};
  let downloaded = 0;
  let replaced = 0;
  let kept = 0;
  let fallback = 0;

  const selected = only
    ? entries.filter((entry) => only.has(entry.slug))
    : entries;

  console.log(`\nBudaya: ${selected.length} entri akan diproses.\n`);

  for (let index = 0; index < selected.length; index += 1) {
    const entry = selected[index];
    const targetRelative = `/images/budaya/${entry.slug}.webp`;
    const targetFile = path.join(BUDAYA_DIR, `${entry.slug}.webp`);
    const localSource = !/^https?:/.test(entry.gambar)
      ? path.join(ROOT, "public", entry.gambar)
      : null;

    console.log(
      `[${index + 1}/${selected.length}] ${entry.nama} (${entry.daerah})`,
    );

    let source = null;
    let chosenCredit = null;
    let mode = "";

    if (localSource && fs.existsSync(localSource)) {
      const meta = await sharp(localSource).metadata();
      if ((meta.width || 0) >= 1000) {
        source = localSource;
        chosenCredit = legacyCredit(entry, legacy);
        mode = "lokal";
      }
    }

    if (!source) {
      try {
        const found = await searchCommons(entry);
        if (found) {
          source = found.url;
          chosenCredit = {
            title: found.title,
            creator: found.creator,
            license: found.license,
            licenseUrl: found.licenseUrl,
            source: found.source,
            sourceUrl: found.sourceUrl,
            imageUrl: found.imageUrl,
          };
          mode = "commons";
        }
      } catch (error) {
        console.log(`      commons gagal: ${error.message}`);
      }
      await sleep(DELAY_MS);
    }

    if (!source) {
      try {
        const found = await searchWikipedia(entry);
        if (found) {
          source = found.url;
          chosenCredit = {
            title: found.title,
            creator: found.creator,
            license: found.license,
            licenseUrl: found.licenseUrl,
            source: found.source,
            sourceUrl: found.sourceUrl,
            imageUrl: found.imageUrl,
          };
          mode = "wikipedia";
        }
      } catch (error) {
        console.log(`      wikipedia gagal: ${error.message}`);
      }
      await sleep(DELAY_MS);
    }

    if (!source && /^https?:/.test(entry.gambar)) {
      source = entry.gambar;
      chosenCredit = {
        title: entry.nama,
        creator: "",
        license: "",
        licenseUrl: "",
        source: "Google Images (arsip lokal)",
        sourceUrl: entry.gambar,
        imageUrl: entry.gambar,
      };
      mode = "fallback";
      fallback += 1;
    }

    if (!source && localSource && fs.existsSync(localSource)) {
      source = localSource;
      chosenCredit = legacyCredit(entry, legacy);
      mode = "lokal";
    }

    if (!source) {
      console.log("      dilewati: tidak ada sumber gambar.");
      kept += 1;
      continue;
    }

    try {
      let buffer = null;
      let input = source;

      if (/^https?:/.test(source)) {
        buffer = await download(source);
        input = buffer;
      }

      await saveWebp(input, targetFile, {
        allowUpscale: mode === "fallback",
      });

      content = setImagePath(content, entry.slug, targetRelative);
      credits[entry.slug] = {
        nama: entry.nama,
        daerah: entry.daerah,
        kategori: entry.kategori,
        file: targetRelative,
        title: chosenCredit?.title || entry.nama,
        creator: chosenCredit?.creator || "",
        license: chosenCredit?.license || "",
        licenseUrl: chosenCredit?.licenseUrl || "",
        source: chosenCredit?.source || "",
        sourceUrl: chosenCredit?.sourceUrl || "",
        imageUrl: chosenCredit?.imageUrl || "",
      };

      if (mode === "commons" || mode === "wikipedia") replaced += 1;
      else if (mode === "fallback") downloaded += 1;
      else kept += 1;

      console.log(`      ${mode} -> ${targetRelative}`);
    } catch (error) {
      console.log(`      gagal menyimpan: ${error.message}`);
      kept += 1;
    }
  }

  fs.writeFileSync(BUDAYA_FILE, content, "utf8");
  console.log(
    `\nBudaya selesai. komisi=${replaced}, fallback=${fallback}, lokal=${kept}`,
  );
  return { credits, replaced, fallback, kept };
}

async function processDaerah() {
  let content = fs.readFileSync(DAERAH_FILE, "utf8");
  const entries = [];
  const objectRegex = /\{([\s\S]*?)\n\s*\},/g;
  let match;
  while ((match = objectRegex.exec(content)) !== null) {
    const block = match[1];
    const value = (key) => block.match(new RegExp(`${key}:\\s*"([^"]+)"`))?.[1];
    const entry = {
      nama: value("nama"),
      slug: value("slug"),
      provinsi: value("provinsi"),
      gambar: value("gambar"),
    };
    if (entry.nama && entry.slug && entry.gambar) entries.push(entry);
  }

  const legacy = loadOldCredits(OLD_DAERAH_CREDITS);
  const credits = {};

  console.log(`\nDaerah: ${entries.length} entri akan dioptimalkan.\n`);

  for (const entry of entries) {
    const targetRelative = `/images/daerah/${entry.slug}.webp`;
    const targetFile = path.join(DAERAH_DIR, `${entry.slug}.webp`);
    const localSource = path.join(ROOT, "public", entry.gambar);

    if (!fs.existsSync(localSource)) {
      console.log(`   ${entry.nama}: file tidak ditemukan, dilewati.`);
      continue;
    }

    await saveWebp(localSource, targetFile);
    content = setImagePath(content, entry.slug, targetRelative);

    const old = legacyCredit(entry, legacy);
    credits[entry.slug] = {
      nama: entry.nama,
      provinsi: entry.provinsi,
      file: targetRelative,
      title: old?.title || entry.nama,
      creator: old?.creator || "",
      license: old?.license || "",
      licenseUrl: old?.licenseUrl || "",
      source: old?.source || "",
      sourceUrl: old?.sourceUrl || "",
      imageUrl: old?.imageUrl || "",
    };
    console.log(`   ${entry.nama} -> ${targetRelative}`);
  }

  fs.writeFileSync(DAERAH_FILE, content, "utf8");
  return credits;
}

async function optimizeBrand() {
  const assets = {};
  const logoSource = path.join(IMAGE_DIR, "hero", "logo jelajah nusantara.png");
  const logoTarget = path.join(BRAND_DIR, "logo-jelajah-nusantara.webp");

  await fsp.mkdir(BRAND_DIR, { recursive: true });

  if (fs.existsSync(logoSource)) {
    await sharp(logoSource)
      .resize({ width: 720, height: 720, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 86, effort: 6 })
      .toFile(logoTarget);
    assets.logo = {
      nama: "Logo JelajahNusantara",
      file: "/images/brand/logo-jelajah-nusantara.webp",
      title: "Logo JelajahNusantara",
      creator: "",
      license: "",
      licenseUrl: "",
      source: "Aset proyek",
      sourceUrl: "",
      imageUrl: "",
    };
  }

  const foreground = path.join(IMAGE_DIR, "budaya", "tari-sigeh-penguten.webp");
  const ogTarget = path.join(IMAGE_DIR, "og-image.jpg");

  if (fs.existsSync(foreground)) {
    const width = 1200;
    const height = 630;
    const overlay = Buffer.from(`
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#0b2a22" stop-opacity="0.97"/>
            <stop offset="0.55" stop-color="#0b2a22" stop-opacity="0.78"/>
            <stop offset="1" stop-color="#0b2a22" stop-opacity="0.25"/>
          </linearGradient>
        </defs>
        <rect width="${width}" height="${height}" fill="url(#fade)"/>
        <rect x="64" y="70" width="54" height="2" fill="#dca85f"/>
        <text x="64" y="124" font-family="Georgia, serif" font-size="30" fill="#e8c9a1" letter-spacing="6">JELAJAH NUSANTARA</text>
        <text x="64" y="300" font-family="Georgia, serif" font-size="84" fill="#f8f2e7">Jelajahi budaya</text>
        <text x="64" y="392" font-family="Georgia, serif" font-size="84" font-style="italic" fill="#dca85f">Indonesia.</text>
        <text x="64" y="478" font-family="Arial, sans-serif" font-size="25" fill="#f8f2e7" opacity="0.72">264 budaya · 38 provinsi · 15 kategori</text>
        <circle cx="1060" cy="540" r="118" fill="none" stroke="#dca85f" stroke-opacity="0.5"/>
        <circle cx="1060" cy="540" r="92" fill="none" stroke="#f8f2e7" stroke-opacity="0.2"/>
      </svg>
    `);

    await sharp(foreground)
      .resize(width, height, { fit: "cover", position: "centre" })
      .composite([{ input: overlay, top: 0, left: 0 }])
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(ogTarget);

    assets.og = {
      nama: "Gambar pratinjau media sosial",
      file: "/images/og-image.jpg",
      title: "JelajahNusantara — Jelajahi Budaya Indonesia",
      creator: "",
      license: "",
      licenseUrl: "",
      source: "Aset proyek",
      sourceUrl: "",
      imageUrl: "",
    };
  }

  return assets;
}

async function cleanup() {
  for (const dir of [BUDAYA_DIR, DAERAH_DIR]) {
    const files = await fsp.readdir(dir);
    for (const file of files) {
      if (file.endsWith(".webp") || file.endsWith(".json")) continue;
      if (!/\.(jpe?g|png|gif|webp)$/i.test(file)) continue;
      await fsp.unlink(path.join(dir, file));
    }
  }

  const heroDir = path.join(IMAGE_DIR, "hero");
  if (fs.existsSync(heroDir)) {
    for (const file of await fsp.readdir(heroDir)) {
      await fsp.unlink(path.join(heroDir, file));
    }
    await fsp.rmdir(heroDir).catch(() => {});
  }

  for (const legacy of [OLD_BUDAYA_CREDITS, OLD_DAERAH_CREDITS]) {
    if (fs.existsSync(legacy)) await fsp.unlink(legacy);
  }
}

async function main() {
  console.log("JelajahNusantara — image pipeline");
  console.log("==================================");

  const budayaCredits = await processBudaya();
  const daerahCredits = only ? {} : await processDaerah();
  const assets = only ? {} : await optimizeBrand();

  let existing = { budaya: {}, daerah: {}, aset: {} };
  if (fs.existsSync(CREDITS_FILE)) {
    try {
      existing = JSON.parse(fs.readFileSync(CREDITS_FILE, "utf8"));
    } catch {
      existing = { budaya: {}, daerah: {}, aset: {} };
    }
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    note:
      "Kredit gambar budaya dan daerah. Sebagian gambar berasal dari Wikimedia Commons/Wikipedia dengan lisensi terbuka. Gambar tanpa lisensi tercatat digunakan untuk keperluan edukasi.",
    budaya: { ...existing.budaya, ...budayaCredits.credits },
    daerah: { ...existing.daerah, ...daerahCredits },
    aset: { ...existing.aset, ...assets },
  };

  fs.writeFileSync(CREDITS_FILE, JSON.stringify(manifest, null, 2), "utf8");

  if (!only) await cleanup();

  console.log(`\nSelesai. Kredit ditulis ke ${path.relative(ROOT, CREDITS_FILE)}.`);
}

await main();
