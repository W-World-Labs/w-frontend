# 设计语言规范

本仓库是 W-World-Labs 新项目设计语言的唯一规范源。`template/src/styles/tokens.css` 是可运行 token 实现；新界面直接使用这里定义的 `--w-` 自定义属性。不要在组件、页面或产品仓库中另建冲突的颜色、字体或主题体系。

## 根元素与偏好

HTML 根元素必须声明 locale 与主题：

```html
<html lang="zh-CN" data-w-theme="light" data-w-locale="zh-CN"></html>
```

- `data-w-theme` 只使用 `light` 或 `dark`；`data-w-locale` 使用 `zh-CN` 或 `en`，并与 `lang` 保持一致。
- 初次访问且没有手动主题偏好时，跟随 `prefers-color-scheme`；用户手动切换后持久化偏好，后续系统变化不覆盖手动选择。
- locale 默认 `zh-CN`；用户选择 `en` 时同步更新根元素 `lang`、`data-w-locale` 并持久化。产品字符串需要提供对应文案；完整产品可在此基础上接入合适的消息目录。
- 主题与 locale 应从根属性驱动，组件不各自读取系统偏好或维护冲突的主题状态。

## 色彩 token

浅色基线值如下；暗色覆盖值由本规范定义。颜色只能在 token 定义处声明，组件 CSS/JSX 只引用 token。

| Token                                          | Light                 | Dark                  | 用途                      |
| ---------------------------------------------- | --------------------- | --------------------- | ------------------------- |
| `--w-color-canvas`                             | `#f4f6f8`             | `#10151d`             | 页面底色                  |
| `--w-color-surface`                            | `#ffffff`             | `#171f2a`             | 卡片、输入框、表格容器    |
| `--w-color-surface-muted`                      | `#edf1f5`             | `#222c39`             | 次级区域、hover、禁用背景 |
| `--w-color-border`                             | `#d8e0ea`             | `#39485b`             | 分隔线与控件边界          |
| `--w-color-text`                               | `#17202b`             | `#f2f5f9`             | 正文与标题                |
| `--w-color-muted`                              | `#5b6879`             | `#aeb9c8`             | 次要正文、帮助信息        |
| `--w-color-accent`                             | `#2563eb`             | `#9dc1ff`             | 链接、焦点与主操作        |
| `--w-color-accent-soft`                        | `#dbe8ff`             | `#20365a`             | 信息提示和柔和强调背景    |
| `--w-color-on-accent`                          | `#ffffff`             | `#10243b`             | 主按钮上的文字            |
| `--w-color-danger` / `--w-color-danger-soft`   | `#b42318` / `#fee4e2` | `#ff9b90` / `#4c2625` | 错误文字与背景            |
| `--w-color-success` / `--w-color-success-soft` | `#176b45` / `#e5f5ec` | `#81d5a7` / `#1c3a2c` | 成功状态                  |
| `--w-color-warning` / `--w-color-warning-soft` | `#8a4b00` / `#fff2d7` | `#ffd27a` / `#493516` | 警告状态                  |

正文和次要正文对页面底色、surface、次级区域的对比度不得低于 WCAG AA 4.5:1。状态文字/背景也需满足 4.5:1。当前 token 的实际计算值由 `template/src/lib/contrast.test.ts` 从 CSS 读取并验证；更新颜色时必须同步调整并通过这些断言。浅色 `--w-color-accent` 在 `--w-color-accent-soft` 上不作为文字使用；该组合对比不足，柔和背景上的内容使用 `--w-color-text`。

## 字体与字号

```css
--w-font-ui:
  Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
  "Segoe UI", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif;
--w-font-mono: "SFMono-Regular", "Fira Code", Consolas, monospace;
```

使用 `--w-font-size-xs`（12px）、`sm`（14px）、`md`（16px）、`lg`（18px）、`xl`（20px）、`2xl`（24px）、`3xl`（30px）阶梯。正文默认 16px；辅助信息不得低于 12px。常规正文行高使用 1.5，标题使用紧凑但不拥挤的行高。

## 间距、圆角、阴影与动效

- 间距以 4px 为基本单位：`--w-space-1` 至 `--w-space-12` 覆盖 4、8、12、16、20、24、32、40、48px；组件内部优先使用这些值。
- 圆角使用 `--w-radius-sm`、`md`、`lg`、`xl` 和 `pill`；输入框/按钮用中小圆角，卡片用 `lg`，状态标签用 pill。
- 阴影使用 `--w-shadow-sm`、`md`、`lg`；阴影颜色在 token 中定义，组件不另写阴影色。
- 过渡时长使用 `--w-motion-fast`、`base`、`slow` 和 `--w-motion-easing`；仅用于有意义的状态变化。必须支持 `prefers-reduced-motion`，减少或关闭非必要动画。

## 基础组件及状态

模板提供这些组件/样式示例，产品可在遵守 token 与语义的前提下组合：

- **按钮**：主操作、次级操作与禁用态；hover 有清晰但克制的反馈，键盘焦点使用可见 outline，禁用态不可点击且文字仍清晰。
- **输入框**：必须有可关联的 label；支持帮助文案、`aria-invalid` 错误态、禁用态和可见 focus。错误文案与控件通过 `aria-describedby` 关联。
- **卡片/面板**：以 surface、border、radius、shadow token 构成；标题层级清晰。
- **状态标签**：支持 neutral/info/success/warning/danger；同时显示文字或图标，不以颜色单独表达状态。
- **表格**：使用真实 `table`、`caption`、`th scope="col"`；保证窄屏可横向滚动且行 hover 不影响可读性。
- **提示与空状态**：提示使用语义色及文字；空状态解释原因并给出可执行的下一步。

## 可访问性

- 普通正文对比度至少 4.5:1；键盘 focus-visible 必须有可见焦点环，不能只靠 hover。
- 所有输入有 label；图标按钮有 accessible name；表格有标题与表头；错误状态通过文本和 ARIA 同时可感知。
- 交互目标应易于触控，布局可在窄屏使用；尊重 reduced-motion 设置。

## Token 变更流程

在 PR 中说明视觉问题、受影响 token、light/dark 对比度计算及产品迁移面；修改本文件和 `template/src/styles/tokens.css`，更新 `contrast.test.ts` 覆盖实际 CSS token，并确保 lint、format、typecheck、test、build 全部通过。新语义颜色必须先证明不能由现有 token 表达；禁止组件私有色值绕开此流程。
