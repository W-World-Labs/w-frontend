# Web 应用模板

React 19 + TypeScript 6 + Vite 8 + TanStack Router 的可运行起点，包含 W-Frontend 设计 token、主题/locale 偏好、基础组件、TanStack Query 小示例和完整质量门禁。

## 开始

使用 Node.js 24（版本见 `.nvmrc`）和 npm：

```bash
nvm use
npm ci
npm run dev
```

## 命令

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
```

页面路由在 `src/routes/`，路由树由 TanStack Router Vite 插件生成。主题和语言属性、色彩对比约束及组件状态见根仓库的 `docs/design-language.md`。
