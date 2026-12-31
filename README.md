# 哞工具箱（Portal MVP）

轻量、本地运行、免登录的在线小工具官网与精选工具展廊，基于纯前端 Vite + React + TypeScript 构建，并支持静态预渲染（SSG）与 Cloudflare Workers Static Assets 部署。

## 核心特性

- **品牌与信任背书**：展示「轻量、本地运行、免登录的在线小工具」定位与「100% 浏览器本地处理 · 数据不上传 · 零广告」承诺。
- **精选工具展廊**：工具清单维护在 `src/data/tools.ts`（构建期直接打包，无运行时 JSON 请求），涵盖已上线工具与规划中预告卡片，并配有自托管 SVG 预览图。
- **新拟态与跨子域主题同步**：沿用浅灰蓝新拟态视觉与珊瑚橙 `#ff825c` 点缀，默认浅色并支持深浅色切换；通过 `document.cookie`（主域及子域写入共享根域 Cookie，本地 `localhost` 自动退化为当前域 Cookie）与 `localStorage` 同步主题偏好。
- **静态预渲染（SSG）与 SEO**：构建期通过 `scripts/prerender.mjs` 将首屏内容直出到 `dist/index.html`，附带 `canonical`、Open Graph（含 1200×630 自托管 `og-image.png`）与 Twitter Card 元标签。
- **安全响应头与缓存策略**：`public/_headers` 配置严格 CSP（`default-src 'self'`），对 `/assets/*` 启用长期 `immutable` 缓存，对 `/index.html` 与 `/` 设置 `no-cache, must-revalidate`。

## 目录结构

```text
.
├── public/
│   ├── _headers             # 安全响应头（CSP）与静态资源缓存策略
│   ├── favicon.svg          # 站点图标
│   ├── og-image.png         # 1200x630 自托管 Open Graph 分享图
│   └── previews/            # 工具卡片自托管 SVG 预览图
├── scripts/
│   └── prerender.mjs        # 构建期 SSG 预渲染注入脚本
├── src/
│   ├── data/
│   │   ├── tools.ts         # 工具清单与类型校验
│   │   └── tools.test.ts    # 工具数据与资源完整性测试
│   ├── lib/
│   │   ├── theme.ts         # Cookie + localStorage 主题切换与跨子域同步
│   │   └── theme.test.ts    # 主题持久化单元测试
│   ├── App.tsx              # 主站首页视图
│   ├── App.css
│   ├── App.test.tsx         # 预渲染输出断言测试
│   ├── entry-server.tsx     # SSR/SSG 渲染入口
│   ├── index.css            # 浅色 / 深色新拟态主题变量
│   └── main.tsx             # 客户端激活（hydrateRoot / createRoot）
├── index.html
├── package.json
├── pnpm-workspace.yaml
├── vite.config.ts
└── wrangler.jsonc           # Cloudflare Workers Static Assets 配置
```

## 本地开发

要求 Node.js `^20.19.0 || >=22.12.0` 与 `pnpm@12.30.1`。

```bash
pnpm install
pnpm dev
```

## 常用检查

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm preview
```

## 部署到 Cloudflare Workers Static Assets（示例域名 `example.com`）

本项目通过 `wrangler.jsonc`（`assets.directory: "./dist"`）部署为 Cloudflare Workers 静态资源站点：

1. 登录 Cloudflare Dashboard，进入 **Workers & Pages** → **Create** → **Connect to Git** 并关联本仓库。
2. 配置构建命令与部署命令：
   - **Build command**：`pnpm run build`
   - **Deploy command**：`npx wrangler deploy`
   - **Environment variables（可选）**：`NODE_VERSION = 22`
3. 部署成功后，在 Worker 项目的 **Settings** → **Domains & Routes** → **Add** → **Custom Domain** 中绑定主域名（例如 `example.com`）及按需配置子域名（例如 `calendar.example.com`、`water.example.com`）。
4. 等待 SSL/TLS 证书签发为 `Active` 后，即可通过 `https://example.com` 访问，且 `public/_headers` 中的 CSP 与缓存策略会自动生效。
