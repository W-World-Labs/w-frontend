# W-Frontend

W-Frontend 是 W-World-Labs 新建 Web 前端的统一工程基线、可运行模板与设计语言规范。本仓库统一工程实践，不要求所有产品使用同一部署平台，也不要求把适合原生 HTML/Worker 的项目改造成 React。

## 基线一览

| 范畴                | 统一约定                                                   | 级别         |
| ------------------- | ---------------------------------------------------------- | ------------ |
| 新建交互式 Web 应用 | React 19 + TypeScript 6 + Vite 8                           | 必须         |
| 路由                | TanStack Router 文件路由、类型安全路由树                   | 有路由时必须 |
| 远程数据            | 按需使用 TanStack Query；本地状态使用 React hooks          | 推荐         |
| 运行时              | Node.js 24；npm；提交 `package-lock.json`                  | 必须         |
| TypeScript          | `strict: true`                                             | 必须         |
| 设计语言            | 本仓库的 `--w-` token、组件、主题与 locale 规范            | 必须         |
| 样式                | 普通 CSS + CSS 自定义属性 token                            | 必须         |
| 测试                | Vitest；浏览器关键流程按需使用 Playwright                  | 必须 / 按需  |
| 代码质量            | ESLint flat config + Prettier                              | 必须         |
| CI                  | `npm ci` → lint → format check → typecheck → test → build  | 必须         |
| 部署                | Cloudflare Pages、Workers Assets、自托管静态站点按产品选择 | 不统一平台   |

规范细节见 [`docs/`](docs/)。基线修改需同步更新文档、模板和 CI；过渡期例外按[例外流程](docs/exceptions.md)登记。

## 用模板初始化项目

以下命令适用于 Bash（Linux/macOS）；`my-app` 可替换为新项目目录。在线样例：[设计语言工作台（简体中文）](https://w-frontend.pages.dev/?lang=zh-CN) / [English](https://w-frontend.pages.dev/?lang=en) · [后台管理面板](https://w-frontend.pages.dev/admin) · [系统设置面板](https://w-frontend.pages.dev/settings) · [产品模块库](https://w-frontend.pages.dev/modules)。

```bash
git clone https://github.com/W-World-Labs/w-frontend.git
mkdir -p my-app
cp -a w-frontend/template/. my-app/
cd my-app
nvm use 24
npm ci
npm run dev
```

提交前运行模板的所有检查：

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
```

## 例外与基线变更

- **项目例外**：先确认是否属于[非 React 场景](docs/exceptions.md)，在项目 issue/PR 记录原因、范围、负责人和复查/迁移日期，并由仓库维护者批准。例外不自动成为新基线。
- **基线变更**：提交 PR 说明问题、收益、迁移影响与版本支持范围；同一 PR 更新本 README、对应规范、`template/`、模板锁文件及 CI。涉及 token 或组件的改动还需更新设计规范和对比度测试。

## 文档导航

- [工程基线与选型理由](docs/baseline.md)
- [设计语言规范](docs/design-language.md)
- [应用空间与面板规范](docs/ui-patterns.md)
- [目录与命名约定](docs/project-structure.md)
- [部署目标指引](docs/deployment.md)
- [非 React 例外与变更流程](docs/exceptions.md)
- [现有仓库现状与渐进迁移计划](docs/migration.md)
- [建设目标与 12 大领域模块蓝图](docs/roadmap.md)
