# 模板项目约定

- 使用简体中文维护项目说明；新用户文案须同时提供 `zh-CN` 与 `en`。
- 样式颜色、字体、间距、圆角、阴影和动效只使用 `src/styles/tokens.css` 中的 `--w-` token；不要在组件中写死颜色。
- 主题/locale 通过根元素 `data-w-theme`、`data-w-locale` 和 `lang` 管理，偏好行为遵循 W-Frontend 设计规范。
- `src/routeTree.gen.ts` 是生成文件，不手动编辑；页面路由放入 `src/routes/`。
- 新行为添加针对实际行为的 Vitest 测试；颜色 token 需满足设计规范中列出的对比度门槛。
- 提交前运行 lint、format check、typecheck、test 和 build；锁文件必须与 manifest 同步。
