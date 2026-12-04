import type { Locale, Theme } from './preferences';
import type {
  ProjectDescription,
  ProjectNameError,
  ProjectStatus,
  ProjectUpdated,
  ProjectView,
} from './workspace';

export type TypographyRole =
  'display' | 'headline' | 'title' | 'body' | 'label' | 'caption';

export type ComponentTab = 'standard' | 'compact' | 'quiet';
export type ColorGroupId = 'surfaces' | 'ink' | 'action' | 'semantic';

export type ShowcaseCopy = {
  navigationLabel: string;
  navigation: {
    workspace: string;
    surfaces: string;
    typography: string;
    color: string;
    components: string;
  };
  themeSwitchTo: string;
  themeNames: Record<Theme, string>;
  hero: {
    eyebrow: string;
    titleFirst: string;
    titleSecond: string;
    description: string;
    primaryAction: string;
    secondaryAction: string;
    pillars: {
      surfaces: { label: string; value: string };
      contrast: { label: string; value: string };
      stack: { label: string; value: string };
    };
  };
  workspace: {
    eyebrow: string;
    title: string;
    description: string;
    currentSpace: string;
    spaceName: string;
    spacePlan: string;
    newProject: string;
    closeForm: string;
    projectViews: string;
    views: Record<ProjectView, string>;
    searchLabel: string;
    searchPlaceholder: string;
    createTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    nameHint: string;
    createSubmit: string;
    creating: string;
    cancel: string;
    createdNotice: string;
    selectedProject: string;
    statusLabel: string;
    updatedLabel: string;
    codeLabel: string;
    starAction: string;
    unstarAction: string;
    cycleStatusAction: string;
    previewNoteTitle: string;
    previewNote: string;
    localBadge: string;
    emptyTitle: string;
    emptyDescription: string;
    resetFilters: string;
    sampleNames: Record<Exclude<ProjectDescription, 'local'>, string>;
    descriptions: Record<ProjectDescription, string>;
    statuses: Record<ProjectStatus, string>;
    updated: Record<ProjectUpdated, string>;
    errors: Record<ProjectNameError, string>;
  };
  surfaces: {
    eyebrow: string;
    title: string;
    description: string;
    tiers: {
      canvas: { name: string; token: string; role: string };
      subtle: { name: string; token: string; role: string };
      surface: { name: string; token: string; role: string };
      raised: { name: string; token: string; role: string };
    };
    rulesTitle: string;
    rules: readonly string[];
  };
  typography: {
    eyebrow: string;
    title: string;
    description: string;
    roles: Record<
      TypographyRole,
      { label: string; token: string; spec: string; sample: string }
    >;
  };
  color: {
    eyebrow: string;
    title: string;
    description: string;
    groups: Record<ColorGroupId, { title: string; subtitle: string }>;
    copyAction: string;
    copied: string;
    copyUnavailable: string;
    contrastNote: string;
  };
  components: {
    eyebrow: string;
    title: string;
    description: string;
    buttonsTitle: string;
    buttonsNote: string;
    primaryButton: string;
    secondaryButton: string;
    ghostButton: string;
    dangerButton: string;
    disabledButton: string;
    loadingButton: string;
    loadingToggleOn: string;
    loadingToggleOff: string;
    sizesLabel: string;
    fieldTitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailHint: string;
    emailError: string;
    emailSuccess: string;
    validateEmail: string;
    disabledFieldLabel: string;
    disabledFieldValue: string;
    tabsTitle: string;
    tabsLabel: string;
    segmentedTitle: string;
    segmentedLabel: string;
    tabs: Record<ComponentTab, string>;
    tabDetails: Record<ComponentTab, { title: string; description: string }>;
    badgesTitle: string;
    badgeLabels: {
      neutral: string;
      info: string;
      success: string;
      warning: string;
      danger: string;
    };
    calloutTitle: string;
    calloutInfoTitle: string;
    calloutInfoBody: string;
    calloutSuccessTitle: string;
    calloutSuccessBody: string;
    tableTitle: string;
    tableScrollLabel: string;
    tableCaption: string;
    tableColumns: {
      surface: string;
      token: string;
      state: string;
      role: string;
    };
    tableRows: {
      header: { surface: string; token: string; state: string; role: string };
      workspace: {
        surface: string;
        token: string;
        state: string;
        role: string;
      };
      inspector: {
        surface: string;
        token: string;
        state: string;
        role: string;
      };
      popover: { surface: string; token: string; state: string; role: string };
    };
    emptyTitle: string;
    emptyHeading: string;
    emptyDescription: string;
    emptyAction: string;
  };
  footer: {
    note: string;
    top: string;
  };
};

