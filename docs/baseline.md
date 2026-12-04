# 工程基线

本文区分新项目的强制工程约定与按需采用的能力。它不替代具体产品的安全、内容或部署要求。

## 基线与理由

| 项目                          | 级别                   | 约定与理由                                                                                                                     |
| ----------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| React 19                      | 必须（新建交互式 Web） | 是组织样本中最常见的前端框架；以组件组织交互界面。纯静态、Worker 原生资源及其他运行时走例外流程。                              |
| TypeScript 6                  | 必须                   | 组织近期项目已采用 TS；模板以 TS 6 稳定版为目标。所有应用 TS 配置启用 `strict: true`。                                         |
| Vite 8                        | 必须                   | 组织近期 React 应用已使用 Vite；开发与静态产物构建配置简单，适合 Pages 和自托管，也可把产物交给 Workers Assets。               |
| TanStack Router               | 有路由时必须           | 使用文件路由、生成式类型路由树；组织近期项目已采用，且与 TanStack Query 可协同。单屏页面不必人为增加多余路由。                 |
| TanStack Query                | 推荐、按需             | 只管理服务端/远程数据缓存、重试和失效；本地交互状态优先使用 React hooks。没有远程数据时不必安装。                              |
| Node.js 24 + npm              | 必须                   | 统一本地、CI 与运行脚本环境。提交 `package-lock.json`，在 `package.json` 固定 `engines` 与 `packageManager`，并提交 `.nvmrc`。 |
| 普通 CSS + `--w-` token       | 必须                   | 共享 CSS 自定义属性作为设计语言唯一接口；不在组件里硬编码颜色。优先复用 token，不再引入第二套颜色/间距体系。                   |
| Vitest                        | 必须                   | 适配 Vite/TS，单元测试在 Node 环境即可验证算法、格式化、主题 token 等逻辑。测试应覆盖实际行为，不为凑数量测试框架本身。        |
| Playwright                    | 按需                   | 用于浏览器 API、键盘可达性、响应式或关键用户流程；不要求每个小型工具都维护完整 E2E 套件。                                      |
| ESLint flat config + Prettier | 必须                   | lint 负责代码规则，Prettier 负责格式；避免仓库各自手工格式化。生成文件可按需排除。                                             |
| React UI 组件                 | 必须遵循设计规范       | 基础组件状态、颜色、主题、locale 与可访问性见 [`design-language.md`](design-language.md)。不允许各项目另造冲突的设计 token。   |

上述版本是模板基线，不代表强制把未迁移项目直接升级。模板使用精确依赖版本与 lockfile；维护者通过 PR 更新稳定版本并运行整套 CI。

## 建议的数据与组件边界

- 页面/路由组织页面级组合；`components/` 放跨页面基础 UI；`lib/` 放无 UI 的可复用逻辑。
- React hooks 管理弹层开关、表单输入等本地状态。服务端数据确有缓存需求时使用 TanStack Query。
- API 函数与 query key 靠近对应 `features/` 或 `lib/`；禁止组件在渲染时散落未经处理的 `fetch`。
- 表单使用显式 label、校验信息和错误关联；状态不能只通过颜色传达。

## 必须的验证顺序

```text
npm ci
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
```

根目录 `.github/workflows/ci.yml` 在 `template/` 执行上述顺序。产品仓库可增加部署前检查，但不得省略其中基础门禁。
