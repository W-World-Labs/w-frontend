import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Panel } from '../components/Panel';
import { StatusBadge, type StatusTone } from '../components/StatusBadge';
import { TextField } from '../components/TextField';
import {
  readLocaleFromDocument,
  readStoredTheme,
  readThemeFromDocument,
  setLocale,
  setTheme,
  type Locale,
  type Theme,
} from '../lib/preferences';
import { getChecklistProgress } from '../lib/progress';

export const Route = createFileRoute('/')({ component: HomePage });

const messages = {
  'zh-CN': {
    eyebrow: '统一的前端起点',
    title: 'W-Frontend 应用模板',
    description: '类型安全路由、远程数据示例、可访问的基础组件与统一主题。',
    theme: '切换到',
    light: '浅色',
    dark: '深色',
    localeLabel: '切换语言',
    overview: '组件与状态',
    overviewDescription: '用真实语义和 token 组合界面，不在组件中写死颜色。',
    buttons: '按钮',
    primaryAction: '主要操作',
    secondaryAction: '次级操作',
    disabledAction: '不可用操作',
    form: '输入框',
    email: '联系邮箱',
    emailHint: '标签、帮助文案和错误提示均与输入框关联。',
    emailValue: 'not-an-email',
    emailError: '请输入有效的邮箱地址。',
    states: '状态标签',
    success: '已完成',
    pending: '待处理',
    info: '信息',
    notice: '设计提示',
    noticeText: '主题由系统偏好初始化；手动选择会保存在本地。',
    emptyTitle: '暂无记录',
    emptyDescription:
      '这是空状态示例。说明为什么为空，并告诉用户下一步可以做什么。',
    table: '状态列表',
    tableCaption: '示例任务状态',
    task: '任务',
    status: '状态',
    designTask: '设计语言 token',
    routeTask: 'TanStack Router 路由',
    testsTask: '类型与质量检查',
    checklist: '模板准备度',
    query: 'TanStack Query 示例',
    queryDescription:
      '此 query 展示 QueryClient 与缓存边界；替换为真实 API 函数。',
    queryLoading: '正在读取示例…',
    queryResult: 'Query 缓存已就绪，可接入项目 API。',
  },
  en: {
    eyebrow: 'A consistent frontend starting point',
    title: 'W-Frontend app template',
    description:
      'Typed file routes, a remote-data example, accessible primitives, and a shared theme.',
    theme: 'Switch to',
    light: 'light',
    dark: 'dark',
    localeLabel: 'Switch language',
    overview: 'Components and states',
    overviewDescription:
      'Compose semantic UI with tokens instead of hard-coded component colors.',
    buttons: 'Buttons',
    primaryAction: 'Primary action',
    secondaryAction: 'Secondary action',
    disabledAction: 'Disabled action',
    form: 'Text field',
    email: 'Contact email',
    emailHint:
      'The label, helper text, and error are associated with the input.',
    emailValue: 'not-an-email',
    emailError: 'Enter a valid email address.',
    states: 'Status badges',
    success: 'Complete',
    pending: 'Pending',
    info: 'Info',
    notice: 'Design note',
    noticeText:
      'The system preference sets the initial theme; manual choices persist locally.',
    emptyTitle: 'No records yet',
    emptyDescription:
      'This is an empty state. Explain why it is empty and what the user can do next.',
    table: 'Status table',
    tableCaption: 'Example task statuses',
    task: 'Task',
    status: 'Status',
    designTask: 'Design language tokens',
    routeTask: 'TanStack Router route',
    testsTask: 'Type and quality checks',
    checklist: 'Template readiness',
    query: 'TanStack Query example',
    queryDescription:
      'This query shows the QueryClient/cache boundary; replace it with a real API function.',
    queryLoading: 'Loading example…',
    queryResult: 'Query cache is ready to connect to a project API.',
  },
} satisfies Record<Locale, Record<string, string>>;

