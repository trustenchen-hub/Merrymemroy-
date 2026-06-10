# Memory 独立站 QA 清单

每次改页面、价格、结账链接、素材或政策文案后，至少跑这一套检查。

## 自动检查

```bash
npm run check
```

必须通过。warning 可以存在，但要确认是否符合当前阶段。

## 桌面端手动检查

- 首页首屏能看清品牌、产品和主要 CTA。
- 首页第一屏底部能露出下一段内容。
- `Product` 导航能打开产品详情页。
- 产品页图片加载正常。
- 三个套餐都能 `Add to bag`。
- 购物袋数量、商品名、数量加减、小计正确。
- 没有正式 checkout 时，按钮显示 `Request order`。
- `Request order` 会打开 `request-order.html`，并预填商品明细和预估小计。
- 部署到 Netlify 后，测试提交订单请求会进入 `thank-you.html`，且后台 Forms 能看到记录。
- footer 的 Privacy、Terms、Shipping、Returns、Contact 都能打开。
- 不存在明显横向滚动。

## 手机端手动检查

- 首页和产品页没有横向溢出。
- 固定底部购买条不遮挡核心 CTA。
- Bag 数量和顶部购物袋同步。
- 点击底部 Bag 能打开全宽购物袋。
- 购物袋关闭后页面可继续滚动。
- 产品页第一屏底部能露出下一段内容。
- 邮件捕获表单、订单请求表单、按钮文字不挤出容器。

## 内容和合规检查

- 产品 claims 必须匹配最终包装和配方。
- 如果只是 hydrocolloid，不要写治疗、消炎、治愈等医疗承诺。
- 如果添加 salicylic acid、benzoyl peroxide 或其他 active ingredient，要重写 FAQ 和政策文案。
- 真实 UGC 和评论上线前要确认授权。
- Before/after 素材要确认广告平台和合规风险。

## 上线前商业检查

- 价格和 `site-config.js` 一致。
- 包装数量、sheet 数量和文案一致。
- 免邮门槛和 shipping page 一致。
- 退换货规则和客服处理流程一致。
- `site-config.js` 的 support email 可收信，且已运行 `npm run generate:contact`。
- checkout 链接可付款，或订单请求表单可提交。
- `site-config.js` 的 `siteUrl` 已替换为正式域名，并已运行 `npm run generate:seo`。
