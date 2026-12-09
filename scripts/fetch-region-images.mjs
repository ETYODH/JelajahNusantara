/**
 * Upgrade region (daerah) cover images to high resolution photos.
 *
 * For each province we look up the lead image of a well-known landmark or
 * destination article on Wikipedia Indonesia (which is almost always a strong,
 * high-resolution photograph), falling back to a Wikimedia Commons search.
 *
 * Usage:
 *   npm run images:regions
 */

import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

sharp.cache(false);

const ROOT = process.cwd();
const DAERAH_FILE = path.join(ROOT, "app", "data", "daerah.ts");
const DAERAH_DIR = path.join(ROOT, "public", "images", "daerah");
const CREDITS_FILE = path.join(ROOT, "public", "images", "credits.json");

const UA =
  "JelajahNusantaraImageFetcher/1.2 (educational Indonesian culture project; contact: arkanafadla82@gmail.com)";
const DELAY_MS = 1100;
const MAX_WIDTH = 1500;
const MAX_HEIGHT = 1900;
const WEBP_QUALITY = 82;
const MIN_WIDTH = 1100;

/** Destination article per province — chosen for iconic, photogenic subjects. */
const QUERIES = {
  aceh: "Masjid Raya Baiturrahman",
  "sumatera-utara": "Danau Toba",
  "sumatera-barat": "Jam Gadang",
  riau: "Istana Siak Sri Indrapura",
  "kepulauan-riau": "Pulau Penyengat",
  jambi: "Candi Muaro Jambi",
  "sumatera-selatan": "Jembatan Ampera",
  "bangka-belitung": "Pulau Belitung",
  bengkulu: "Benteng Marlborough",
  lampung: "Taman Nasional Way Kambas",
  jakarta: "Monumen Nasional",
  "jawa-barat": "Kawah Putih",
  "jawa-tengah": "Borobudur",
  yogyakarta: "Prambanan",
  "jawa-timur": "Gunung Bromo",
  banten: "Taman Nasional Ujung Kulon",
  bali: "Pura Tanah Lot",
  "nusa-tenggara-barat": "Gunung Rinjani",
  "nusa-tenggara-timur": "Taman Nasional Komodo",
  "kalimantan-barat": "Tugu Khatulistiwa",
  "kalimantan-tengah": "Taman Nasional Tanjung Puting",
  "kalimantan-selatan": "Pasar Terapung Lok Baintan",
  "kalimantan-timur": "Kepulauan Derawan",
  "kalimantan-utara": "Taman Nasional Kayan Mentarang",
  "sulawesi-utara": "Taman Nasional Bunaken",
  gorontalo: "Pantai Olele",
  "sulawesi-tengah": "Kepulauan Togean",
  "sulawesi-barat": "Mamasa",
  "sulawesi-selatan": "Tana Toraja",
  "sulawesi-tenggara": "Taman Nasional Wakatobi",
  maluku: "Kepulauan Banda",
  "maluku-utara": "Ternate",
  papua: "Danau Sentani",
  "papua-barat": "Pegunungan Arfak",
  "papua-barat-daya": "Raja Ampat",
  "papua-tengah": "Puncak Jaya",
  "papua-pegunungan": "Lembah Baliem",
  "papua-selatan": "Suku Asmat",
};

/** Extra search terms for provinces whose primary subject is scarce. */
const FALLBACK_QUERIES = {
  gorontalo: ["Pulau Saronde", "Benteng Otanaha", "Danau Limboto", "Pantai Olele"],
};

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

function isBad(value = "") {
  const text = normalize(value);
  return BAD_WORDS.some((word) => text.includes(word));
}

function tokenList(value = "") {
  return normalize(value)
    .split(" ")
    .filter((token) => token.length > 3);
}