function HomePage() {
  const [theme, updateTheme] = useState<Theme>(readThemeFromDocument);
  const [locale, updateLocale] = useState<Locale>(readLocaleFromDocument);
  const copy = messages[locale];
  const query = useQuery({
    queryKey: ['starter-summary', locale],
    queryFn: async () => ({ message: copy.queryResult }),
  });

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const syncSystemTheme = () => {
      if (readStoredTheme()) {
        return;
      }

      const nextTheme = media.matches ? 'dark' : 'light';
      setTheme(nextTheme, false);
      updateTheme(nextTheme);
    };

    media.addEventListener('change', syncSystemTheme);
    return () => media.removeEventListener('change', syncSystemTheme);
  }, []);

  const checklistProgress = getChecklistProgress(3, 3);
  const statusRows: { label: string; status: string; tone: StatusTone }[] = [
    { label: copy.designTask, status: copy.success, tone: 'success' },
    { label: copy.routeTask, status: copy.success, tone: 'success' },
    { label: copy.testsTask, status: copy.pending, tone: 'warning' },
  ];

  function toggleTheme() {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    updateTheme(nextTheme);
  }

  function toggleLocale() {
    const nextLocale = locale === 'zh-CN' ? 'en' : 'zh-CN';
    setLocale(nextLocale);
    updateLocale(nextLocale);
  }

  return (
    <main className="page-shell stack">
      <header className="page-header">
        <div className="page-header__copy">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p className="page-description">{copy.description}</p>
        </div>
        <div className="toolbar">
          <Button
            aria-label={`${copy.theme} ${theme === 'light' ? copy.dark : copy.light}`}
            aria-pressed={theme === 'dark'}
            variant="secondary"
            onClick={toggleTheme}
          >
            {copy.theme} {theme === 'light' ? copy.dark : copy.light}
          </Button>
          <Button
            aria-label={copy.localeLabel}
            variant="secondary"
            onClick={toggleLocale}
          >
            {locale === 'zh-CN' ? 'English' : '简体中文'}
          </Button>
        </div>
      </header>

      <div className="callout" role="note">
        <strong>{copy.notice}:</strong> {copy.noticeText}
      </div>

      <section className="stack" aria-labelledby="components-heading">
        <div className="section-heading">
          <div>
            <h2 id="components-heading">{copy.overview}</h2>
            <p className="text-muted">{copy.overviewDescription}</p>
          </div>
          <StatusBadge tone="info">
            {copy.checklist}: {checklistProgress}%
          </StatusBadge>
        </div>

        <div className="grid-two">
          <Panel title={copy.buttons}>
            <div className="toolbar__group">
              <Button>{copy.primaryAction}</Button>
              <Button variant="secondary">{copy.secondaryAction}</Button>
              <Button disabled>{copy.disabledAction}</Button>
            </div>
          </Panel>

          <Panel title={copy.form}>
            <TextField
              type="email"
              label={copy.email}
              hint={copy.emailHint}
              error={copy.emailError}
              value={copy.emailValue}
              readOnly
            />
          </Panel>
        </div>

        <div className="grid-two">
          <Panel title={copy.states}>
            <div className="toolbar__group">
              <StatusBadge tone="success">{copy.success}</StatusBadge>
              <StatusBadge tone="warning">{copy.pending}</StatusBadge>
              <StatusBadge tone="info">{copy.info}</StatusBadge>
              <StatusBadge>{copy.status}</StatusBadge>
            </div>
          </Panel>

          <Panel title={copy.emptyTitle}>
            <EmptyState
              title={copy.emptyTitle}
              description={copy.emptyDescription}
            />
          </Panel>
        </div>
      </section>

      <Panel title={copy.table}>
        <div className="data-table-scroll">
          <table className="data-table">
            <caption>{copy.tableCaption}</caption>
            <thead>
              <tr>
                <th scope="col">{copy.task}</th>
                <th scope="col">{copy.status}</th>
              </tr>
            </thead>
            <tbody>
              {statusRows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td>
                    <StatusBadge tone={row.tone}>{row.status}</StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title={copy.query} description={copy.queryDescription}>
        <p role="status">{query.data?.message ?? copy.queryLoading}</p>
      </Panel>
    </main>
  );
}
