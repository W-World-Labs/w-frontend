# W Design 设计语言

W-Frontend 是 W-World-Labs 新项目设计语言的唯一维护源。`template/src/styles/tokens.css` 是可运行的 token 实现；界面组件和页面只消费 `--w-` token，不私自定义冲突的颜色、字体、间距、圆角或动效体系。

我们的设计方向是**沉静、精确、克制且有建筑感**：通过四级表面景深、透明细边界（Hairline）、精确的双语光学排版和完整的微交互状态建立品质感，拒绝堆砌厚重阴影、滥用高饱和主色和无对齐的程序化拼装 UI。

## 参考原则与独立决策

下列公开资料用于提炼现代高水准产品界面的共性原则，不复制品牌视觉资产，也不暗示任何官方背书。

| 参考 | 关注的公开原则 | W Design 的独立决策 |
| --- | --- | --- |
| [OpenAI Brand](https://openai.com/brand/) | 几何比例、字重克制、充分留白与编辑式排版层级 | 建立适配中英混排的六级字体角色、紧凑标题字距与 42rem 阅读列宽 |
| [Cursor Brand](https://cursor.com/brand) | 暖中性底色、深炭暗色层次、透明细边界与紧凑工作台效率 | 采用 Alabaster 浅色与 Obsidian 深色双中性体系，主操作使用墨色而非蓝海 |
| [Material 3 Typography](https://m3.material.io/styles/typography/overview) | Display / Headline / Title / Body / Label 语义角色与多语言行高适配 | 中英文分别定义行高与字距 token，数据与代码默认启用 `tabular-nums` |
| [Material 3 Interaction States](https://m3.material.io/foundations/interaction/states/applying-states) | enabled / hover / focus / pressed / disabled 状态清晰可辨 | 统一 150–190ms 过渡曲线、微缩放按压反馈、可见焦点环与 reduced-motion 降级 |

## 根元素与主题 / 语言 / 风格契约

```html
<html lang="zh-CN" data-w-theme="light" data-w-locale="zh-CN" data-w-style="default"></html>
```

- `data-w-theme` 仅取 `light` 或 `dark`；`data-w-locale` 取 `zh-CN` 或 `en`，并与 `lang` 保持一致。
- `data-w-style` 取 `default` 或 16 套全局风格预设（`obsidian`、`editorial`、`swiss`、`glass`、`terminal`、`botanical`、`brutalist`、`atelier`、`nordic`、`cyber`、`terracotta`、`blueprint`、`pastel`、`zen`、`quant`、`solarpunk`），通过 `tokens.css` 与 `style-presets.css` 统一驱动全站画布氛围、表面材质、边框粗细、圆角、阴影与字体气质，不再维护孤立的样式对比页面。
- 切换风格时自动进入该风格的标志性明暗极性（未持久化为手动主题），手动切换明暗仍可覆盖并持久保留；通过顶栏全局风格面板或 URL `?style=` 即可实时切换并持久化至 `localStorage`。
- 初次访问且无本地持久化偏好时跟随 `prefers-color-scheme`；手动切换后写入本地存储，系统变化不再覆盖用户选择。
- 切换语言时同步更新根元素属性、可见文案与 `document.title`。

## 色彩体系（90 / 8 / 2 纪律）

界面面积默认遵循 **90% 中性表面、8% 墨色文字与细边界、2% 钴蓝焦点与语义状态色** 的比例。颜色只能在 `tokens.css` 中定义，组件样式禁止写死十六进制色值。

### 1. 四级表面与景深

| 层级 | Token | Light | Dark | 用途 |
| --- | --- | --- | --- | --- |
| Level 0 | `--w-color-canvas` | `#f7f7f5` | `#0b0c0e` | 应用底层画布与全局留白 |
| Level 1 | `--w-color-surface-subtle` | `#f1f1ee` | `#111316` | 侧边轨道、表头、Segmented 轨道、检查器背景 |
| Level 2 | `--w-color-surface` | `#ffffff` | `#15181c` | 主工作区、内容卡片、输入框、表格主体 |
| Level 3 | `--w-color-surface-raised` | `#ffffff` | `#1c2026` | 浮层菜单、对话框、Popover（配合多段阴影） |
| 交互填充 | `--w-color-surface-muted` | `#ecece8` | `#1f2329` | 控件 hover / active 背景与禁用态填充 |

### 2. 文字、边界、操作与语义状态

| Token | Light | Dark | 用途 |
| --- | --- | --- | --- |
| `--w-color-text` | `#141413` | `#f3f4f6` | 标题与主正文 |
| `--w-color-muted` | `#595956` | `#9ca3af` | 次要说明、辅助元数据 |
| `--w-color-border` / `--w-color-border-strong` | `#e3e3de` / `#c9c9c2` | `#262b33` / `#3b424d` | 实体分隔线与强调边界 |
| `--w-color-action` / `--w-color-on-action` | `#141413` / `#fafaf9` | `#f3f4f6` / `#111316` | 墨色主操作按钮与文字 |
| `--w-color-action-hover` / `-pressed` | `#2b2b29` / `#3a3a37` | `#e2e4e8` / `#cfd3da` | 主操作 hover / active 状态 |
| `--w-color-accent` / `--w-color-accent-soft` | `#1d4ed8` / `#eef3ff` | `#8ab4ff` / `#1b2942` | 链接、焦点环、当前选中指示条 |
| `--w-color-success` / `-soft` | `#15693b` / `#edf7f1` | `#86efac` / `#163325` | 成功、已发布状态 |
| `--w-color-warning` / `-soft` | `#8a4b08` / `#fdf6e7` | `#fcd34d` / `#362912` | 警告、评审中状态 |
| `--w-color-danger` / `-soft` | `#b91c1c` / `#fef2f2` | `#fca5a5` / `#3b1c20` | 错误、危险操作状态 |

### 3. 透明细边界、毛玻璃与阴影分级

- **Hairline 边界**：优先使用 `--w-border-hairline` 与 `--w-border-hairline-strong`（基于透明度混合），避免厚重死板的实色灰框。
- **顶部高光**：`--w-surface-highlight` 为深浅色面板提供 1px 顶部微高光，增强空间层次。
- **粘性顶栏毛玻璃**：`--w-surface-glass` 配合 `backdrop-filter: blur(16px) saturate(180%)`。
- **阴影分层**：`--w-shadow-xs`（控件轻抬）、`--w-shadow-sm`（标准面板）、`--w-shadow-md`（工作区窗口）、`--w-shadow-floating`（仅用于浮层与弹框）。

### 4. 自动对比度门禁

`template/src/lib/contrast.test.ts` 直接读取 `tokens.css` 的浅色与暗色块，对全部 27 组前景/背景（共 54 项断言）强制校验 WCAG AA ≥ 4.5:1。修改任何色值前必须先通过该测试。

## 双语排版与光学比例

```css
--w-font-ui: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
  'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC',
  'Microsoft YaHei', sans-serif;
--w-font-mono: 'SFMono-Regular', ui-monospace, 'Fira Code', Menlo, Consolas, monospace;
```

| 角色 | Token | 尺寸 | 英文行高 / 字距 | 中文行高 / 字距 | 用途 |
| --- | --- | --- | --- | --- | --- |
| Display | `--w-font-size-display` | `38–62px` (`clamp`) | `1.06` / `-0.038em` | `1.20` / `-0.015em` | 页面主标题 |
| Headline | `--w-font-size-headline` | `28–40px` (`clamp`) | `1.20` / `-0.022em` | `1.32` / `-0.01em` | 章节主标题 |
| Title | `--w-font-size-title` | `18px` | `1.20` | `1.32` | 面板与检查器标题 |
| Body | `--w-font-size-body` | `16px` | `1.60` | `1.70` | 连续阅读正文（限宽 `42rem`） |
| Label | `--w-font-size-label` | `14px` | `1.35` | `1.35` | 导航、控件、表格单元 |
| Caption | `--w-font-size-caption` | `12px` | `1.35` | `1.35` | 元数据、时间戳、辅助提示 |

- 全局开启 `-webkit-font-smoothing: antialiased` 与 `font-feature-settings: 'cv02', 'cv03', 'cv04', 'cv11'`。
- 标题启用 `text-wrap: balance`，正文启用 `text-wrap: pretty`；表格、计数、代号、时间戳和色值必须启用 `font-variant-numeric: tabular-nums`。

## 基础组件与状态要求

- **Button**：提供 `primary` / `secondary` / `ghost` / `danger` 四种变体与 `sm` (32px) / `md` (38px) / `lg` (44px) 尺寸；内置图标与文字严格同排居中对齐，loading 态不跳高。
- **TextField**：支持标准标签与紧凑工具栏 `hideLabel`（`sr-only` 保留无障碍语义）+ `leadingIcon`；错误态使用 `aria-invalid` 与 `role="alert"`，成功态通过 `text-field--success` 显式标记。
- **Panel**：支持 `default` / `elevated` / `inset` 三种表面层级与右上角 `actions` 插槽。
- **SegmentedControl & TabBar**：均支持完整键盘方向键、`Home`、`End` 导航与清晰的选中态。
- **StatusBadge & Callout**：状态标签带语义指示点与文字，不单独靠颜色传意；Callout 用于局部提示与约束说明。
- **EmptyState & Data Table**：空状态给出原因与下一步操作；数据表格在窄屏通过可聚焦 `region` 支持键盘横向滚动。

空间布局、多栏面板架构、响应式折叠规则与反模式清单见 [应用空间与面板规范](ui-patterns.md)。

## Token 变更流程

1. 在 PR 中说明视觉问题、受影响 token、明暗对比度结果与现有产品迁移面。
2. 同一 PR 同步更新 `docs/design-language.md`、`template/src/styles/tokens.css`、展示页与 `contrast.test.ts`。
3. 跑通 `lint`、`format:check`、`typecheck`、`test` 与根路径 / 子路径 `build`。
