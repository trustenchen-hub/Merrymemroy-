const storeConfig = window.MEMORY_STORE_CONFIG || {};

const fallbackProducts = {
  "memory-starter": {
    name: "Clear Day Kit",
    subtitle: "24 patches",
    price: 14,
    checkoutUrl: ""
  },
  "memory-duo": {
    name: "Day + Night Duo",
    subtitle: "48 patches",
    price: 24,
    checkoutUrl: ""
  },
  "memory-stockup": {
    name: "Clear Skin Stock-Up",
    subtitle: "72 patches",
    price: 39,
    checkoutUrl: ""
  }
};

const CHECKOUT_URL = storeConfig.checkoutUrl || "";
const REQUEST_ORDER_URL = storeConfig.requestOrderUrl || "request-order.html";
const EMAIL_SIGNUP_URL = storeConfig.emailSignupUrl || "";
const SUPPORT_EMAIL = storeConfig.supportEmail || "hello@memorypatches.com";
const PREORDER_FALLBACK_ENABLED = storeConfig.preorderFallbackEnabled !== false;
const products = storeConfig.products || fallbackProducts;
let cart = readCart();

const body = document.body;
const cartDrawer = document.querySelector("[data-cart-drawer]");
const cartPanel = document.querySelector(".cart-panel");
const cartItems = document.querySelector("[data-cart-items]");
const cartEmpty = document.querySelector("[data-cart-empty]");
const cartCounts = document.querySelectorAll("[data-cart-count]");
const cartTotal = document.querySelector("[data-cart-total]");
const checkoutButton = document.querySelector("[data-checkout]");
const cartNote = document.querySelector("[data-cart-note]");
const toast = document.querySelector("[data-toast]");
const signupForm = document.querySelector("[data-signup-form]");

document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
  button.addEventListener("click", () => {
    const sku = button.dataset.sku;
    cart[sku] = (cart[sku] || 0) + 1;
    persistCart();
    renderCart();
    trackEvent("add_to_cart", {
      sku,
      product_name: products[sku].name,
      quantity: cart[sku],
      value: products[sku].price,
      currency: "USD"
    });
    openCart();
    showToast(`${products[sku].name} added to bag.`);
  });
});

document.querySelectorAll("[data-cart-open]").forEach((button) => {
  button.addEventListener("click", () => {
    trackEvent("open_cart", getCartSummary());
    openCart();
  });
});

document.querySelectorAll("[data-cart-close]").forEach((button) => {
  button.addEventListener("click", closeCart);
});

cartDrawer.addEventListener("click", (event) => {
  if (event.target === cartDrawer) {
    closeCart();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
  }
});

checkoutButton.addEventListener("click", () => {
  const lines = getCartLines();

  if (!lines.length) {
    showToast("Add a Memory kit before checkout.");
    trackEvent("checkout_empty_cart", {});
    return;
  }

  const checkoutUrl = getCheckoutUrl(lines);

  if (checkoutUrl) {
    trackEvent("begin_checkout", getCartSummary());
    window.location.href = checkoutUrl;
    return;
  }

  if (PREORDER_FALLBACK_ENABLED) {
    trackEvent("request_order", getCartSummary());
    window.location.href = REQUEST_ORDER_URL
      ? buildRequestOrderUrl(lines)
      : buildPreorderMailto(lines);
    return;
  }

  showToast("Online checkout is opening soon.");
});

