import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const failures = [];
const warnings = [];

const publicPages = [
  "index.html",
  "product.html",
  "privacy.html",
  "terms.html",
  "shipping.html",
  "returns.html",
  "contact.html"
];

const privateFlowPages = ["request-order.html", "thank-you.html"];
const requiredPages = [...publicPages, ...privateFlowPages, "404.html"];
const requiredFiles = [
  ...requiredPages,
  "styles.css",
  "script.js",
  "order.js",
  "site-config.js",
  "robots.txt",
  "sitemap.xml",
  "site.webmanifest",
  "netlify.toml",
  "assets/favicon.svg",
  "assets/memory-acne-patch-hero.png"
];

for (const file of requiredFiles) {
  if (!exists(file)) {
    fail(`Missing required file: ${file}`);
  }
}

const htmlFiles = listFiles(".").filter((file) => file.endsWith(".html"));
for (const file of htmlFiles) {
  const html = read(file);
  checkLocalReferences(file, html);
  checkBasicHtml(file, html);
}

const config = loadConfig();
checkStoreConfig(config);
checkProductButtons(config);
checkCartScaffold();
checkOrderRequestScaffold();
checkSupportEmailLinks(config);
checkSitemap(config);
checkNetlifyConfig();
checkLaunchPlaceholders(config);

if (warnings.length) {
  console.warn("Warnings:");
  for (const warning of warnings) {
    console.warn(`- ${warning}`);
  }
}

if (failures.length) {
  console.error("Failures:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log(`Site check passed: ${htmlFiles.length} HTML files, ${Object.keys(config.products || {}).length} products.`);

function exists(file) {
  return fs.existsSync(path.join(root, file));
}

function read(file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}

function listFiles(dir) {
  const absolute = path.join(root, dir);
  const entries = fs.readdirSync(absolute, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.name === ".git" || entry.name === "node_modules") {
      continue;
    }

    const relative = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFiles(relative));
    } else {
      files.push(relative.replace(/^\.\//, ""));
    }
  }

  return files;
}

function fail(message) {
  failures.push(message);
}

function warn(message) {
  warnings.push(message);
}

function checkLocalReferences(file, html) {
  const re = /(?:href|src)="([^"#?]+)(?:[#?][^"]*)?"/g;
  let match;

  while ((match = re.exec(html))) {
    const url = match[1];
    if (/^(mailto:|https?:|#)/.test(url)) {
      continue;
    }

    const target = path.resolve(root, path.dirname(file), url);
    if (!fs.existsSync(target)) {
      fail(`${file} references missing local asset: ${url}`);
    }
  }
}

function checkBasicHtml(file, html) {
  if (!html.includes("<!doctype html>")) {
    fail(`${file} is missing doctype`);
  }
  if (!html.includes('<meta name="viewport"')) {
    fail(`${file} is missing viewport meta`);
  }
  if (!html.includes("<title>")) {
    fail(`${file} is missing title`);
  }
  if (!html.includes('href="styles.css"')) {
    fail(`${file} is missing stylesheet link`);
  }
}

function loadConfig() {
  if (!exists("site-config.js")) {
    return {};
  }

  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(read("site-config.js"), sandbox, { filename: "site-config.js" });
  return sandbox.window.MEMORY_STORE_CONFIG || {};
}

function checkStoreConfig(config) {
  if (!config.brandName) {
    fail("site-config.js is missing brandName");
  }
  if (!config.siteUrl) {
    fail("site-config.js is missing siteUrl");
  }
  if (!config.supportEmail) {
    fail("site-config.js is missing supportEmail");
  }
  if (typeof config.freeShippingThreshold !== "number") {
    fail("site-config.js freeShippingThreshold must be a number");
  }

  const products = config.products || {};
  for (const sku of ["memory-starter", "memory-duo", "memory-stockup"]) {
    const product = products[sku];
    if (!product) {
      fail(`site-config.js missing product SKU: ${sku}`);
      continue;
    }
    if (!product.name || !product.subtitle) {
      fail(`Product ${sku} is missing name or subtitle`);
    }
    if (typeof product.price !== "number" || product.price <= 0) {
      fail(`Product ${sku} has invalid price`);
    }
  }
}

function checkProductButtons(config) {
  const productSkus = new Set(Object.keys(config.products || {}));
  const re = /data-sku="([^"]+)"/g;

  for (const file of htmlFiles) {
    const html = read(file);
    let match;
    while ((match = re.exec(html))) {
      const sku = match[1];
      if (!productSkus.has(sku)) {
        fail(`${file} references unknown product SKU: ${sku}`);
      }
    }
  }
}

