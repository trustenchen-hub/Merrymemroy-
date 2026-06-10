# Memory 痘痘贴独立站上线计划

这个仓库现在是 Memory 独立站的静态 MVP。目标是先用低成本页面验证转化，再接正式结账、域名、履约和投放数据。

## 建议路线

1. **MVP 验证**
   - 保留当前静态站，替换真实产品图、包装图、价格和支持邮箱。
   - 用 `site-config.js` 接 Stripe Payment Link、Shopify checkout link，或单品 checkout URL。
   - 用 TikTok、Instagram Reels、UGC 视频和 TKShop 流量测试三个套餐的点击和加购。

2. **正式店铺**
   - 推荐 Shopify 做订单、库存、税费、物流、折扣码和客服后台。
   - 当前页面可以继续做品牌首页，也可以迁移成 Shopify theme。
   - 结账优先用 Shopify，避免后期订单、退款、库存分散。

3. **规模化**
- 加订阅补货、组合包、post-purchase upsell、邮件/SMS 自动化。
- 加真实 UGC、达人 quote、before/after 合规素材和 FAQ。
- 加 Meta/TikTok/Google pixels，并按 Privacy Policy 更新 cookie/追踪披露。

## 现在必须确认的商业参数

- 最终品牌域名
- 产品正式名称和包装视觉
- 每包 patch 数量、尺寸、材质和配方
- 是否只是 hydrocolloid，是否含任何 active ingredient
- COGS、头程、仓储、履约、支付手续费后的毛利
- Starter / Duo / Stock-up 三个价格是否成立
- 免邮门槛和退换货政策
- 客服邮箱、公司主体、发货地

## 结账策略

- **当前 fallback:** 如果 `site-config.js` 里还没有 `checkoutUrl`，购物袋会显示 `Request order`，点击后打开带商品明细和小计的订单请求表单。
- **最快收款:** Stripe Payment Link。适合验证，但库存和订单管理会分散。
- **正式独立站:** Shopify checkout/cart permalink。适合订单、库存、税费、折扣、退款、物流和客服统一管理。
- 具体配置见 `CHECKOUT_SETUP.zh.md`。

## 站点文件对应关系

- `index.html`: 主销售页
- `site-config.js`: 产品价格、结账链接、支持邮箱、邮件名单入口
- `product.html`: 产品详情页和套餐选择
- `request-order.html`: 没有正式 checkout 时的订单请求表单
- `thank-you.html`: 订单请求提交后的感谢页
- `CHECKOUT_SETUP.zh.md`: Stripe、Shopify 和预订单 fallback 配置说明
- `ANALYTICS_SETUP.zh.md`: 加购、结账/预订单、邮件名单等事件说明
- `privacy.html`: 隐私政策初稿
- `terms.html`: 服务条款初稿
- `shipping.html`: 物流政策初稿
- `returns.html`: 退换货政策初稿
- `contact.html`: 客服、达人、批发入口
- `README.md`: 技术预览和上线检查
- `DEPLOYMENT.zh.md`: Netlify、域名、回滚和部署流程
- `QA_CHECKLIST.zh.md`: 桌面端、手机端、内容合规和商业检查清单
- `netlify.toml`: Netlify 静态托管、安全 header 和 404 配置
- `404.html`: 品牌化错误页

## 上线前检查

- 替换 `assets/memory-acne-patch-hero.png` 为真实产品图或正式渲染图。
- 替换 `site-config.js` 里的 `supportEmail`，再运行 `npm run generate:contact`。
- 替换 `site-config.js` 里的 `siteUrl`，再运行 `npm run generate:seo`。
- 在 `site-config.js` 设置 `checkoutUrl` 或每个产品的 `checkoutUrl`。
- 如果正式 checkout 未接好，部署后测试 `request-order.html` 是否能提交到 Netlify Forms。
- 每次上线前运行 `npm run check`。
- 请法律/合规确认政策页和产品 claims。
- 用手机端检查首屏、加购、购物袋、结账链接、政策页和联系链接。

## 首轮测试指标

- 首屏 CTA 点击率
- 套餐区点击率
- 加购率
- Checkout / request order click rate
- Starter vs Duo vs Stock-up 选择比例
- 客服问题类型
- UGC 视频来源与转化差异