if (signupForm) {
  signupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(signupForm);
    const email = String(formData.get("email") || "").trim();

    if (!email) {
      return;
    }

    if (EMAIL_SIGNUP_URL) {
      trackEvent("email_signup", { destination: "signup_url" });
      window.location.href = `${EMAIL_SIGNUP_URL}?email=${encodeURIComponent(email)}`;
      return;
    }

    trackEvent("email_signup", { destination: "mailto" });
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=Memory%20launch%20list&body=Please%20add%20${encodeURIComponent(email)}%20to%20the%20Memory%20launch%20list.`;
  });
}

function openCart() {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartPanel.style.transform = "none";
  body.classList.add("cart-open");
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartPanel.style.transform = "none";
  body.classList.remove("cart-open");
}

function renderCart() {
  const lines = getCartLines();
  const itemCount = lines.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = lines.reduce((sum, [sku, quantity]) => {
    return sum + products[sku].price * quantity;
  }, 0);

  cartCounts.forEach((countNode) => {
    countNode.textContent = itemCount;
  });
  cartTotal.textContent = formatMoney(total);
  cartEmpty.hidden = lines.length > 0;
  cartItems.innerHTML = "";

  lines.forEach(([sku, quantity]) => {
    const product = products[sku];
    const line = document.createElement("article");
    line.className = "cart-line";
    line.innerHTML = `
      <div>
        <h3>${product.name}</h3>
        <p>${product.subtitle}</p>
        <div class="line-controls" aria-label="${product.name} quantity controls">
          <button class="qty-button" type="button" data-decrease="${sku}" aria-label="Decrease ${product.name} quantity">-</button>
          <strong>${quantity}</strong>
          <button class="qty-button" type="button" data-increase="${sku}" aria-label="Increase ${product.name} quantity">+</button>
        </div>
      </div>
      <div class="line-price">${formatMoney(product.price * quantity)}</div>
    `;
    cartItems.append(line);
  });

  cartItems.querySelectorAll("[data-increase]").forEach((button) => {
    button.addEventListener("click", () => {
      cart[button.dataset.increase] += 1;
      persistCart();
      renderCart();
    });
  });

  cartItems.querySelectorAll("[data-decrease]").forEach((button) => {
    button.addEventListener("click", () => {
      const sku = button.dataset.decrease;
      cart[sku] -= 1;
      if (cart[sku] <= 0) {
        delete cart[sku];
      }
      persistCart();
      renderCart();
    });
  });
}

function getCartLines() {
  return Object.entries(cart).filter(([sku, quantity]) => {
    return products[sku] && quantity > 0;
  });
}

function getCheckoutUrl(lines) {
  if (lines.length === 1) {
    const [sku] = lines[0];
    return products[sku].checkoutUrl || CHECKOUT_URL;
  }

  return CHECKOUT_URL;
}

function buildPreorderMailto(lines) {
  const total = lines.reduce((sum, [sku, quantity]) => {
    return sum + products[sku].price * quantity;
  }, 0);
  const itemLines = lines
    .map(([sku, quantity]) => {
      const product = products[sku];
      return `- ${product.name} (${product.subtitle}) x ${quantity}: ${formatMoney(product.price * quantity)}`;
    })
    .join("\n");
  const body = [
    "Hi Memory,",
    "",
    "I would like to place a preorder or receive a checkout link for:",
    itemLines,
    "",
    `Estimated subtotal: ${formatMoney(total)}`,
    "",
    "Name:",
    "Shipping ZIP code:",
    "Questions:"
  ].join("\n");

  return `mailto:${SUPPORT_EMAIL}?subject=Memory%20order%20request&body=${encodeURIComponent(body)}`;
}

function buildRequestOrderUrl(lines) {
  const url = new URL(REQUEST_ORDER_URL, window.location.href);
  const total = lines.reduce((sum, [sku, quantity]) => {
    return sum + products[sku].price * quantity;
  }, 0);
  const items = lines.map(([sku, quantity]) => `${sku}:${quantity}`).join(",");

  url.searchParams.set("items", items);
  url.searchParams.set("subtotal", String(total));
  return url.toString();
}

function getCartSummary() {
  const lines = getCartLines();
  const items = lines.map(([sku, quantity]) => {
    const product = products[sku];
    return {
      sku,
      item_name: product.name,
      quantity,
      price: product.price
    };
  });
  const value = lines.reduce((sum, [sku, quantity]) => {
    return sum + products[sku].price * quantity;
  }, 0);

  return {
    currency: "USD",
    items,
    item_count: lines.reduce((sum, [, quantity]) => sum + quantity, 0),
    value
  };
}

function trackEvent(name, payload) {
  const detail = {
    event: name,
    ...payload
  };

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(detail);

  if (typeof window.gtag === "function") {
    window.gtag("event", name, payload);
  }

  if (typeof window.fbq === "function") {
    window.fbq("trackCustom", name, payload);
  }

  if (window.ttq && typeof window.ttq.track === "function") {
    window.ttq.track(name, payload);
  }

  window.dispatchEvent(new CustomEvent("memory:event", { detail }));
}

function updateCheckoutLabel() {
  if (!checkoutButton) {
    return;
  }

  if (!CHECKOUT_URL && PREORDER_FALLBACK_ENABLED) {
    checkoutButton.textContent = "Request order";
    if (cartNote) {
      cartNote.textContent = REQUEST_ORDER_URL
        ? "A secure order request form will open so we can send your checkout link."
        : "A prefilled email will open so we can send your checkout link.";
    }
    return;
  }

  if (cartNote) {
    cartNote.textContent = "Taxes, shipping, and discounts are calculated at checkout.";
  }
}

function readCart() {
  try {
    return JSON.parse(localStorage.getItem("memoryCart")) || {};
  } catch {
    return {};
  }
}

function persistCart() {
  localStorage.setItem("memoryCart", JSON.stringify(cart));
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

let toastTimeout;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2600);
}

window.MemoryStore = {
  buildRequestOrderUrl,
  buildPreorderMailto,
  getCartSummary,
  getCartLines,
  getCheckoutUrl,
  trackEvent,
  products
};

renderCart();
updateCheckoutLabel();
