import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const orderScript = fs.readFileSync(path.join(root, "order.js"), "utf8");
const configScript = fs.readFileSync(path.join(root, "site-config.js"), "utf8");

const configSandbox = { window: {} };
vm.createContext(configSandbox);
vm.runInContext(configScript, configSandbox, { filename: "site-config.js" });

runScenario({
  name: "URL item params",
  search: "?items=memory-duo:1,memory-starter:2&subtotal=52",
  storedCart: {},
  expectedSummary: [
    "Day + Night Duo (48 patches) x 1 - $24",
    "Clear Day Kit (24 patches) x 2 - $28"
  ].join("\n"),
  expectedSubtotal: "$52",
  expectedMeta: "3 items selected",
  expectedPayload: [
    { sku: "memory-duo", quantity: 1 },
    { sku: "memory-starter", quantity: 2 }
  ],
  expectedEmptyHidden: true
});

runScenario({
  name: "stored cart fallback",
  search: "",
  storedCart: { "memory-stockup": 1 },
  expectedSummary: "Clear Skin Stock-Up (72 patches) x 1 - $39",
  expectedSubtotal: "$39",
  expectedMeta: "1 item selected",
  expectedPayload: [{ sku: "memory-stockup", quantity: 1 }],
  expectedEmptyHidden: true
});

runScenario({
  name: "empty request",
  search: "",
  storedCart: {},
  expectedSummary: "No Memory kit selected yet.",
  expectedSubtotal: "$0",
  expectedMeta: "No kit selected",
  expectedPayload: [],
  expectedEmptyHidden: false
});

console.log("Order request prefill checks passed.");

function runScenario({
  name,
  search,
  storedCart,
  expectedSummary,
  expectedSubtotal,
  expectedMeta,
  expectedPayload,
  expectedEmptyHidden
}) {
  const nodes = createNodes();
  const sandbox = {
    window: {
      MEMORY_STORE_CONFIG: configSandbox.window.MEMORY_STORE_CONFIG,
      location: {
        search
      }
    },
    document: {
      querySelector(selector) {
        return nodes[selector] || null;
      }
    },
    localStorage: {
      getItem(key) {
        return key === "memoryCart" ? JSON.stringify(storedCart) : null;
      }
    },
    Intl,
    JSON,
    Number,
    URLSearchParams
  };

  vm.createContext(sandbox);
  vm.runInContext(orderScript, sandbox, { filename: "order.js" });

  assertEqual(name, "summary", nodes["[data-order-summary]"].value, expectedSummary);
  assertEqual(name, "subtotal", nodes["[data-order-subtotal]"].value, expectedSubtotal);
  assertEqual(name, "meta", nodes["[data-order-meta]"].textContent, expectedMeta);
  assertEqual(
    name,
    "payload",
    JSON.parse(nodes["[data-order-items]"].value),
    expectedPayload
  );
  assertEqual(name, "empty hidden", nodes["[data-order-empty]"].hidden, expectedEmptyHidden);
}

function createNodes() {
  return {
    "[data-order-form]": {},
    "[data-order-summary]": { value: "" },
    "[data-order-subtotal]": { value: "" },
    "[data-order-items]": { value: "" },
    "[data-order-meta]": { textContent: "" },
    "[data-order-empty]": { hidden: false }
  };
}

function assertEqual(scenario, field, actual, expected) {
  const actualJson = JSON.stringify(actual);
  const expectedJson = JSON.stringify(expected);

  if (actualJson !== expectedJson) {
    throw new Error(
      `${scenario} ${field} mismatch: expected ${expectedJson}, received ${actualJson}`
    );
  }
}
