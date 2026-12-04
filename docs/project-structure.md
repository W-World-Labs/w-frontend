# 目录与命名约定

模板把一条完整路由、共享 UI、设计 token、偏好处理与测试放在清晰的边界内。产品可以按领域拆分，但避免按文件类型创建过多空目录。

```text
src/
  components/       # 跨路由基础 UI，PascalCase.tsx
  lib/              # 无 UI 逻辑、偏好、API、测试
  routes/           # TanStack Router 文件路由
    __root.tsx      # 根布局
    index.tsx       # /
  styles/           # tokens.css、global.css、组件样式
  main.tsx          # React 挂载、QueryClient 与 Router
  routeTree.gen.ts  # TanStack Router 自动生成，不手改
public/             # 不经模块打包的静态文件
```

## 命名

- React 组件与文件使用 `PascalCase`；路由文件遵循 TanStack Router 文件路由约定，根布局为 `__root.tsx`，首页为 `index.tsx`。
- hooks 以 `use` 开头；函数、变量、文件夹使用 `camelCase`；常量按语境使用 `camelCase` 或 `UPPER_SNAKE_CASE`，同一模块保持一致。
- 测试文件以被测模块命名并使用 `.test.ts` / `.test.tsx`，与模块同目录或放入相邻 `__tests__/`。
- CSS 类名使用语义化 kebab-case；颜色/字体/间距/圆角等视觉属性引用 `--w-` token。
- 新增路由必须由插件生成路由树，并以 Router 的注册类型获得路径参数类型；不要手动维护重复路由表。

中型应用可按业务添加 `features/<feature>/`，把该领域页面、API、query keys 与私有组件收在一起；只有确实跨领域复用的内容才放 `components/` 或 `lib/`。
