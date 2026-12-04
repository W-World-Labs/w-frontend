import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import { StatusBadge, type StatusTone } from '../components/StatusBadge';
import { TabBar, type TabOption } from '../components/TabBar';
import { TextField } from '../components/TextField';
import {
  getLocaleTargetLabel,
  readLocaleFromDocument,
  readStoredTheme,
  readThemeFromDocument,
  setLocale,
  setTheme,
  type Locale,
  type Theme,
} from '../lib/preferences';
import { messages } from '../lib/showcase-copy';
import { isValidEmail } from '../lib/validation';
import {
  filterProjects,
  validateProjectName,
  type ProjectNameError,
  type ProjectRecord,
  type ProjectStatus,
  type ProjectView,
} from '../lib/workspace';
import type { ComponentTab, TypographyRole } from '../lib/showcase-copy';

export const Route = createFileRoute('/')({ component: HomePage });

const initialProjects: ProjectRecord[] = [
  {
    id: 1,
    name: 'W Design System',
    description: 'design',
    status: 'active',
    updated: 'today',
    starred: true,
    recent: true,
  },
  {
    id: 2,
    name: 'Customer Portal',
    description: 'portal',
    status: 'review',
    updated: 'yesterday',
    starred: false,
    recent: true,
  },
  {
    id: 3,
    name: 'Field Notes',
    description: 'notes',
    status: 'draft',
    updated: 'yesterday',
    starred: true,
    recent: false,
  },
];

const statusTones: Record<ProjectStatus, StatusTone> = {
  active: 'success',
  review: 'warning',
  draft: 'neutral',
};

const colorTokenNames = [
  '--w-color-canvas',
  '--w-color-surface',
  '--w-color-surface-muted',
  '--w-color-surface-raised',
  '--w-color-border',
  '--w-color-border-strong',
  '--w-color-text',
  '--w-color-muted',
  '--w-color-accent',
  '--w-color-accent-soft',
  '--w-color-action',
  '--w-color-action-hover',
  '--w-color-action-pressed',
  '--w-color-on-action',
  '--w-color-danger',
  '--w-color-danger-soft',
  '--w-color-success',
  '--w-color-success-soft',
  '--w-color-warning',
  '--w-color-warning-soft',
];

const typographyOrder: TypographyRole[] = [
  'display',
  'headline',
  'title',
  'body',
  'label',
  'caption',
];

const projectViewOrder: ProjectView[] = ['all', 'recent', 'starred'];
const componentTabOrder: ComponentTab[] = ['standard', 'compact', 'quiet'];

