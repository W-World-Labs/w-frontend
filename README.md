# W-Frontend

W-Frontend 是 W-World-Labs 新建交互式 Web 应用的统一工程模板（React 19 + TypeScript 6 + Vite 8 + TanStack Router + `--w-` token 体系）。所有工程约束与对比度门禁均由 `template/` 自动化测试与 CI 强制执行。

在线样例：[设计语言（中文）](https://w-frontend.pages.dev/?lang=zh-CN) / [English](https://w-frontend.pages.dev/?lang=en) · [产品模块库（29 套）](https://w-frontend.pages.dev/modules) · [后台面板](https://w-frontend.pages.dev/admin) · [系统设置](https://w-frontend.pages.dev/settings)

## 用模板初始化项目

```bash
git clone https://github.com/W-World-Labs/w-frontend.git
mkdir -p my-app
cp -a w-frontend/template/. my-app/
cd my-app
nvm use 24
npm ci
npm run dev
```

## 质量门禁

```bash
cd template
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
VITE_BASE_PATH=/w-frontend/ npm run build
```
