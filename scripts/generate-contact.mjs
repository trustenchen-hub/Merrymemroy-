import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const checkOnly = process.argv.includes("--check");
const files = ["contact.html", "privacy.html"];
const config = loadConfig();
const supportEmail = config.supportEmail || "hello@memorypatches.com";
const markerRe = /<a\b(?=[^>]*data-support-email-link)[\s\S]*?<\/a>/g;

const updates = [];

for (const file of files) {
  const original = read(file);
  const updated = original.replace(markerRe, (anchor) => updateAnchor(anchor, supportEmail));

  if (updated !== original) {
    updates.push(file);
    if (!checkOnly) {
      write(file, updated);
    }
  }
}

if (checkOnly) {
  if (updates.length) {
    console.error("Support email links are out of sync with site-config.js:");
    for (const file of updates) {
      console.error(`- ${file}`);
    }
    console.error("Run `npm run generate:contact` and commit the updated files.");
    process.exit(1);
  }

  console.log("Support email links are in sync.");
} else {
  console.log(`Synchronized support email links for ${supportEmail}.`);
}

function loadConfig() {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(read("site-config.js"), sandbox, { filename: "site-config.js" });
  return sandbox.window.MEMORY_STORE_CONFIG || {};
}

function read(file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}

function write(file, content) {
  fs.writeFileSync(path.join(root, file), content);
}

function updateAnchor(anchor, email) {
  const subject = getAttribute(anchor, "data-support-subject");
  const href = subject
    ? `mailto:${email}?subject=${encodeURIComponent(subject).replaceAll("%20", "%20")}`
    : `mailto:${email}`;
  let updated = setAttribute(anchor, "href", href);

  if (updated.includes("data-support-email-text")) {
    updated = updated.replace(/>([^<]*)<\/a>$/, `>${email}</a>`);
  }

  return updated;
}

function getAttribute(input, name) {
  const match = input.match(new RegExp(`${name}="([^"]*)"`));
  return match ? match[1] : "";
}

function setAttribute(input, name, value) {
  const escaped = value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  const attrRe = new RegExp(`${name}="[^"]*"`);

  if (attrRe.test(input)) {
    return input.replace(attrRe, `${name}="${escaped}"`);
  }

  return input.replace("<a", `<a ${name}="${escaped}"`);
}