function HomePage() {
  const [theme, updateTheme] = useState<Theme>(readThemeFromDocument);
  const [locale, updateLocale] = useState<Locale>(readLocaleFromDocument);
  const [projects, setProjects] = useState(initialProjects);
  const [projectView, setProjectView] = useState<ProjectView>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectNameError, setProjectNameError] =
    useState<ProjectNameError | null>(null);
  const [isSubmittingProject, setIsSubmittingProject] = useState(false);
  const [createdProjectName, setCreatedProjectName] = useState('');
  const [email, setEmail] = useState('');
  const [emailState, setEmailState] = useState<'idle' | 'error' | 'success'>(
    'idle',
  );
  const [componentTab, setComponentTab] = useState<ComponentTab>('standard');
  const [copyFeedback, setCopyFeedback] = useState<{
    name: string;
    message: string;
    kind: 'success' | 'error';
  } | null>(null);
  const copyFeedbackTimer = useRef<number | null>(null);
  const nextProjectId = useRef(4);
  const copy = messages[locale];
  const localeTargetLabel = getLocaleTargetLabel(locale);
  const filteredProjects = useMemo(
    () => filterProjects(projects, projectView, searchQuery),
    [projects, projectView, searchQuery],
  );
  const selectedProject =
    filteredProjects.find((project) => project.id === selectedProjectId) ??
    filteredProjects[0] ??
    null;
  const colors = colorTokenNames.map((name) => ({
    name,
    value: getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim(),
  }));
  const projectTabs: TabOption<ProjectView>[] = projectViewOrder.map((id) => ({
    id,
    label: copy.workspace.views[id],
  }));
  const componentTabs: TabOption<ComponentTab>[] = componentTabOrder.map(
    (id) => ({ id, label: copy.components.tabs[id] }),
  );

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

  useEffect(
    () => () => {
      if (copyFeedbackTimer.current !== null) {
        window.clearTimeout(copyFeedbackTimer.current);
      }
    },
    [],
  );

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

  function openProjectForm() {
    setIsCreateOpen(true);
    setProjectNameError(null);
    setCreatedProjectName('');
    document
      .getElementById('workspace')
      ?.scrollIntoView({ behavior: 'auto', block: 'start' });
  }

  function closeProjectForm() {
    setIsCreateOpen(false);
    setProjectName('');
    setProjectNameError(null);
  }

  function resetProjectFilters() {
    setProjectView('all');
    setSearchQuery('');
    setSelectedProjectId(1);
  }

  async function submitProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = validateProjectName(
      projectName,
      projects.map((project) => project.name),
    );

    if (error) {
      setProjectNameError(error);
      return;
    }

    const name = projectName.trim();
    setProjectNameError(null);
    setIsSubmittingProject(true);
    await new Promise<void>((resolve) => window.setTimeout(resolve, 360));

    const project: ProjectRecord = {
      id: nextProjectId.current,
      name,
      description: 'local',
      status: 'draft',
      updated: 'justNow',
      starred: false,
      recent: true,
    };
    nextProjectId.current += 1;
    setProjects((current) => [project, ...current]);
    setSelectedProjectId(project.id);
    setProjectView('all');
    setSearchQuery('');
    setProjectName('');
    setIsCreateOpen(false);
    setIsSubmittingProject(false);
    setCreatedProjectName(name);
  }

  function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailState(isValidEmail(email) ? 'success' : 'error');
  }

  function showCopyFeedback(
    name: string,
    message: string,
    kind: 'success' | 'error',
  ) {
    if (copyFeedbackTimer.current !== null) {
      window.clearTimeout(copyFeedbackTimer.current);
    }

    setCopyFeedback({ name, message, kind });
    copyFeedbackTimer.current = window.setTimeout(() => {
      setCopyFeedback(null);
      copyFeedbackTimer.current = null;
    }, 1800);
  }

  async function copyToken(name: string, value: string) {
    if (!navigator.clipboard?.writeText) {
      showCopyFeedback(name, copy.color.copyUnavailable, 'error');
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      showCopyFeedback(name, copy.color.copied, 'success');
    } catch {
      showCopyFeedback(name, copy.color.copyUnavailable, 'error');
    }
  }

  function clearEmailState() {
    setEmailState('idle');
  }

  const typeRoles = typographyOrder.map((role) => ({
    role,
    ...copy.typography.roles[role],
  }));
  const componentRows = Object.values(copy.components.tableRows);
  const badgeTones: StatusTone[] = [
    'neutral',
    'info',
    'success',
    'warning',
    'danger',
  ];

  return (
    <div className="site-shell" id="top">
      <header className="site-header">
        <div className="site-header__inner">
          <a aria-label="W Frontend" className="brand" href="#top">
            <span aria-hidden="true" className="brand__mark">
              W
            </span>
            <span className="brand__name">Frontend</span>
          </a>

          <nav aria-label={copy.navigationLabel} className="site-nav">
            <a href="#workspace">{copy.navigation.workspace}</a>
            <a href="#typography">{copy.navigation.typography}</a>
            <a href="#color">{copy.navigation.color}</a>
            <a href="#components">{copy.navigation.components}</a>
          </nav>

          <div className="site-tools">
            <Button
              aria-label={`${copy.themeSwitchTo} ${copy.themeNames[theme === 'light' ? 'dark' : 'light']}`}
              aria-pressed={theme === 'dark'}
              className="tool-button"
              onClick={toggleTheme}
              variant="secondary"
            >
              <Icon name={theme === 'light' ? 'moon' : 'sun'} />
              <span>
                {copy.themeNames[theme === 'light' ? 'dark' : 'light']}
              </span>
            </Button>
            <Button
              aria-label={localeTargetLabel}
              className="tool-button locale-button"
              onClick={toggleLocale}
              variant="secondary"
            >
              {localeTargetLabel}
            </Button>
          </div>
        </div>
      </header>

      <main className="page-shell">
        <section aria-labelledby="hero-title" className="hero">
          <div className="hero__copy">
            <p className="eyebrow">{copy.hero.eyebrow}</p>
            <h1 id="hero-title">
              <span>{copy.hero.titleFirst}</span>
              <span>{copy.hero.titleSecond}</span>
            </h1>
            <p className="hero__description">{copy.hero.description}</p>
            <div className="hero__actions">
              <a className="button button--primary" href="#workspace">
                {copy.hero.primaryAction}
                <Icon name="arrow" />
              </a>
              <a className="text-link" href="#typography">
                {copy.hero.secondaryAction}
              </a>
            </div>
          </div>
          <p className="hero__index" aria-hidden="true">
            W <span>—</span> 01
          </p>
        </section>

        <Panel
          className="workspace-panel"
          description={copy.workspace.description}
          id="workspace"
          title={copy.workspace.title}
        >
          <div className="workspace-topline">
            <div className="workspace-identity">
              <span aria-hidden="true" className="workspace-identity__mark">
                W
              </span>
              <span className="workspace-identity__copy">
                <span className="eyebrow">{copy.workspace.currentSpace}</span>
                <strong>{copy.workspace.spaceName}</strong>
              </span>
            </div>
            <Button
              aria-controls={isCreateOpen ? 'project-create-form' : undefined}
              aria-expanded={isCreateOpen}
              disabled={isSubmittingProject}
              onClick={isCreateOpen ? closeProjectForm : openProjectForm}
            >
              <Icon name="plus" />
              {copy.workspace.newProject}
            </Button>
          </div>

          <div className="workspace-filterbar">
            <TabBar
              id="project-view"
              items={projectTabs}
              label={copy.workspace.projectViews}
              onSelect={setProjectView}
              selected={projectView}
            />
            <div className="workspace-search">
              <TextField
                className="search-field"
                label={copy.workspace.searchLabel}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={copy.workspace.searchPlaceholder}
                type="search"
                value={searchQuery}
              />
            </div>
          </div>

          {createdProjectName && (
            <p className="feedback-line" role="status">
              <Icon name="check" />
              {copy.workspace.created}: {createdProjectName}
            </p>
          )}

          {isCreateOpen && (
            <form
              className="project-create-form"
              id="project-create-form"
              noValidate
              onSubmit={submitProject}
            >
              <div className="project-create-form__intro">
                <h3>{copy.workspace.createFormTitle}</h3>
              </div>
              <TextField
                autoFocus
                error={
                  projectNameError
                    ? copy.workspace.nameErrors[projectNameError]
                    : undefined
                }
                hint={copy.workspace.projectNameHint}
                label={copy.workspace.projectNameLabel}
                onChange={(event) => {
                  setProjectName(event.target.value);
                  setProjectNameError(null);
                }}
                placeholder={copy.workspace.projectNamePlaceholder}
                required
                value={projectName}
              />
              <div className="project-create-form__actions">
                <Button
                  disabled={isSubmittingProject}
                  onClick={closeProjectForm}
                  type="button"
                  variant="secondary"
                >
                  {copy.workspace.cancel}
                </Button>
                <Button
                  loading={isSubmittingProject}
                  loadingLabel={copy.workspace.creating}
                  type="submit"
                >
                  {copy.workspace.create}
                </Button>
              </div>
            </form>
          )}

          <div className="workspace-layout">
            <div
              aria-labelledby={`project-view-${projectView}`}
              className="workspace-results"
              id="project-view-panel"
              role="tabpanel"
              tabIndex={0}
            >
              {filteredProjects.length > 0 ? (
                <ul className="project-list">
                  {filteredProjects.map((project) => (
                    <li key={project.id}>
                      <button
                        aria-pressed={selectedProject?.id === project.id}
                        className="project-row"
                        onClick={() => setSelectedProjectId(project.id)}
                        type="button"
                      >
                        <span className="project-row__main">
                          <strong>{project.name}</strong>
                          <span className="project-row__description">
                            {
                              copy.workspace.projectDescriptions[
                                project.description
                              ]
                            }
                          </span>
                        </span>
                        <span className="project-row__meta">
                          <StatusBadge tone={statusTones[project.status]}>
                            {copy.workspace.statuses[project.status]}
                          </StatusBadge>
                          <span>{copy.workspace.updates[project.updated]}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  actionLabel={copy.workspace.resetFilters}
                  description={copy.workspace.noMatchesDescription}
                  onAction={resetProjectFilters}
                  title={copy.workspace.noMatchesTitle}
                />
              )}
            </div>

            {selectedProject && (
              <aside
                aria-label={copy.workspace.projectDetails}
                className="project-detail"
              >
                <div className="project-detail__header">
                  <span className="eyebrow">
                    {copy.workspace.selectedProject}
                  </span>
                  <StatusBadge tone={statusTones[selectedProject.status]}>
                    {copy.workspace.statuses[selectedProject.status]}
                  </StatusBadge>
                </div>
                <h3>{selectedProject.name}</h3>
                <p className="text-muted">
                  {
                    copy.workspace.projectDescriptions[
                      selectedProject.description
                    ]
                  }
                </p>
                <dl className="project-detail__facts">
                  <div>
                    <dt>{copy.workspace.stateLabel}</dt>
                    <dd>{copy.workspace.statuses[selectedProject.status]}</dd>
                  </div>
                  <div>
                    <dt>{copy.workspace.updatedLabel}</dt>
                    <dd>{copy.workspace.updates[selectedProject.updated]}</dd>
                  </div>
                </dl>
                <p className="project-detail__note">
                  {copy.workspace.localPreview}
                </p>
              </aside>
            )}
          </div>
        </Panel>

        <section
          aria-labelledby="typography-title"
          className="editorial-section"
          id="typography"
        >
          <div className="section-intro">
            <p className="eyebrow">{copy.sectionKickers.typography}</p>
            <h2 id="typography-title">{copy.typography.title}</h2>
            <p>{copy.typography.description}</p>
          </div>
          <div className="type-specimens">
            {typeRoles.map((specimen) => (
              <div className="type-specimen" key={specimen.role}>
                <div className="type-specimen__meta">
                  <span>{specimen.label}</span>
                  <code>{specimen.token}</code>
                  <span>{specimen.range}</span>
                </div>
                <p className={`type-sample type-sample--${specimen.role}`}>
                  {specimen.sample}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="color-title"
          className="editorial-section"
          id="color"
        >
          <div className="section-intro">
            <p className="eyebrow">{copy.sectionKickers.color}</p>
            <h2 id="color-title">{copy.color.title}</h2>
            <p>{copy.color.description}</p>
          </div>
          <ul className="token-list">
            {colors.map(({ name, value }) => (
              <li className="token-row" key={name}>
                <div className="token-row__name">
                  <span
                    aria-hidden="true"
                    className="token-swatch"
                    style={{ backgroundColor: `var(${name})` }}
                  />
                  <code>{name}</code>
                </div>
                <code className="token-row__value">{value}</code>
                <div className="token-copy">
                  <Button
                    aria-label={`${copy.color.copyLabel} ${name}`}
                    className="token-copy__button"
                    disabled={!value}
                    onClick={() => copyToken(name, value)}
                    variant="secondary"
                  >
                    <Icon name="copy" />
                    <span>{copy.color.copyLabel}</span>
                  </Button>
                  <span
                    aria-atomic="true"
                    aria-live="polite"
                    className="token-copy__feedback"
                    data-kind={
                      copyFeedback?.name === name
                        ? copyFeedback.kind
                        : undefined
                    }
                    role="status"
                  >
                    {copyFeedback?.name === name ? copyFeedback.message : ''}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="components-title"
          className="editorial-section"
          id="components"
        >
          <div className="section-intro">
            <p className="eyebrow">{copy.sectionKickers.components}</p>
            <h2 id="components-title">{copy.components.title}</h2>
            <p>{copy.components.description}</p>
          </div>

          <div className="specimen-grid">
            <section aria-labelledby="buttons-title" className="specimen-block">
              <h3 id="buttons-title">{copy.components.buttonsTitle}</h3>
              <p className="text-muted">{copy.components.buttonsDescription}</p>
              <div className="specimen-actions">
                <Button onClick={openProjectForm}>
                  <Icon name="plus" />
                  {copy.components.primaryAction}
                </Button>
                <Button onClick={resetProjectFilters} variant="secondary">
                  {copy.components.secondaryAction}
                </Button>
                <Button disabled variant="secondary">
                  {copy.components.disabledAction}
                </Button>
              </div>
              <p className="specimen-note">{copy.components.loadingNote}</p>
            </section>

            <section aria-labelledby="field-title" className="specimen-block">
              <h3 id="field-title">{copy.components.fieldTitle}</h3>
              <form className="email-form" noValidate onSubmit={submitEmail}>
                <TextField
                  autoComplete="email"
                  className={
                    emailState === 'success' ? 'text-field--success' : ''
                  }
                  error={
                    emailState === 'error'
                      ? copy.components.emailError
                      : undefined
                  }
                  hint={copy.components.emailHint}
                  label={copy.components.emailLabel}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    clearEmailState();
                  }}
                  placeholder={copy.components.emailPlaceholder}
                  required
                  type="email"
                  value={email}
                />
                <div className="email-form__actions">
                  <Button type="submit" variant="secondary">
                    {copy.components.validateEmail}
                  </Button>
                  {emailState === 'success' && (
                    <span className="form-success" role="status">
                      <Icon name="check" />
                      {copy.components.emailSuccess}
                    </span>
                  )}
                </div>
              </form>
            </section>

            <section aria-labelledby="tabs-title" className="specimen-block">
              <h3 id="tabs-title">{copy.components.tabsTitle}</h3>
              <TabBar
                id="component-density"
                items={componentTabs}
                label={copy.components.tabsLabel}
                onSelect={setComponentTab}
                selected={componentTab}
              />
              <div
                aria-labelledby={`component-density-${componentTab}`}
                className={`tab-specimen tab-specimen--${componentTab}`}
                id="component-density-panel"
                role="tabpanel"
                tabIndex={0}
              >
                <strong>{copy.components.tabPanels[componentTab].title}</strong>
                <p>{copy.components.tabPanels[componentTab].description}</p>
              </div>
            </section>

            <section aria-labelledby="status-title" className="specimen-block">
              <h3 id="status-title">{copy.components.statusTitle}</h3>
              <div className="badge-specimens">
                {badgeTones.map((tone) => (
                  <StatusBadge key={tone} tone={tone}>
                    {copy.components.badgeExamples[tone]}
                  </StatusBadge>
                ))}
              </div>
            </section>

            <section
              aria-label={copy.components.emptyTitle}
              className="specimen-block specimen-block--empty"
            >
              <EmptyState
                actionLabel={copy.components.emptyAction}
                description={copy.components.emptyDescription}
                onAction={openProjectForm}
                title={copy.components.emptyTitle}
              />
            </section>

            <section
              aria-labelledby="table-title"
              className="specimen-block specimen-block--wide"
            >
              <h3 id="table-title">{copy.components.tableTitle}</h3>
              <div
                aria-label={copy.components.tableScrollLabel}
                className="data-table-scroll"
                role="region"
                tabIndex={0}
              >
                <table className="data-table">
                  <caption>{copy.components.tableCaption}</caption>
                  <thead>
                    <tr>
                      <th scope="col">
                        {copy.components.tableHeaders.component}
                      </th>
                      <th scope="col">{copy.components.tableHeaders.state}</th>
                      <th scope="col">{copy.components.tableHeaders.token}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {componentRows.map((row) => (
                      <tr key={row.token}>
                        <th scope="row">{row.component}</th>
                        <td>{row.state}</td>
                        <td>
                          <code>{row.token}</code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-shell site-footer__inner">
          <span className="brand__mark" aria-hidden="true">
            W
          </span>
          <p>{copy.components.footer}</p>
          <a className="text-link" href="#top">
            <span>{copy.components.footerBackToTop}</span>
            <Icon name="arrow" />
          </a>
        </div>
      </footer>
    </div>
  );
}