function readDaerah(content) {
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
    const pages = Object.values(json.query?.pages || {});
    for (const page of pages) {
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

async function fromWikipedia(query, entry) {
  const url = new URL("https://id.wikipedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("titles", query);
  url.searchParams.set("redirects", "1");
  url.searchParams.set("prop", "pageimages");
  url.searchParams.set("piprop", "name|thumbnail|original");
  url.searchParams.set("pithumbsize", "2000");
  url.searchParams.set("format", "json");

  const json = await fetchJson(url);
  const pages = Object.values(json.query?.pages || {});

  for (const page of pages) {
    if (page.missing !== undefined) continue;
    const name = page.pageimage || "";
    if (isBad(name)) continue;

    const thumb = page.thumbnail;
    const original = page.original;
    const src = thumb?.source || original?.source;
    const width = thumb?.width || original?.width || 0;
    const height = thumb?.height || original?.height || 0;
    if (!src || !width || !height) continue;

    const ratio = width / height;
    if (ratio < 0.5 || ratio > 2.8) continue;

    const credit = (await commonsCredit(name)) || {
      title: page.title,
      creator: "",
      license: "",
      licenseUrl: "",
      source: "Wikipedia Indonesia",
      sourceUrl: `https://id.wikipedia.org/wiki/${encodeURIComponent(
        page.title.replace(/ /g, "_"),
      )}`,
      imageUrl: original?.source || src,
    };

    return {
      src,
      width,
      height,
      credit: { ...credit, title: credit.title || name || entry.nama },
    };
  }

  return null;
}

async function fromCommons(query, entry) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("generator", "search");
  url.searchParams.set("gsrsearch", `filetype:bitmap ${query} Indonesia`);
  url.searchParams.set("gsrnamespace", "6");
  url.searchParams.set("gsrlimit", "20");
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url|size|mime|extmetadata");
  url.searchParams.set("iiurlwidth", "2000");
  url.searchParams.set("format", "json");

  const json = await fetchJson(url);
  const pages = Object.values(json.query?.pages || {});
  let best = null;

  for (const page of pages) {
    const info = page.imageinfo?.[0];
    if (!info || !/image\/(jpeg|png|webp)/.test(info.mime || "")) continue;
    const title = page.title.replace(/^File:/i, "");
    if (isBad(title)) continue;

    const qTokens = tokenList(query);
    const titleNorm = normalize(title);
    const matchRatio = qTokens.length
      ? qTokens.filter((token) => titleNorm.includes(token)).length /
        qTokens.length
      : 1;
    if (matchRatio < 0.5) continue;

    const width = info.width || 0;
    const height = info.height || 0;
    if (width < MIN_WIDTH || !height) continue;
    const ratio = width / height;
    if (ratio < 0.9 || ratio > 2.4) continue;

    const score = width + (ratio >= 1.2 && ratio <= 1.9 ? 400 : 0);
    if (!best || score > best.score) {
      const meta = info.extmetadata || {};
      best = {
        score,
        src: info.thumburl || info.url,
        width,
        height,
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
  console.log("JelajahNusantara — region image upgrade");
  console.log("========================================");

  let content = fs.readFileSync(DAERAH_FILE, "utf8");
  const entries = readDaerah(content);
  const credits = JSON.parse(
    fs.existsSync(CREDITS_FILE) ? fs.readFileSync(CREDITS_FILE, "utf8") : "{}",
  );
  credits.daerah = credits.daerah || {};

  let upgraded = 0;
  let kept = 0;

  const onlyArg = process.argv.find((arg) => arg.startsWith("--only="));
  const only = onlyArg ? new Set(onlyArg.slice("--only=".length).split(",")) : null;

  await fsp.mkdir(DAERAH_DIR, { recursive: true });

  for (let index = 0; index < entries.length; index += 1) {
    if (only && !only.has(entries[index].slug)) continue;
    const entry = entries[index];
    const query = QUERIES[entry.slug] || entry.nama;
    const queryList = [
      query,
      ...(FALLBACK_QUERIES[entry.slug] || []),
    ].filter((value, i, arr) => value && arr.indexOf(value) === i);
    const localFile = path.join(ROOT, "public", entry.gambar);

    let currentWidth = 0;
    if (fs.existsSync(localFile)) {
      try {
        const meta = await sharp(fs.readFileSync(localFile)).metadata();
        currentWidth = meta.width || 0;
      } catch {
        currentWidth = 0;
      }
    }

    console.log(
      `[${index + 1}/${entries.length}] ${entry.nama} — ${query} (lokal ${currentWidth}px)`,
    );

    if (currentWidth >= 1400) {
      console.log("      dilewati: sudah resolusi tinggi.");
      kept += 1;
      continue;
    }

    const candidates = [];

    for (const item of queryList) {
      try {
        const wiki = await fromWikipedia(item, entry);
        if (wiki) candidates.push(wiki);
      } catch (error) {
        console.log(`      wikipedia "${item}" gagal: ${error.message}`);
      }
      await sleep(DELAY_MS);
    }

    for (const item of queryList) {
      try {
        const commons = await fromCommons(item, entry);
        if (commons) candidates.push(commons);
      } catch (error) {
        console.log(`      commons "${item}" gagal: ${error.message}`);
      }
      await sleep(DELAY_MS);
    }

    const eligible = candidates
      .filter((candidate) => candidate.width > currentWidth + 100)
      .sort((a, b) => b.width - a.width || b.score - a.score);

    const found = eligible[0];

    if (!found) {
      console.log("      dilewati: tidak ada kandidat yang lebih baik.");
      kept += 1;
      continue;
    }

    try {
      const buffer = await download(found.src);
      const targetRelative = `/images/daerah/${entry.slug}.webp`;
      const targetFile = path.join(DAERAH_DIR, `${entry.slug}.webp`);
      const saved = await saveWebp(buffer, targetFile);

      content = setImagePath(content, entry.slug, targetRelative);
      credits.daerah[entry.slug] = {
        nama: entry.nama,
        provinsi: entry.provinsi,
        file: targetRelative,
        ...found.credit,
      };
      upgraded += 1;
      console.log(`      ok ${found.width}x${found.height} -> ${saved.width}x${saved.height} ${targetRelative}`);
    } catch (error) {
      console.log(`      gagal menyimpan: ${error.message}`);
      kept += 1;
    }
  }

  fs.writeFileSync(DAERAH_FILE, content, "utf8");
  credits.generatedAt = new Date().toISOString();
  fs.writeFileSync(CREDITS_FILE, JSON.stringify(credits, null, 2), "utf8");

  console.log(`\nSelesai. upgrade=${upgraded}, dipertahankan=${kept}.`);
}

await main();
