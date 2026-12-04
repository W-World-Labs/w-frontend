# Web 应用模板

React 19 + TypeScript 6 + Vite 8 + TanStack Router 的可运行起点，包含 W Design 设计系统工作台、可交互的本地项目预览、主题/locale 偏好、基础组件和完整质量门禁。模板初始化了 TanStack Query 客户端；仅在接入真实远程数据时添加 query。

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

页面路由在 `src/routes/`，路由树由 TanStack Router Vite 插件生成。主题和语言属性、色彩对比约束见 `docs/design-language.md`，空间与面板规范见 `docs/ui-patterns.md`。Demo 默认展示简体中文，支持通过 `?lang=zh-CN` 或 `?lang=en` 参数直达对应语言页面。项目工作区示例仅保存在当前页面状态中，不代表持久化 API。
