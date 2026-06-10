# Memory Independent Site

This repo contains the first static storefront for the Memory acne patch brand.
It is designed as a fast DTC landing page that can later connect to Shopify,
Stripe Payment Links, or another checkout provider.

## Current scope

- Full responsive sales page in `index.html`
- Product offer sections for three test bundles
- Local cart drawer in `script.js`
- Product, checkout, support, and email-capture settings in `site-config.js`
- Starter support pages: `privacy.html`, `terms.html`, `shipping.html`, `returns.html`, `contact.html`
- Basic SEO/support files: `robots.txt`, `sitemap.xml`, `site.webmanifest`, `assets/favicon.svg`
- Static hosting hardening in `netlify.toml`, plus a branded `404.html`
- Order request fallback: if no checkout link is configured, the cart opens `request-order.html` with the selected kits prefilled
- Dedicated product detail page in `product.html`
- Lightweight analytics event layer documented in `ANALYTICS_SETUP.zh.md`
- Generated placeholder hero asset in `assets/memory-acne-patch-hero.png`
- SEO metadata and starter Product structured data

## Preview

Run a local static server:

```bash
npm run preview
```

Then visit `http://localhost:8000`.

## Checks

Run the static launch checks before deploying:

```bash
npm run check
```

When the final domain changes, update `siteUrl` in `site-config.js` and regenerate SEO files:

```bash
npm run generate:seo
```

When the support email changes, update `supportEmail` in `site-config.js` and regenerate contact links:

```bash
npm run generate:contact
```

To regenerate all config-driven files:

```bash
npm run generate:site
```

## Launch checklist

1. Replace the generated placeholder image with real product photos and packaging renders.
2. Confirm final patch count, sheet count, landed cost, margin, bundle pricing, and shipping threshold.
3. Connect checkout by setting `checkoutUrl` in `site-config.js`, or set per-product `checkoutUrl` values for one-click product links.
4. If formal checkout is not ready, keep `preorderFallbackEnabled: true` and `requestOrderUrl: "request-order.html"` so the cart can collect order requests through a static form.
5. Replace `supportEmail: "hello@memorypatches.com"` in `site-config.js`, then run `npm run generate:contact`.
6. Replace `siteUrl: "https://example.com"` in `site-config.js`, then run `npm run generate:seo`.
7. Have Privacy Policy, Terms, Shipping, Returns, and any subscription terms reviewed before launch.
8. Confirm product claims against final formula and packaging. The current copy assumes a drug-free hydrocolloid patch.
9. Add analytics pixels only after cookie/privacy requirements are decided.
10. Collect real UGC and reviews, then add them without using placeholder testimonials.

## Checkout setup

See `CHECKOUT_SETUP.zh.md` for Stripe Payment Link, Shopify checkout link, and order-request fallback options.

## Analytics setup

See `ANALYTICS_SETUP.zh.md` for add-to-cart, checkout/request-order, and email signup events.

## Deployment and QA

- See `DEPLOYMENT.zh.md` for Netlify and domain setup.
- See `QA_CHECKLIST.zh.md` for desktop/mobile storefront checks.

## Recommended build path

- MVP: keep this static site, add a checkout link, and run paid/organic traffic tests.
- Store phase: move checkout and inventory to Shopify while keeping this front end style.
- Scale phase: add bundles, subscriptions, quiz flow, post-purchase upsells, email/SMS capture, and UGC modules.
