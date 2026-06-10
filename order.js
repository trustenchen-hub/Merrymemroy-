const orderConfig = window.MEMORY_STORE_CONFIG || {};

const orderFallbackProducts = {
  "memory-starter": {
    name: "Clear Day Kit",
    subtitle: "24 patches",
    price: 14
  },
  "memory-duo": {
    name: "Day + Night Duo",
    subtitle: "48 patches",
    price: 24
  },
  "memory-stockup": {
    name: "Clear Skin Stock-Up",
    subtitle: "72 patches",
    price: 39
  }
};

const orderProducts = orderConfig.products || orderFallbackProducts;
const orderForm = document.querySelector("[data-order-form]");
const orderSummary = document.querySelector("[data-order-summary]");
const orderSubtotal = document.querySelector("[data-order-subtotal]");
const orderItemsPayload = document.querySelector("[data-order-items]");
const orderMeta = document.querySelector("[data-order-meta]");
const orderEmpty = document.querySelector("[data-order-empty]");

if (orderForm && orderSummary && orderSubtotal) {
  const lines = getRequestedLines();
  const subtotal = getSubtotal(lines);

  orderSummary.value = lines.length
    ? buildOrderSummary(lines)
    : "No Memory kit selected yet.";
  orderSubtotal.value = formatMoney(subtotal);

  if (orderItemsPayload) {
    orderItemsPayload.value = JSON.stringify(
      lines.map(([sku, quantity]) => ({ sku, quantity }))
    );
  }

  if (orderMeta) {
    const itemCount = lines.reduce((sum, [, quantity]) => sum + quantity, 0);
    orderMeta.textContent = lines.length
      ? `${itemCount} item${itemCount === 1 ? "" : "s"} selected`
      : "No kit selected";
  }

  if (orderEmpty) {
    orderEmpty.hidden = lines.length > 0;
  }
}

function getRequestedLines() {
  const params = new URLSearchParams(window.location.search);
  const items = params.get("items");

  if (items) {
    return parseItems(items);
  }

  return Object.entries(readStoredCart()).filter(([sku, quantity]) => {
    return orderProducts[sku] && quantity > 0;
  });
}

function parseItems(items) {
  return items
    .split(",")
    .map((item) => item.split(":"))
    .map(([sku, quantity]) => [sku, Number.parseInt(quantity, 10)])
    .filter(([sku, quantity]) => orderProducts[sku] && quantity > 0);
}

function buildOrderSummary(lines) {
  return lines
    .map(([sku, quantity]) => {
      const product = orderProducts[sku];
      const lineTotal = formatMoney(product.price * quantity);
      return `${product.name} (${product.subtitle}) x ${quantity} - ${lineTotal}`;
    })
    .join("\n");
}

function getSubtotal(lines) {
  const calculatedSubtotal = lines.reduce((sum, [sku, quantity]) => {
    return sum + orderProducts[sku].price * quantity;
  }, 0);
  const requestedSubtotal = Number.parseFloat(
    new URLSearchParams(window.location.search).get("subtotal") || ""
  );

  return Number.isFinite(requestedSubtotal) && requestedSubtotal >= 0
    ? requestedSubtotal
    : calculatedSubtotal;
}

function readStoredCart() {
  try {
    return JSON.parse(localStorage.getItem("memoryCart")) || {};
  } catch {
    return {};
  }
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}
