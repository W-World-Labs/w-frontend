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

type TypographySpecimen = {
  label: string;
  token: string;
  range: string;
  sample: string;
};

type ComponentStateRow = {
  component: string;
  state: string;
  token: string;
};

export type ShowcaseCopy = {
  navigationLabel: string;
  sectionKickers: {
    typography: string;
    color: string;
    components: string;
  };
  navigation: {
    workspace: string;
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
  };
  workspace: {
    title: string;
    description: string;
    currentSpace: string;
    spaceName: string;
    newProject: string;
    projectViews: string;
    views: Record<ProjectView, string>;
    searchLabel: string;
    searchPlaceholder: string;
    projectDescriptions: Record<ProjectDescription, string>;
    statuses: Record<ProjectStatus, string>;
    updates: Record<ProjectUpdated, string>;
    projectDetails: string;
    selectedProject: string;
    stateLabel: string;
    updatedLabel: string;
    localPreview: string;
    noMatchesTitle: string;
    noMatchesDescription: string;
    resetFilters: string;
    createFormTitle: string;
    projectNameLabel: string;
    projectNameHint: string;
    projectNamePlaceholder: string;
    nameErrors: Record<ProjectNameError, string>;
    create: string;
    creating: string;
    cancel: string;
    created: string;
  };
  typography: {
    title: string;
    description: string;
    roles: Record<TypographyRole, TypographySpecimen>;
  };
  color: {
    title: string;
    description: string;
    copyLabel: string;
    copied: string;
    copyUnavailable: string;
  };
  components: {
    title: string;
    description: string;
    buttonsTitle: string;
    buttonsDescription: string;
    primaryAction: string;
    secondaryAction: string;
    disabledAction: string;
    loadingNote: string;
    fieldTitle: string;
    emailLabel: string;
    emailHint: string;
    emailPlaceholder: string;
    validateEmail: string;
    emailError: string;
    emailSuccess: string;
    tabsTitle: string;
    tabsLabel: string;
    tabs: Record<ComponentTab, string>;
    tabPanels: Record<ComponentTab, { title: string; description: string }>;
    statusTitle: string;
    statusExamples: Record<ProjectStatus, string>;
    badgeExamples: Record<
      'neutral' | 'info' | 'success' | 'warning' | 'danger',
      string
    >;
    tableTitle: string;
    tableCaption: string;
    tableScrollLabel: string;
    tableHeaders: { component: string; state: string; token: string };
    tableRows: Record<'action' | 'focus' | 'disabled', ComponentStateRow>;
    emptyTitle: string;
    emptyDescription: string;
    emptyAction: string;
    footer: string;
    footerBackToTop: string;
  };
};

