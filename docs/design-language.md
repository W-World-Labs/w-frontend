# W Design 设计语言

W-Frontend 是 W-World-Labs 新项目设计语言的唯一维护源。`template/src/styles/tokens.css` 是可运行的 token 实现；界面组件和页面只消费 `--w-` token，不私自定义冲突的颜色、字体、间距、圆角或动效体系。

我们的方向是**沉静、精确、人文**：用清楚的排版和留白建立层级，以暖中性色作为工作底色，用克制的边界组织内容；蓝色只承担链接、焦点和少量信息提示，主操作优先使用墨色。暗色主题采用独立调校的中性深色层次，不是将浅色简单反转。

## 参考与设计决策

下列公开资料用于观察设计原则，不是可复制的品牌规范；W Design 自行维护名称、token 和组件决策，不使用这些品牌的商标、专属资产或受保护表达，也不暗示任何官方背书。

| 参考 | 我们关注的公开原则 | W Design 的独立决策 |
| --- | --- | --- |
| [OpenAI Brand](https://openai.com/brand/) | 字形比例、字重层次、留白带来的温度与清晰度 | 建立适配中英混排的字体角色和紧凑标题字距；让标题与阅读列有明确尺度 |
| [Cursor Brand](https://cursor.com/brand) | 暖中性色、克制边界、精确阅读列和简洁控制 | 使用暖白、灰褐与墨色作为主色阶；界面以分隔线为主，不铺满装饰卡片 |
| [Material 3 Typography](https://m3.material.io/styles/typography/overview) | display、headline、title、body、label 的语义角色与多语言行高 | 采用适合 W 产品的五级字号和中英独立行高 token，不照搬其命名映射或默认值 |
| [Material 3 Interaction States](https://m3.material.io/foundations/interaction/states/applying-states) | enabled、hover、focus、pressed、disabled 等状态应清楚且有一致反馈 | 统一 140–200ms 状态过渡、键盘焦点环和 reduced-motion 行为；各控件仍按 W token 呈现 |

## 根元素与偏好

HTML 根元素必须声明语言和主题：

```html
<html lang="zh-CN" data-w-theme="light" data-w-locale="zh-CN"></html>
```

- `data-w-theme` 只使用 `light` 或 `dark`；`data-w-locale` 使用 `zh-CN` 或 `en`，并与 `lang` 保持一致。
- 初次访问且没有手动主题偏好时，跟随 `prefers-color-scheme`；用户手动切换后持久化偏好，后续系统变化不覆盖手动选择。
- locale 默认 `zh-CN`；切换语言时同步根元素、可见文案、文档标题并持久化偏好。
- 主题与 locale 由根属性驱动；组件不各自读取系统偏好或维护冲突状态。

## 色彩 token

颜色只能在 token 定义处声明，组件 CSS/JSX 只引用 token。浅色采用暖白底、浅灰褐表面和墨色正文；深色使用独立的炭灰阶。状态色保持低饱和度，同时满足文字对比度要求。

| Token | Light | Dark | 用途 |
| --- | --- | --- | --- |
| `--w-color-canvas` | `#f6f5f1` | `#141615` | 页面底色 |
| `--w-color-surface` | `#fcfbf8` | `#1c1f1c` | 内容表面 |
| `--w-color-surface-muted` | `#eeede7` | `#252926` | 次级区域、控件 hover |
| `--w-color-surface-raised` | `#ffffff` | `#222522` | 浮层、提示内容 |
| `--w-color-border` | `#d8d6cd` | `#393d38` | 细分隔线、控件边界 |
| `--w-color-border-strong` | `#aaa79d` | `#595e57` | 强调边界 |
| `--w-color-text` | `#22231f` | `#f0f0e9` | 正文与标题 |
| `--w-color-muted` | `#5f6059` | `#b7b8ad` | 次要正文、帮助信息 |
| `--w-color-accent` | `#365d70` | `#a7c2cc` | 链接、焦点、少量信息强调 |
| `--w-color-accent-soft` | `#e6eef0` | `#27373b` | 低强调提示背景 |
| `--w-color-action` | `#262724` | `#f0efe8` | 主操作背景 |
| `--w-color-action-hover` | `#3c3d37` | `#d8d8cf` | 主操作 hover |
| `--w-color-action-pressed` | `#4a4b45` | `#c6c7be` | 主操作 pressed |
| `--w-color-on-action` | `#fbfaf7` | `#20221f` | 主操作文字 |
| `--w-color-danger` / `--w-color-danger-soft` | `#a64038` / `#f6e8e5` | `#f1a59c` / `#452d2a` | 错误文字与背景 |
| `--w-color-success` / `--w-color-success-soft` | `#42664b` / `#e9f1e9` | `#a6c5a8` / `#29382c` | 成功状态 |
| `--w-color-warning` / `--w-color-warning-soft` | `#765b2d` / `#f5eedf` | `#e8c68b` / `#413827` | 警告状态 |

正文、次要正文、链接、按钮文字和状态文字在规范列出的背景组合上均需达到 WCAG AA 4.5:1。`template/src/lib/contrast.test.ts` 直接读取两套 CSS token 并计算比值；修改色值时应先验证前景/背景组合，再同步此表。边框不承担正文信息，需有足够的非文本视觉区分，不以边框色代替文字对比度。

## 字体角色与双语排版

```css
--w-font-ui: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
  'Segoe UI', 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif;
--w-font-mono: 'SFMono-Regular', 'Fira Code', Consolas, monospace;
```

| 角色 | Token | 桌面范围 | 用法 |
| --- | --- | --- | --- |
| Display | `--w-font-size-display` | 桌面 48–64px；窄屏 40–48px | 页面主标题，保持窄阅读宽度 |
| Headline | `--w-font-size-headline` | 32–44px | 章节主标题 |
| Title | `--w-font-size-title` | 20px | 面板、产品区域标题 |
| Body | `--w-font-size-body` | 16px | 正文；密集辅助文案可用 14px |
| Label | `--w-font-size-label` | 14px | 表单标签、控件和导航 |
| Caption | `--w-font-size-caption` | 12px | 仅用于短辅助信息 |

字重使用 `--w-font-weight-regular`、`medium`、`semibold`；标题采用轻微负字距，label 适度增加字距。中英混排不能共用未经检查的行高：英文正文默认 1.58、中文正文 1.72；中文标题行高更宽松，且关闭负字距。只在桌面使用较大的 display，窄屏通过 `clamp()` 收敛字号；不依赖外部字体下载才能维持排版。

## 网格、间距与层次

- 内容最大宽度由 `--w-layout-content-max` 控制，连续阅读文本使用 `--w-layout-reading-max` 限宽；桌面采用 12 栏思路组织区域，窄屏自然折为单列。
- 间距以 4px 为基准，`--w-space-1` 至 `--w-space-20` 覆盖 4、8、12、16、20、24、28、32、40、48、56、72、80px。章节上下留白优先使用 `--w-space-section`（72px）。
- 边框宽度、焦点环、图标尺寸、控件高度和表格最小宽度分别使用 `--w-border-width`、`--w-focus-ring-*`、`--w-icon-*`、`--w-control-height` 与 `--w-layout-table-min`。
- 用基线对齐、标题字重和细分隔线建立层次；避免把每段信息都装进有阴影的卡片。
- 按用途选择圆角：控件使用 `sm`/`md`，工作区容器使用 `lg`，小状态标签使用 `pill`。
- 默认不为静态内容加阴影；`--w-shadow-floating` 仅用于 toast、popover 等悬浮内容。

## 基础组件与状态

- **按钮**：墨色主操作、表面次级操作、禁用和 loading。hover、pressed 与 enabled 可区分；loading 禁止重复提交并保留可读文字。
- **输入框**：必须关联 label；hint/error 通过 `aria-describedby` 关联。有效、错误、禁用与 focus 状态都需可辨识；错误同时以文字和 ARIA 呈现。
- **Tabs**：使用 `tablist`、`tab`、`tabpanel` 语义，清楚显示选中态；支持键盘方向键、Home、End。
- **状态标签**：neutral/info/success/warning/danger 均配有文字，颜色不能单独承载状态。
- **表格**：使用真实 `table`、`caption`、`th scope="col"`；窄屏容器内可横向滚动，行 hover 不影响可读性。
- **空状态**：说明为何为空并提供可执行的下一步；不可只留下无动作插图或装饰。
- **卡片/面板**：surface、border、radius 均来自 token；只有真正的工作区或独立内容组才用面板。

## 交互与可访问性

- 有意义的 hover、pressed、focus-visible、disabled 和 loading 状态都需实现。常规反馈使用 `--w-motion-fast`（160ms）至 `--w-motion-base`（190ms），避免无目的的位移和弹跳。
- `prefers-reduced-motion: reduce` 下关闭非必要的滚动、变换和循环动效。
- 普通正文对比度至少 4.5:1；键盘焦点必须可见且不能只靠颜色变化或 hover 表达。
- 所有输入有 label；图标按钮有 accessible name；表格有标题和表头；错误/成功状态有可读的实时反馈。
- 320px 起可用；中英文案均需检查折行和最小内容宽度。

## Token 变更流程

PR 说明视觉问题、所影响的 token、light/dark 对比度与迁移面；同一变更更新本文件、`template/src/styles/tokens.css`、展示页与适用测试。对比度必须由 `contrast.test.ts` 从实际 CSS 值计算。新增语义颜色前先确认现有 token 无法表达；禁止在组件内写入孤立视觉色值或绕开 token 流程。
