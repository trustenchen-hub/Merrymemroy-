# Memory 独立站部署说明

当前项目是纯静态站点，可以部署到 Netlify、Vercel、Cloudflare Pages、GitHub Pages 或任意静态文件服务器。仓库已经包含 `netlify.toml`，所以推荐先用 Netlify 做 MVP。

## 部署前必须跑的检查

```bash
npm run check
```

检查会验证：

- HTML 本地链接和资源是否存在
- 必需页面是否存在
- 购物袋结构是否完整
- 订单请求表单和感谢页是否完整
- `site-config.js` 里的产品 SKU 是否和页面按钮一致
- `sitemap.xml` 是否包含公开页面
- `netlify.toml` 是否包含 build、headers、404 redirect
- Contact / Privacy 页面里的客服邮箱是否和 `site-config.js` 同步

以下 warning 可以在 MVP 阶段存在，但正式上线前必须解决：

- `hello@memorypatches.com` 仍是占位邮箱
- `site-config.js` / `robots.txt` / `sitemap.xml` 仍是占位域名
- `assets/memory-acne-patch-hero.png` 仍是生成占位图

## 本地预览

```bash
npm run preview
```

然后打开：

```text
http://localhost:8000
```

## Netlify 部署

### 方式 A: Netlify 网页后台

1. 把仓库推到 GitHub。
2. Netlify 选择 `Add new site` -> `Import an existing project`。
3. 选择这个仓库。
4. Build command 留空。
5. Publish directory 填 `.`。
6. 部署后检查首页、产品页、政策页、404、购物袋和订单请求表单。

### Netlify Forms

`request-order.html` 使用 Netlify Forms 标记。第一次部署后，在 Netlify 后台打开 Forms，确认能看到 `memory-order-request`。建议用测试订单提交一次，确认会跳到 `thank-you.html`，后台能看到商品明细、邮箱、ZIP code 和备注。

### 方式 B: Netlify CLI

如果已经登录 Netlify CLI：

```bash
npx netlify deploy --dir . --prod
```

## 配置生成

修改 `site-config.js` 后优先运行：

```bash
npm run generate:site
```

这会同步：

- `robots.txt`
- `sitemap.xml`
- Contact / Privacy 页面里的客服邮箱链接

## 域名上线

拿到正式域名后需要同步替换：

- `site-config.js` 里的 `siteUrl`
- 运行 `npm run generate:seo` 自动更新 `robots.txt` 和 `sitemap.xml`
- Netlify custom domain 设置
- Privacy/Terms 里的公司主体和联系方式
- `site-config.js` 的 `supportEmail`，然后运行 `npm run generate:contact`

## 结账上线

正式收款前至少完成一种：

- 在 `site-config.js` 顶层填 `checkoutUrl`
- 给每个产品填单独 `checkoutUrl`
- 保持 `preorderFallbackEnabled: true` 和 `requestOrderUrl: "request-order.html"`，先用 Netlify Forms 收订单请求

配置细节见 `CHECKOUT_SETUP.zh.md`。

## 回滚

纯静态站点的回滚优先用托管平台的 deploy history。不要临时删除页面或手工改线上文件；应回滚到上一个可验证的部署版本。