export const messages: Record<Locale, ShowcaseCopy> = {
  'zh-CN': {
    navigationLabel: '设计系统章节',
    sectionKickers: {
      typography: '01 / 字体排版',
      color: '02 / 色彩',
      components: '03 / 组件',
    },
    navigation: {
      workspace: '工作区',
      typography: '字体',
      color: '色彩',
      components: '组件',
    },
    themeSwitchTo: '切换到',
    themeNames: { light: '浅色', dark: '深色' },
    hero: {
      eyebrow: 'W DESIGN LANGUAGE',
      titleFirst: '让界面保持安静。',
      titleSecond: '让信息自然抵达。',
      description:
        '一套沉静、精确且有人情味的界面语言，为每个 W 产品建立清晰的起点。',
      primaryAction: '查看工作区',
      secondaryAction: '浏览设计语言',
    },
    workspace: {
      title: '工作区预览',
      description:
        '在一份真实可操作的项目列表中体验 W Design。新建项目仅保存在当前页面状态。',
      currentSpace: '当前空间',
      spaceName: 'W Studio',
      newProject: '新建项目',
      projectViews: '项目视图',
      views: { all: '全部', recent: '最近', starred: '已收藏' },
      searchLabel: '搜索项目',
      searchPlaceholder: '按名称筛选',
      projectDescriptions: {
        design: '颜色、字阶与组件规范',
        portal: '面向客户的产品门户',
        notes: '研究与产品观察',
        local: '仅在此页面预览，不会写入服务端',
      },
      statuses: { active: '进行中', review: '待评审', draft: '草稿' },
      updates: {
        justNow: '刚刚更新',
        today: '今天更新',
        yesterday: '昨天更新',
      },
      projectDetails: '项目详情',
      selectedProject: '当前选择',
      stateLabel: '状态',
      updatedLabel: '最近更新',
      localPreview: '这是工作区预览；此处的新建数据只存在于当前页面。',
      noMatchesTitle: '没有匹配的项目',
      noMatchesDescription: '试试其他关键词，或清除视图和搜索条件。',
      resetFilters: '清除筛选',
      createFormTitle: '创建一个项目',
      projectNameLabel: '项目名称',
      projectNameHint: '输入 2–48 个字符；此示例只保存在当前页面。',
      projectNamePlaceholder: '例如：Design system',
      nameErrors: {
        required: '请输入项目名称。',
        tooShort: '名称至少需要 2 个字符。',
        tooLong: '名称不能超过 48 个字符。',
        duplicate: '已存在同名项目，请使用其他名称。',
      },
      create: '创建项目',
      creating: '正在创建…',
      cancel: '取消',
      created: '已添加到当前预览。',
    },
    typography: {
      title: '字体角色',
      description: '按阅读任务分配字阶，给标题留呼吸，也给正文稳定的节奏。',
      roles: {
        display: {
          label: 'Display / 展示字阶',
          token: '--w-font-size-display',
          range: '40–64 px',
          sample: 'W Design',
        },
        headline: {
          label: 'Headline / 标题字阶',
          token: '--w-font-size-headline',
          range: '32–44 px',
          sample: '细节，组成信任。',
        },
        title: {
          label: 'Title / 内容标题',
          token: '--w-font-size-title',
          range: '20 px',
          sample: '项目与内容层级',
        },
        body: {
          label: 'Body / 正文',
          token: '--w-font-size-body',
          range: '16 px',
          sample: '清楚的行距，让阅读保持从容。',
        },
        label: {
          label: 'Label / 标签',
          token: '--w-font-size-label',
          range: '14 px',
          sample: '工作区 · 进行中',
        },
        caption: {
          label: 'Caption / 注释',
          token: '--w-font-size-caption',
          range: '12 px',
          sample: '仅用于短辅助信息',
        },
      },
    },
    color: {
      title: '暖中性与克制强调',
      description:
        '浅色以暖白和墨色为基调，深色重新建立层次。选中任一值即可复制当前主题的实际 token。',
      copyLabel: '复制',
      copied: '已复制',
      copyUnavailable: '剪贴板不可用，可直接选中并复制该值。',
    },
    components: {
      title: '组件与交互状态',
      description:
        '同一套语义覆盖 enabled、hover、pressed、focus-visible、disabled 与 loading。',
      buttonsTitle: '按钮',
      buttonsDescription: '主操作使用墨色；次级操作保持轻量。',
      primaryAction: '新建项目',
      secondaryAction: '清除工作区筛选',
      disabledAction: '禁用示例',
      loadingNote: '提交上方项目表单可看到真实的 loading 与防重复提交状态。',
      fieldTitle: '输入框与校验',
      emailLabel: '联系邮箱',
      emailHint: '输入邮箱以查看成功或错误反馈。',
      emailPlaceholder: 'name@example.com',
      validateEmail: '验证邮箱',
      emailError: '请输入有效的邮箱地址。',
      emailSuccess: '邮箱格式有效。',
      tabsTitle: 'Tabs',
      tabsLabel: '组件密度示例',
      tabs: { standard: '标准', compact: '紧凑', quiet: '留白' },
      tabPanels: {
        standard: {
          title: '标准密度',
          description: '适合常规产品内容，保留舒适的阅读间距。',
        },
        compact: {
          title: '紧凑密度',
          description: '适用于高信息密度列表，仍保留清晰行高。',
        },
        quiet: {
          title: '留白密度',
          description: '适用于重要决策和聚焦阅读的场景。',
        },
      },
      statusTitle: '状态标签',
      statusExamples: { active: '进行中', review: '待评审', draft: '草稿' },
      badgeExamples: {
        neutral: '默认',
        info: '信息',
        success: '已完成',
        warning: '待处理',
        danger: '需要关注',
      },
      tableTitle: '状态对照表',
      tableCaption: '组件状态与对应语义 token',
      tableScrollLabel: '可横向滚动的组件对照表',
      tableHeaders: { component: '组件', state: '状态', token: '语义 token' },
      tableRows: {
        action: {
          component: '主操作按钮',
          state: '已启用 / 按下',
          token: '--w-color-action',
        },
        focus: {
          component: '键盘焦点',
          state: '键盘可见焦点',
          token: '--w-color-accent',
        },
        disabled: {
          component: '不可用控件',
          state: '已禁用',
          token: '--w-color-muted',
        },
      },
      emptyTitle: '从一个清晰的起点开始',
      emptyDescription: '建立第一个项目，再逐步完善你的工作区。',
      emptyAction: '创建项目',
      footer: 'W Design 是 W-World-Labs 的统一设计语言。',
      footerBackToTop: '返回顶部',
    },
  },
  en: {
    navigationLabel: 'Design system sections',
    sectionKickers: {
      typography: '01 / TYPOGRAPHY',
      color: '02 / COLOR',
      components: '03 / COMPONENTS',
    },
    navigation: {
      workspace: 'Workspace',
      typography: 'Type',
      color: 'Color',
      components: 'Components',
    },
    themeSwitchTo: 'Switch to',
    themeNames: { light: 'light', dark: 'dark' },
    hero: {
      eyebrow: 'W DESIGN LANGUAGE',
      titleFirst: 'Quiet interfaces.',
      titleSecond: 'Clear decisions.',
      description:
        'A considered, precise, and human interface language for every W product starting point.',
      primaryAction: 'Explore the workspace',
      secondaryAction: 'Browse the system',
    },
    workspace: {
      title: 'Workspace preview',
      description:
        'See W Design in a working project list. New projects live only in this page preview.',
      currentSpace: 'Current workspace',
      spaceName: 'W Studio',
      newProject: 'New project',
      projectViews: 'Project views',
      views: { all: 'All', recent: 'Recent', starred: 'Starred' },
      searchLabel: 'Search projects',
      searchPlaceholder: 'Filter by name',
      projectDescriptions: {
        design: 'Color, type, and component standards',
        portal: 'A customer-facing product portal',
        notes: 'Research and product observations',
        local: 'Preview only; nothing is sent to a server',
      },
      statuses: { active: 'Active', review: 'In review', draft: 'Draft' },
      updates: {
        justNow: 'Updated just now',
        today: 'Updated today',
        yesterday: 'Updated yesterday',
      },
      projectDetails: 'Project details',
      selectedProject: 'Selected project',
      stateLabel: 'Status',
      updatedLabel: 'Last updated',
      localPreview: 'This is a workspace preview; projects stay in page state.',
      noMatchesTitle: 'No matching projects',
      noMatchesDescription: 'Try another search or clear the current filters.',
      resetFilters: 'Clear filters',
      createFormTitle: 'Create a project',
      projectNameLabel: 'Project name',
      projectNameHint: 'Use 2–48 characters; this preview stays in the page.',
      projectNamePlaceholder: 'For example: Design system',
      nameErrors: {
        required: 'Enter a project name.',
        tooShort: 'Use at least 2 characters.',
        tooLong: 'Use no more than 48 characters.',
        duplicate: 'A project with this name already exists.',
      },
      create: 'Create project',
      creating: 'Creating…',
      cancel: 'Cancel',
      created: 'was added to this preview.',
    },
    typography: {
      title: 'Type roles',
      description:
        'Set type by reading task: room for headlines and a steady rhythm for body copy.',
      roles: {
        display: {
          label: 'Display',
          token: '--w-font-size-display',
          range: '40–64 px',
          sample: 'W Design',
        },
        headline: {
          label: 'Headline',
          token: '--w-font-size-headline',
          range: '32–44 px',
          sample: 'Details build trust.',
        },
        title: {
          label: 'Title',
          token: '--w-font-size-title',
          range: '20 px',
          sample: 'Projects and content',
        },
        body: {
          label: 'Body',
          token: '--w-font-size-body',
          range: '16 px',
          sample: 'A calm line height keeps reading effortless.',
        },
        label: {
          label: 'Label',
          token: '--w-font-size-label',
          range: '14 px',
          sample: 'WORKSPACE · ACTIVE',
        },
        caption: {
          label: 'Caption',
          token: '--w-font-size-caption',
          range: '12 px',
          sample: 'Short supporting information only',
        },
      },
    },
    color: {
      title: 'Warm neutrals, measured accents',
      description:
        'Warm whites and ink set the light theme; dark mode uses its own tonal steps. Copy a token to get its current value.',
      copyLabel: 'Copy',
      copied: 'Copied',
      copyUnavailable:
        'Clipboard unavailable. Select and copy the value directly.',
    },
    components: {
      title: 'Components and interaction states',
      description:
        'One system for enabled, hover, pressed, focus-visible, disabled, and loading.',
      buttonsTitle: 'Buttons',
      buttonsDescription:
        'Ink anchors the primary action; secondary controls stay quiet.',
      primaryAction: 'New project',
      secondaryAction: 'Clear workspace filters',
      disabledAction: 'Disabled example',
      loadingNote:
        'Submit the project form above to see a real loading and duplicate-submit state.',
      fieldTitle: 'Text field and validation',
      emailLabel: 'Contact email',
      emailHint: 'Enter an address to see success or error feedback.',
      emailPlaceholder: 'name@example.com',
      validateEmail: 'Validate email',
      emailError: 'Enter a valid email address.',
      emailSuccess: 'This email address is valid.',
      tabsTitle: 'Tabs',
      tabsLabel: 'Component density example',
      tabs: { standard: 'Standard', compact: 'Compact', quiet: 'Spacious' },
      tabPanels: {
        standard: {
          title: 'Standard density',
          description:
            'For everyday product content, with comfortable reading space.',
        },
        compact: {
          title: 'Compact density',
          description:
            'For information-rich lists, while keeping a clear line height.',
        },
        quiet: {
          title: 'Spacious density',
          description: 'For focused reading and meaningful decisions.',
        },
      },
      statusTitle: 'Status badges',
      statusExamples: { active: 'Active', review: 'In review', draft: 'Draft' },
      badgeExamples: {
        neutral: 'Neutral',
        info: 'Information',
        success: 'Complete',
        warning: 'Pending',
        danger: 'Needs attention',
      },
      tableTitle: 'State reference',
      tableCaption: 'Component states and their semantic tokens',
      tableScrollLabel: 'Scrollable component reference table',
      tableHeaders: {
        component: 'Component',
        state: 'State',
        token: 'Semantic token',
      },
      tableRows: {
        action: {
          component: 'Primary button',
          state: 'Enabled / pressed',
          token: '--w-color-action',
        },
        focus: {
          component: 'Keyboard focus',
          state: 'Focus-visible',
          token: '--w-color-accent',
        },
        disabled: {
          component: 'Unavailable control',
          state: 'Disabled',
          token: '--w-color-muted',
        },
      },
      emptyTitle: 'Start with a clear space',
      emptyDescription:
        'Create your first project, then shape the workspace around it.',
      emptyAction: 'Create a project',
      footer: 'W Design is the shared design language for W-World-Labs.',
      footerBackToTop: 'Back to top',
    },
  },
};
