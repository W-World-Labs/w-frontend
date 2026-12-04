# 现有仓库现状与渐进迁移

以下盘点基于 `audio-science`、`image-bg-transparent`、`w-id-cloudflare-worker`、`w-mail`、`demo-repository` 的浅克隆快照。它描述迁移建议，不要求立即执行；维护线上产品的兼容性和安全要求优先。

| 仓库                     | 当前前端与门禁                                                                                                                                                    | 与新基线的差距                                                                       | 建议步骤（按触发点渐进）                                                                                                                                                       |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `audio-science`          | React 19 + TS 5.9 + Vite 7；单页，自定义 CSS；Node 测试及可选 Playwright；ESLint；CI Node 24，但 README 写 Node 22.18+；自托管站点/API                            | TS/Vite 低于新模板目标；Node 文档与 CI 不一致；未采用统一 token                      | 先统一 README 与 Node 24；新 UI 逐步用 `--w-` token；依赖维护窗口升级 TS/Vite 并启用模板门禁。单页暂不为形式增加路由，出现真实路由需求时用 TanStack Router。                   |
| `image-bg-transparent`   | React 19 + TS 6 + Vite 8 + TanStack Router；普通 CSS；Vitest；ESLint；Node 22；Pages CI 完整                                                                      | Router/Vite/TS 已贴近基线；TS config 未设 `strict: true`；Node 22；样式 token 未统一 | 先启用 strict 并修复类型问题；迁移 Node CI/说明至 24；保留现有算法与路由，按组件逐步迁移到 token；继续 Pages 部署。                                                            |
| `w-id-cloudflare-worker` | Worker 后端另有 `ui/` React 19 + TS 5.7 + Vite 6 Dashboard；React Router DOM + TanStack Query；Tailwind 3；Worker 根目录有 Vitest，UI 无测试/lint；未发现 Actions | Dashboard 路由与基线不同；UI 版本较旧、门禁缺失、样式非 token；UI 与 Worker 构建分离 | 不动认证/Worker 后端边界；先给 `ui/` 增加 CI 与 lint/格式/测试，再按小批次迁移到 Vite 8、TS 6、TanStack Router 和 token。Tailwind 仅在迁移期间保留，避免一次性重写 Dashboard。 |
| `w-mail`                 | Cloudflare Worker + `public/` 原生 HTML/JS/CSS；TypeScript Worker 严格检查；Node 24 CI 做源检查、类型检查、JS 语法检查和 Worker dry-run                           | 浏览器 UI 不用 React/Vite；没有前端测试/lint；样式尚未接入统一 token                 | 作为 Worker 原生资源例外保留，不重写 UI；在已有页面改动时渐进加入根属性、token、键盘/错误状态；对交互逻辑按风险补轻量测试。                                                    |
| `demo-repository`        | 根目录单 HTML，声明 Primer CSS；无应用构建/TS/测试；CI 只做 HTML 检查                                                                                             | 不是实质应用，无完整前端基线                                                         | 继续作为 GitHub 最小示例；下一次承载真实交互产品时优先从 `template/` 初始化，不必为当前演示强行转换。                                                                          |

盘点还提及的 `w-radar`、`modelgw`、`w-search`、`w-power-twin`、`omnitranslate` 在调研时不可通过当前凭据访问，未据此推断其技术栈。新增可访问仓库后先补充盘点，再调整迁移优先级。

## 建议次序

1. 新项目直接从模板开始，避免继续扩散配置差异。
2. 先补齐已有 UI 缺失的 lint/format/typecheck/测试门禁，尤其是 `w-id` 的 `ui/`。
3. 用小 PR 统一 Node、严格 TS 与依赖版本；避免与产品功能改造混在一起。
4. 逐组件应用 token 和无障碍状态，优先高频公共控件；不做无需求的整站视觉重写。
5. 按实际路由/部署能力决定后续迁移，Worker 原生例外持续保留并定期复查。
