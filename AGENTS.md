# W-Frontend 仓库约定

- 本仓库以简体中文编写规范；新建交互式 Web 项目遵循 `docs/baseline.md` 与 `template/`。
- 设计语言唯一规范位于 `docs/design-language.md`；组件样式只消费 `--w-` token，不在组件中写死颜色。
- 变更基线、token、主题/locale 契约或组件约定时，必须在同一变更中同步更新文档、模板与适用测试。
- 保留模板中的 `.nvmrc`、`packageManager`、`package-lock.json` 和 Node 引擎约束；依赖变更后重新生成并提交 lockfile。
- `template/src/routeTree.gen.ts` 由 TanStack Router 插件生成，不手动编辑。
- 文档和模板调整完成后，在 `template/` 执行 `npm ci`、lint、format check、typecheck、test、build；根 CI 是合并门禁。
- 现有项目可渐进迁移；非 React 项目按 `docs/exceptions.md` 评估，不为追求统一而重写无交互静态页或 Worker 资源。
