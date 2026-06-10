# Memory 独立站埋点说明

站点现在自带轻量事件层，不依赖第三方脚本。事件会同时发送到：

- `window.dataLayer`
- `gtag("event", ...)`，如果 GA/Google Ads 已加载
- `fbq("trackCustom", ...)`，如果 Meta Pixel 已加载
- `ttq.track(...)`，如果 TikTok Pixel 已加载
- 浏览器自定义事件 `memory:event`

## 当前事件

- `add_to_cart`: 用户点击任意 `Add to bag`
- `open_cart`: 用户打开购物袋
- `checkout_empty_cart`: 空购物袋点击 checkout/request order
- `begin_checkout`: 已配置正式 checkout 链接时触发
- `request_order`: 未配置正式 checkout 时，打开订单请求表单或邮件兜底前触发
- `email_signup`: 用户提交 launch list 邮箱

## 事件 payload

购物袋相关事件包含：

```js
{
  currency: "USD",
  item_count: 2,
  value: 38,
  items: [
    {
      sku: "memory-duo",
      item_name: "Day + Night Duo",
      quantity: 1,
      price: 24
    }
  ]
}
```

## 后续接 TikTok/Meta/GA

1. 在隐私和 cookie 策略确认后加载对应 pixel。
2. 使用现有事件名建 funnel：
   - page view
   - add_to_cart
   - request_order 或 begin_checkout
   - email_signup
3. 如果先用 `request-order.html`，建议在 Netlify 的 `thank-you.html` 页面后续补一个表单提交转化事件。
4. 如果用 Shopify，建议后续把 Shopify checkout complete / purchase 事件接回广告平台。

## 调试

可以在浏览器控制台监听：

```js
window.addEventListener("memory:event", (event) => {
  console.log(event.detail);
});
```

也可以查看：

```js
window.dataLayer
```
