# 部署目标指引

前端工程基线与部署平台解耦。选择目标时考虑现有 Worker 绑定、路由、域名、运行时能力和运维方式；不要为了统一前端模板迁移后端资源。

## Cloudflare Pages

适合无需自定义 Worker 运行时的静态 SPA。模板 build 输出 `dist/`；Cloudflare Pages 的构建命令为 `npm ci && npm run build`，产物目录 `dist`。正式环境应通过仓库 CI/受控部署流程发布，并配置 SPA history fallback 与安全响应头。图片/文件上传、CSP、缓存等产品策略需单独审查。

## GitHub Pages（w-frontend 展示 demo）

根仓库的 `.github/workflows/pages.yml` 在 `main` push 或手动触发时构建 `template/`，以 Pages artifact 上传并部署到 `https://w-world-labs.github.io/w-frontend/`（默认简体中文，可通过 `?lang=zh-CN` 与 `?lang=en` 直达中英文 demo）。工作流使用 Node 24（读取 `template/.nvmrc`）；仓库 Settings → Pages → Build and deployment 的 Source 必须设为 **GitHub Actions**，并允许 GitHub Actions 运行。自定义 workflow 的结构遵循 [GitHub Pages 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)：构建 job 上传 Pages artifact，部署 job 依赖构建并仅获得 `pages: write` 与 `id-token: write` 所需权限。

仓库项目站点的构建设置 `VITE_BASE_PATH=/w-frontend/`；Vite 使用它重写静态资源 URL，TanStack Router 从 `import.meta.env.BASE_URL` 读取同一个前缀并移除尾部斜线。未设置此环境变量时，模板默认 `base: '/'`，本地开发与根路径部署保持不变。

初始化新项目时，在 Pages build workflow 里将 `VITE_BASE_PATH` 设置为 `/<repository-name>/`（例如 `/my-app/`）；`setup-node` 继续读取项目 `.nvmrc`，上传其 build 输出目录。组织/用户站点、根域名或自托管在域名根路径运行时使用 `/`。应用使用客户端 history 路由时，还需确认目标 Pages 托管提供合适的 SPA fallback；不要假定所有自定义 Pages 路径都支持服务器回退。

## Cloudflare Workers Assets

适合 Worker 需要处理 API、认证、边缘逻辑或既有 Durable Objects 的应用。Vite 仍可生成 `dist/`，Worker 通过 Wrangler Assets 绑定服务静态资源，示意配置：

```jsonc
{
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS",
  },
}
```

Worker 路由、认证边界、SPA fallback、静态资源缓存和 bindings 都由该项目负责。Workers Assets 不是把整个 Worker 部署流程替换成 Pages；须验证 Worker 的 API 路由优先级及本地/生产配置。

## 自托管静态站点

把 `dist/` 部署到现有静态服务器/CDN。对 history 路由配置回退至 `index.html`，启用 HTTPS；带内容哈希的静态资源可长期缓存，HTML 应采用短缓存或 revalidate。后端 API 反向代理与 CSP、安全头由站点运维配置。

## 平台选择

每个产品在自身 README 中记录构建、发布、回滚和环境配置。若应用依赖邮件路由、数据库、Worker binding 等运行时能力，应保留 Worker 目标；简单静态工具可选 Pages 或自托管。部署凭据不得放进模板或提交到仓库。
