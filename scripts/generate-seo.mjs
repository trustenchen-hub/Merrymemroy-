import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const checkOnly = process.argv.includes("--check");

const publicPages = [
  "index.html",
  "product.html",
  "privacy.html",
  "terms.html",
  "shipping.html",
  "returns.html",
  "contact.html"
];

const config = loadConfig();
const siteUrl = normalizeSiteUrl(config.siteUrl || "https://example.com");
const robots = buildRobots(siteUrl);
const sitemap = buildSitemap(siteUrl, publicPages);

if (checkOnly) {
  const mismatches = [];
  checkFile("robots.txt", robots, mismatches);
  checkFile("sitemap.xml", sitemap, mismatches);

  if (mismatches.length) {
    console.error("Generated SEO files are out of sync:");
    for (const mismatch of mismatches) {
      console.error(`- ${mismatch}`);
    }
    console.error("Run `npm run generate:seo` and commit the updated files.");
    process.exit(1);
  }

  console.log("SEO files are in sync.");
} else {
  writeFile("robots.txt", robots);
  writeFile("sitemap.xml", sitemap);
  console.log(`Generated robots.txt and sitemap.xml for ${siteUrl}.`);
}

function loadConfig() {
  const configPath = path.join(root, "site-config.js");
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(configPath, "utf8"), sandbox, {
    filename: "site-config.js"
  });
  return sandbox.window.MEMORY_STORE_CONFIG || {};
}

function normalizeSiteUrl(url) {
  return String(url).replace(/\/+$/, "");
}

function buildRobots(url) {
  return [
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${url}/sitemap.xml`,
    ""
  ].join("\n");
}

function buildSitemap(url, pages) {
  const urls = pages.map((page) => {
    const loc = page === "index.html" ? `${url}/` : `${url}/${page}`;
    return ["  <url>", `    <loc>${escapeXml(loc)}</loc>`, "  </url>"].join("\n");
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    ""
  ].join("\n");
}

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function writeFile(file, content) {
  fs.writeFileSync(path.join(root, file), content);
}

function checkFile(file, expected, mismatches) {
  const actualPath = path.join(root, file);
  if (!fs.existsSync(actualPath)) {
    mismatches.push(`${file} is missing`);
    return;
  }

  const actual = fs.readFileSync(actualPath, "utf8");
  if (actual !== expected) {
    mismatches.push(`${file} does not match site-config.js`);
  }
}
