# Memory 独立站结账接入说明

当前站点的结账入口由 `site-config.js` 控制。没有接正式结账时，购物袋按钮会显示 `Request order`，点击后进入 `request-order.html`，表单会预填商品明细和小计，方便先收预订单或手动发送付款链接。

## 方案 A: Stripe Payment Link

适合最快上线验证，但库存、订单、退款和物流后台会比较分散。

1. 在 Stripe 创建三个 Payment Link：
   - Clear Day Kit
   - Day + Night Duo
   - Clear Skin Stock-Up
2. 把每个链接填到 `site-config.js` 的对应产品：

```js
products: {
  "memory-starter": {
    name: "Clear Day Kit",
    subtitle: "24 patches",
    price: 14,
    checkoutUrl: "https://buy.stripe.com/..."
  }
}
```

3. 如果只想所有套餐去同一个支付页，把链接填到顶层 `checkoutUrl`。

## 方案 B: Shopify Checkout Link

适合正式独立站，推荐后续使用。Shopify 可以统一订单、库存、退款、税费、折扣、物流和客服。

1. 在 Shopify 创建产品和 variants。
2. 创建对应的 checkout/cart permalink，或后续接 Storefront API。
3. 把链接填入 `site-config.js`：

```js
checkoutUrl: "https://your-store.myshopify.com/cart/variant-id:1"
```

如果不同套餐要去不同 Shopify cart permalink，就填每个产品的 `checkoutUrl`。

## 方案 C: 继续预订单

如果还没有支付账户或库存没有到仓，可以先保留：

```js
checkoutUrl: "",
requestOrderUrl: "request-order.html",
preorderFallbackEnabled: true
```

这会让购物袋按钮打开订单请求表单。部署在 Netlify 时，`request-order.html` 里的 `memory-order-request` 表单会进入 Netlify Forms 后台；收到请求后再人工确认库存、运费和付款链接。

如果暂时不用表单，也可以把 `requestOrderUrl` 设为空字符串，站点会回到预填邮件兜底：

```js
requestOrderUrl: ""
```

上线投放前请把 `supportEmail` 换成真实客服邮箱，即使主要收单方式是表单，也需要保留客服入口。

## 必须同步的页面

改结账方式后，同时检查：

- `site-config.js`: 价格、链接、支持邮箱
- `request-order.html`: 表单字段、感谢页跳转、Netlify Forms 提交
- `shipping.html`: 发货时间、免邮门槛
- `returns.html`: 退换货条件
- `privacy.html`: 支付/邮件/广告追踪服务商
- `terms.html`: 订单成立、退款、订阅条款