function checkCartScaffold() {
  for (const file of ["index.html", "product.html"]) {
    const html = read(file);
    for (const token of [
      "data-cart-drawer",
      "data-cart-items",
      "data-cart-empty",
      "data-cart-total",
      "data-checkout",
      "data-cart-note",
      "data-toast",
      "site-config.js",
      "script.js"
    ]) {
      if (!html.includes(token)) {
        fail(`${file} is missing storefront token: ${token}`);
      }
    }
  }
}

function checkOrderRequestScaffold() {
  const requestHtml = read("request-order.html");
  for (const token of [
    'name="memory-order-request"',
    'name="form-name"',
    'data-netlify="true"',
    "data-order-form",
    "data-order-summary",
    "data-order-subtotal",
    "data-order-items",
    "order.js",
    "thank-you.html",
    'name="email"',
    'name="shipping_zip"'
  ]) {
    if (!requestHtml.includes(token)) {
      fail(`request-order.html is missing order request token: ${token}`);
    }
  }

  for (const file of privateFlowPages) {
    const html = read(file);
    if (!html.includes('name="robots" content="noindex, nofollow"')) {
      fail(`${file} must be marked noindex, nofollow`);
    }
  }
}

function checkSupportEmailLinks(config) {
  const supportEmail = config.supportEmail || "";
  if (!supportEmail) {
    return;
  }

  for (const file of ["contact.html", "privacy.html"]) {
    if (!exists(file)) {
      continue;
    }

    const html = read(file);
    const anchors = [...html.matchAll(/<a\b(?=[^>]*data-support-email-link)[\s\S]*?<\/a>/g)].map((match) => match[0]);
    if (!anchors.length) {
      fail(`${file} is missing data-support-email-link anchors`);
      continue;
    }

    for (const anchor of anchors) {
      if (!anchor.includes(`mailto:${supportEmail}`)) {
        fail(`${file} has support email link out of sync with site-config.js`);
      }
      if (anchor.includes("data-support-email-text") && !anchor.includes(`>${supportEmail}</a>`)) {
        fail(`${file} has support email display text out of sync with site-config.js`);
      }
    }
  }
}

function checkSitemap(config) {
  if (!exists("sitemap.xml")) {
    return;
  }

  const siteUrl = String(config.siteUrl || "https://example.com").replace(/\/+$/, "");
  const sitemap = read("sitemap.xml");
  for (const page of publicPages) {
    const expected = page === "index.html" ? `${siteUrl}/` : `${siteUrl}/${page}`;
    if (!sitemap.includes(expected)) {
      fail(`sitemap.xml missing ${page}`);
    }
  }

  if (exists("robots.txt") && !read("robots.txt").includes(`Sitemap: ${siteUrl}/sitemap.xml`)) {
    fail("robots.txt sitemap URL does not match site-config.js siteUrl");
  }
}

function checkNetlifyConfig() {
  if (!exists("netlify.toml")) {
    return;
  }

  const toml = read("netlify.toml");
  for (const token of [
    "[build]",
    'publish = "."',
    "[[headers]]",
    "Content-Security-Policy",
    "[[redirects]]",
    'to = "/404.html"',
    "status = 404"
  ]) {
    if (!toml.includes(token)) {
      fail(`netlify.toml missing token: ${token}`);
    }
  }
}

function checkLaunchPlaceholders(config) {
  const sitemap = exists("sitemap.xml") ? read("sitemap.xml") : "";
  const robots = exists("robots.txt") ? read("robots.txt") : "";
  const allText = listFiles(".")
    .filter((file) => /\.(html|md|js|txt|xml)$/.test(file))
    .map((file) => read(file))
    .join("\n");

  if (config.supportEmail === "hello@memorypatches.com") {
    warn("Support email is still the placeholder hello@memorypatches.com.");
  }
  if (config.siteUrl === "https://example.com" || sitemap.includes("https://example.com") || robots.includes("https://example.com")) {
    warn("siteUrl, robots.txt, or sitemap.xml still uses https://example.com; replace after domain selection and run `npm run generate:seo`.");
  }
  if (allText.includes("placeholder bundles") || allText.includes("Why it converts")) {
    fail("Consumer-facing placeholder/internal copy appears to remain.");
  }
  if (exists("assets/memory-acne-patch-hero.png")) {
    warn("Hero image is still the generated placeholder asset; replace with final product photography before launch.");
  }
}