export const messages: Record<Locale, ShowcaseCopy> = {
  'zh-CN': {
    navigationLabel: '主导航',
    navigation: {
      workspace: '工作区',
      surfaces: '空间层次',
      typography: '排版',
      color: '色彩',
      components: '组件',
    },
    themeSwitchTo: '切换到',
    themeNames: { light: '浅色', dark: '深色' },
    hero: {
      eyebrow: 'W-World-Labs · 设计语言 v1',
      titleFirst: '克制的界面。',
      titleSecond: '清晰的决策。',
      description:
        '面向桌面与 Web 应用的统一设计语言：以四级表面层次、精确双语排版和完整交互状态，为每个 W 产品提供一致的高水准起点。',
      primaryAction: '体验工作区',
      secondaryAction: '查看空间规范',
      pillars: {
        surfaces: { label: '表面层级', value: '4 级景深 + 透明细边界' },
        contrast: { label: '可访问性', value: 'WCAG AA ≥ 4.5:1 自动校验' },
        stack: { label: '工程基线', value: 'React 19 · TS 6 · Vite 8' },
      },
    },
    workspace: {
      eyebrow: '实时工作台',
      title: '三栏空间工作区',
      description:
        '左侧导航轨道、中间工具栏与列表、右侧属性检查器——完整演示表面层次、控件同基线对齐与即时交互状态。',
      currentSpace: '当前空间',
      spaceName: 'W Studio',
      spacePlan: '统一基线 · 本地沙盒',
      newProject: '新建项目',
      closeForm: '收起表单',
      projectViews: '项目视图',
      views: { all: '全部项目', recent: '最近更新', starred: '已收藏' },
      searchLabel: '搜索项目',
      searchPlaceholder: '按名称或代号筛选…',
      createTitle: '新建项目',
      nameLabel: '项目名称',
      namePlaceholder: '例如：W Console',
      nameHint: '2 至 48 个字符，自动校验重名与 Unicode 长度。',
      createSubmit: '创建项目',
      creating: '正在创建…',
      cancel: '取消',
      createdNotice: '已创建并选中项目：',
      selectedProject: '属性检查器',
      statusLabel: '当前状态',
      updatedLabel: '最近更新',
      codeLabel: '项目代号',
      starAction: '加入收藏',
      unstarAction: '取消收藏',
      cycleStatusAction: '流转状态',
      previewNoteTitle: '本地交互沙盒',
      previewNote:
        '所有新建、收藏和状态变更仅保存在当前页面内存，刷新后恢复默认。',
      localBadge: '内存状态',
      emptyTitle: '没有匹配的项目',
      emptyDescription: '当前筛选或搜索词没有结果，可清空条件恢复完整列表。',
      resetFilters: '恢复全部项目',
      sampleNames: {
        design: 'W 设计系统',
        portal: '客户门户',
        notes: '现场笔记',
      },
      descriptions: {
        design: '颜色 token、双语排版与空间面板规范源',
        portal: '面向外部用户的自助门户与文档站点',
        notes: '研发实验记录、评审纪要与原型归档',
        local: '在当前工作区沙盒中新建的本地示例项目',
      },
      statuses: { active: '进行中', review: '评审中', draft: '草稿' },
      updated: {
        justNow: '刚刚',
        today: '今天 10:20',
        yesterday: '昨天 18:45',
      },
      errors: {
        required: '请输入项目名称。',
        tooShort: '项目名称至少需要 2 个字符。',
        tooLong: '项目名称不能超过 48 个字符。',
        duplicate: '列表中已存在同名项目。',
      },
    },
    surfaces: {
      eyebrow: '01 / 空间架构',
      title: '四级表面与空间层次',
      description:
        '不依赖厚重阴影或花哨渐变，通过相邻表面的明度差、透明细边界（Hairline）与暗色顶部微高光建立清晰景深。',
      tiers: {
        canvas: {
          name: 'Level 0 · Canvas',
          token: '--w-color-canvas',
          role: '应用底层画布，承载全局留白与主框架。',
        },
        subtle: {
          name: 'Level 1 · Subtle Chrome',
          token: '--w-color-surface-subtle',
          role: '侧边轨道、表头、Segmented 轨道等辅助承载层。',
        },
        surface: {
          name: 'Level 2 · Primary Surface',
          token: '--w-color-surface',
          role: '主工作区、内容卡片、输入框与表格主体。',
        },
        raised: {
          name: 'Level 3 · Raised / Floating',
          token: '--w-color-surface-raised',
          role: '浮层菜单、对话框与提示，配合多段轻阴影。',
        },
      },
      rulesTitle: '面板与布局纪律',
      rules: [
        '同一行工具栏控件必须保持同一中心基线；紧凑搜索框使用无障碍隐藏标签加前置图标。',
        '桌面端采用「侧栏轨道 + 主画布 + 右侧检查器」分栏；低于 960px 自动折叠为单列流。',
        '暗色模式采用独立调校的深炭中性阶与顶部 1px 微高光，不直接反转浅色值。',
      ],
    },
    typography: {
      eyebrow: '02 / 双语排版',
      title: '双语排版与光学比例',
      description:
        '按阅读任务划分六级语义角色；中英文独立配置行高与字距，数据列与代码值默认启用等宽数字（tabular-nums）。',
      roles: {
        display: {
          label: 'Display',
          token: '--w-font-size-display',
          spec: '38–62 px · 500 · 1.20',
          sample: '克制而精准的界面系统',
        },
        headline: {
          label: 'Headline',
          token: '--w-font-size-headline',
          spec: '28–40 px · 500 · 1.32',
          sample: '用空间与比例建立层级',
        },
        title: {
          label: 'Title',
          token: '--w-font-size-title',
          spec: '18 px · 600 · 1.32',
          sample: '工作区设置与检查器面板',
        },
        body: {
          label: 'Body',
          token: '--w-font-size-body',
          spec: '16 px · 400 · 1.70',
          sample:
            '正文行宽控制在 42rem 以内，确保长段说明在宽屏与窄屏下都保持轻松稳定的扫视节奏。',
        },
        label: {
          label: 'Label',
          token: '--w-font-size-label',
          spec: '14 px · 500 · 1.35',
          sample: '导航项 · 表单标签 · 工具栏操作',
        },
        caption: {
          label: 'Caption',
          token: '--w-font-size-caption',
          spec: '12 px · 400 · tabular-nums',
          sample: '2026-12-04 10:20 · WCAG AA ≥ 4.5:1',
        },
      },
    },
    color: {
      eyebrow: '03 / 色彩体系',
      title: '90 / 8 / 2 色彩纪律',
      description:
        '90% 暖白或深炭中性表面、8% 墨色主操作与细边界、2% 克制的钴蓝焦点与语义状态色。点击任意色卡可立即复制当前主题色值。',
      groups: {
        surfaces: { title: '表面与层级', subtitle: '构建页面景深与容器区分' },
        ink: { title: '文字与边界', subtitle: '稳定对比度与克制分隔线' },
        action: { title: '操作与强调', subtitle: '墨色主操作与钴蓝焦点环' },
        semantic: { title: '语义状态', subtitle: '低干扰但清晰的状态反馈' },
      },
      copyAction: '复制',
      copied: '已复制',
      copyUnavailable: '复制失败',
      contrastNote:
        '以上全部前景/背景组合均由 contrast.test.ts 实时读取 tokens.css 并通过 4.5:1 校验。',
    },
    components: {
      eyebrow: '04 / 组件与状态',
      title: '基础组件与完整状态',
      description:
        '每个交互控件都完整定义 enabled、hover、pressed、focus-visible、disabled 与 loading 状态，过渡控制在 150–190ms。',
      buttonsTitle: '按钮变体与状态',
      buttonsNote:
        '墨色主按钮用于页面唯一主路径；次级、幽灵与危险按钮按语义分层。',
      primaryButton: '主要操作',
      secondaryButton: '次级操作',
      ghostButton: '幽灵操作',
      dangerButton: '危险操作',
      disabledButton: '不可用',
      loadingButton: '保存中…',
      loadingToggleOn: '查看加载态',
      loadingToggleOff: '恢复常态',
      sizesLabel: '尺寸阶梯：sm (32px) · md (38px) · lg (44px)',
      fieldTitle: '输入框与实时校验',
      emailLabel: '工作邮箱',
      emailPlaceholder: 'name@company.com',
      emailHint: '提交空值或非法域名（如 name@example..com）可触发错误态。',
      emailError: '请输入有效的邮箱地址。',
      emailSuccess: '邮箱格式有效。',
      validateEmail: '校验格式',
      disabledFieldLabel: '只读环境标识',
      disabledFieldValue: 'w-world-labs / production',
      tabsTitle: '导航 Tabs 与分段控件',
      tabsLabel: '布局密度选项',
      segmentedTitle: 'Segmented Control（方向键可切换）',
      segmentedLabel: '内容密度',
      tabs: { standard: '标准密度', compact: '紧凑工作台', quiet: '阅读视图' },
      tabDetails: {
        standard: {
          title: '标准密度（默认）',
          description: '38px 控件高度与 16px 内边距，适合多数配置页与控制台。',
        },
        compact: {
          title: '紧凑工作台',
          description: '32px 控件高度与紧致行高，适合高信息密度列表与检查器。',
        },
        quiet: {
          title: '阅读视图',
          description: '收窄阅读列宽并放大章节留白，用于文档与长文评审。',
        },
      },
      badgesTitle: '状态标签与语义提示',
      badgeLabels: {
        neutral: '草稿',
        info: '已同步',
        success: '已发布',
        warning: '待评审',
        danger: '需处理',
      },
      calloutTitle: 'Callout 提示条',
      calloutInfoTitle: '统一 Token 约束',
      calloutInfoBody:
        '所有组件禁止写死十六进制色值，确保明暗主题与对比度自动一致。',
      calloutSuccessTitle: '门禁自动验证',
      calloutSuccessBody:
        '54 项对比度断言随每次提交运行，防止视觉改动破坏可访问性。',
      tableTitle: '数据表格（窄屏支持键盘横向滚动）',
      tableScrollLabel: '水平滚动空间层级表',
      tableCaption: '常见面板表面、对应 Token 与推荐状态反馈',
      tableColumns: {
        surface: '界面区域',
        token: '表面 Token',
        state: '状态',
        role: '设计规范要点',
      },
      tableRows: {
        header: {
          surface: '粘性顶栏',
          token: '--w-surface-glass',
          state: '已发布',
          role: '60px 高度，毛玻璃背景与底部透明细边界',
        },
        workspace: {
          surface: '主工作区',
          token: '--w-color-surface',
          state: '已发布',
          role: '主内容容器，工具栏与列表基线严格对齐',
        },
        inspector: {
          surface: '右侧检查器',
          token: '--w-color-surface-subtle',
          state: '待评审',
          role: '固定 280px 宽度，展示等宽数字属性与快捷操作',
        },
        popover: {
          surface: '悬浮菜单 / 弹层',
          token: '--w-color-surface-raised',
          state: '已同步',
          role: '仅对浮层使用 --w-shadow-floating 多段阴影',
        },
      },
      emptyTitle: '空状态模式',
      emptyHeading: '还没有归档记录',
      emptyDescription: '空状态应说明当前为何为空，并提供明确的下一步主操作。',
      emptyAction: '前往新建项目',
    },
    footer: {
      note: 'W-Frontend · W-World-Labs 统一前端工程与设计语言基线',
      top: '返回顶部',
    },
  },
  en: {
    navigationLabel: 'Primary navigation',
    navigation: {
      workspace: 'Workspace',
      surfaces: 'Surfaces',
      typography: 'Typography',
      color: 'Color',
      components: 'Components',
    },
    themeSwitchTo: 'Switch to',
    themeNames: { light: 'Light', dark: 'Dark' },
    hero: {
      eyebrow: 'W-World-Labs · Design Language v1',
      titleFirst: 'Quiet interfaces.',
      titleSecond: 'Clear decisions.',
      description:
        'A unified design language for W web products—built on four surface tiers, bilingual optical typography, and disciplined interaction states.',
      primaryAction: 'Explore workspace',
      secondaryAction: 'Surface architecture',
      pillars: {
        surfaces: {
          label: 'Surface system',
          value: '4 tiers + hairline borders',
        },
        contrast: { label: 'Accessibility', value: 'WCAG AA ≥ 4.5:1 verified' },
        stack: { label: 'Baseline stack', value: 'React 19 · TS 6 · Vite 8' },
      },
    },
    workspace: {
      eyebrow: 'LIVE WORKBENCH',
      title: 'Three-pane spatial workspace',
      description:
        'Navigation rail, aligned toolbar and list canvas, and a structured property inspector—demonstrating real application ergonomics.',
      currentSpace: 'Workspace',
      spaceName: 'W Studio',
      spacePlan: 'Baseline · Local sandbox',
      newProject: 'New project',
      closeForm: 'Close form',
      projectViews: 'Project views',
      views: { all: 'All projects', recent: 'Recent', starred: 'Starred' },
      searchLabel: 'Search projects',
      searchPlaceholder: 'Filter by name or code…',
      createTitle: 'Create project',
      nameLabel: 'Project name',
      namePlaceholder: 'e.g. W Console',
      nameHint:
        '2 to 48 characters; validates duplicates and Unicode code points.',
      createSubmit: 'Create project',
      creating: 'Creating…',
      cancel: 'Cancel',
      createdNotice: 'Created and selected:',
      selectedProject: 'Inspector',
      statusLabel: 'Status',
      updatedLabel: 'Updated',
      codeLabel: 'Project code',
      starAction: 'Star project',
      unstarAction: 'Remove star',
      cycleStatusAction: 'Cycle status',
      previewNoteTitle: 'Local interactive sandbox',
      previewNote:
        'Created projects, stars, and status changes live in page memory and reset on reload.',
      localBadge: 'In-memory',
      emptyTitle: 'No matching projects',
      emptyDescription:
        'Nothing matches the current view or filter. Reset filters to restore the full list.',
      resetFilters: 'Reset filters',
      sampleNames: {
        design: 'W Design System',
        portal: 'Customer Portal',
        notes: 'Field Notes',
      },
      descriptions: {
        design:
          'Color tokens, bilingual typography, and spatial panel guidelines',
        portal: 'Customer-facing self-service portal and documentation site',
        notes: 'Research logs, design reviews, and prototype archives',
        local: 'Local project created inside this workspace sandbox',
      },
      statuses: { active: 'Active', review: 'In review', draft: 'Draft' },
      updated: {
        justNow: 'Just now',
        today: 'Today 10:20',
        yesterday: 'Yesterday 18:45',
      },
      errors: {
        required: 'Enter a project name.',
        tooShort: 'Use at least 2 characters.',
        tooLong: 'Use 48 characters or fewer.',
        duplicate: 'A project with this name already exists.',
      },
    },
    surfaces: {
      eyebrow: '01 / SPATIAL ARCHITECTURE',
      title: 'Four-tier surface hierarchy',
      description:
        'Depth comes from subtle tonal separation, translucent hairline borders, and delicate top highlights—never heavy drop-shadow clutter.',
      tiers: {
        canvas: {
          name: 'Level 0 · Canvas',
          token: '--w-color-canvas',
          role: 'Application backdrop carrying global whitespace and chrome.',
        },
        subtle: {
          name: 'Level 1 · Subtle Chrome',
          token: '--w-color-surface-subtle',
          role: 'Sidebar rails, table headers, and segmented control tracks.',
        },
        surface: {
          name: 'Level 2 · Primary Surface',
          token: '--w-color-surface',
          role: 'Main workspace canvas, structured cards, inputs, and tables.',
        },
        raised: {
          name: 'Level 3 · Raised / Floating',
          token: '--w-color-surface-raised',
          role: 'Popovers, menus, and dialogs paired with multi-stop shadows.',
        },
      },
      rulesTitle: 'Panel & spatial discipline',
      rules: [
        'Controls inside a toolbar share a single horizontal axis; compact search inputs use visually hidden labels and inset icons.',
        'Desktop apps use Rail + Main Canvas + Inspector panes, collapsing gracefully to single-column below 960px.',
        'Dark mode uses a dedicated obsidian neutral ramp with 1px top sheen rather than inverting light colors.',
      ],
    },
    typography: {
      eyebrow: '02 / TYPOGRAPHY',
      title: 'Bilingual optical scale',
      description:
        'Six semantic roles tuned for reading tasks. English and Chinese carry distinct line heights and tracking; numbers use tabular-nums.',
      roles: {
        display: {
          label: 'Display',
          token: '--w-font-size-display',
          spec: '38–62 px · 500 · 1.06',
          sample: 'Crafted visual restraint',
        },
        headline: {
          label: 'Headline',
          token: '--w-font-size-headline',
          spec: '28–40 px · 500 · 1.20',
          sample: 'Hierarchy through proportion',
        },
        title: {
          label: 'Title',
          token: '--w-font-size-title',
          spec: '18 px · 600 · 1.20',
          sample: 'Workspace settings and inspector',
        },
        body: {
          label: 'Body',
          token: '--w-font-size-body',
          spec: '16 px · 400 · 1.60',
          sample:
            'Keep continuous reading columns within 42rem so long-form documentation stays effortless to scan across viewports.',
        },
        label: {
          label: 'Label',
          token: '--w-font-size-label',
          spec: '14 px · 500 · 1.35',
          sample: 'Navigation · Form labels · Toolbar actions',
        },
        caption: {
          label: 'Caption',
          token: '--w-font-size-caption',
          spec: '12 px · 400 · tabular-nums',
          sample: '2026-12-04 10:20 · WCAG AA ≥ 4.5:1',
        },
      },
    },
    color: {
      eyebrow: '03 / COLOR SYSTEM',
      title: '90 / 8 / 2 color discipline',
      description:
        '90% neutral surfaces, 8% carbon ink and hairline structure, 2% cobalt focus and semantic status. Click any swatch to copy its live hex value.',
      groups: {
        surfaces: {
          title: 'Surfaces & Elevation',
          subtitle: 'Tonal depth and container separation',
        },
        ink: {
          title: 'Ink & Borders',
          subtitle: 'Crisp legibility and hairline dividers',
        },
        action: {
          title: 'Action & Accent',
          subtitle: 'Obsidian primary actions and focus rings',
        },
        semantic: {
          title: 'Semantic Status',
          subtitle: 'Calm, unmistakable state communication',
        },
      },
      copyAction: 'Copy',
      copied: 'Copied',
      copyUnavailable: 'Copy failed',
      contrastNote:
        'All foreground/background combinations are verified at >= 4.5:1 directly from tokens.css by contrast.test.ts.',
    },
    components: {
      eyebrow: '04 / COMPONENTS & STATES',
      title: 'Primitives and interaction states',
      description:
        'Every interactive control implements enabled, hover, pressed, focus-visible, disabled, and loading states with 150–190ms transitions.',
      buttonsTitle: 'Button variants & states',
      buttonsNote:
        'Reserve primary carbon buttons for the single main action; pair with secondary, ghost, and danger variants.',
      primaryButton: 'Primary',
      secondaryButton: 'Secondary',
      ghostButton: 'Ghost',
      dangerButton: 'Danger',
      disabledButton: 'Disabled',
      loadingButton: 'Saving…',
      loadingToggleOn: 'Preview loading',
      loadingToggleOff: 'Reset state',
      sizesLabel: 'Size scale: sm (32px) · md (38px) · lg (44px)',
      fieldTitle: 'Text field & live validation',
      emailLabel: 'Work email',
      emailPlaceholder: 'name@company.com',
      emailHint:
        'Submit an empty string or malformed domain (e.g. name@example..com) to inspect the error state.',
      emailError: 'Enter a valid email address.',
      emailSuccess: 'Email format is valid.',
      validateEmail: 'Validate',
      disabledFieldLabel: 'Read-only environment',
      disabledFieldValue: 'w-world-labs / production',
      tabsTitle: 'Tabs & segmented control',
      tabsLabel: 'Layout density',
      segmentedTitle: 'Segmented control (arrow-key navigable)',
      segmentedLabel: 'Density preset',
      tabs: { standard: 'Standard', compact: 'Compact', quiet: 'Editorial' },
      tabDetails: {
        standard: {
          title: 'Standard density (default)',
          description:
            '38px control height and balanced padding for everyday consoles and forms.',
        },
        compact: {
          title: 'Compact workbench',
          description:
            '32px control height and tighter row rhythm for dense lists and inspectors.',
        },
        quiet: {
          title: 'Editorial reading',
          description:
            'Constrained measure and generous section rhythm for specs and reviews.',
        },
      },
      badgesTitle: 'Status badges & callouts',
      badgeLabels: {
        neutral: 'Draft',
        info: 'Synced',
        success: 'Published',
        warning: 'In review',
        danger: 'Action needed',
      },
      calloutTitle: 'Semantic callouts',
      calloutInfoTitle: 'Token-only discipline',
      calloutInfoBody:
        'Components never hard-code hex colors, guaranteeing theme parity and automated contrast checks.',
      calloutSuccessTitle: 'Automated contrast gate',
      calloutSuccessBody:
        '54 contrast assertions run on every commit so visual refinements never regress accessibility.',
      tableTitle: 'Data table (keyboard-scrollable on mobile)',
      tableScrollLabel: 'Scrollable surface architecture table',
      tableCaption: 'Standard application zones, tokens, and styling rules',
      tableColumns: {
        surface: 'Zone',
        token: 'Surface token',
        state: 'Status',
        role: 'Design guideline',
      },
      tableRows: {
        header: {
          surface: 'Sticky header',
          token: '--w-surface-glass',
          state: 'Published',
          role: '60px height, translucent blur with bottom hairline',
        },
        workspace: {
          surface: 'Main canvas',
          token: '--w-color-surface',
          state: 'Published',
          role: 'Primary workspace surface with baseline-aligned toolbar',
        },
        inspector: {
          surface: 'Inspector pane',
          token: '--w-color-surface-subtle',
          state: 'In review',
          role: '280px side panel with tabular-nums facts and actions',
        },
        popover: {
          surface: 'Floating popover',
          token: '--w-color-surface-raised',
          state: 'Synced',
          role: 'Uses --w-shadow-floating exclusively for elevated layers',
        },
      },
      emptyTitle: 'Empty state pattern',
      emptyHeading: 'No archived records yet',
      emptyDescription:
        'Explain why a view is empty and provide a clear next action instead of dead space.',
      emptyAction: 'Create a project',
    },
    footer: {
      note: 'W-Frontend · Unified frontend baseline & design language for W-World-Labs',
      top: 'Back to top',
    },
  },
};
