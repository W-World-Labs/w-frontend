import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Button } from '../components/Button';
import { Callout } from '../components/Callout';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import {
  SegmentedControl,
  type SegmentedOption,
} from '../components/SegmentedControl';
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
import {
  messages,
  type ColorGroupId,
  type ComponentTab,
  type TypographyRole,
} from '../lib/showcase-copy';
import { isValidEmail } from '../lib/validation';
import {
  filterProjects,
  nextProjectStatus,
  validateProjectName,
  type ProjectNameError,
  type ProjectRecord,
  type ProjectStatus,
  type ProjectView,
} from '../lib/workspace';

export const Route = createFileRoute('/')({ component: HomePage });

const initialProjects: ProjectRecord[] = [
  {
    id: 1,
    code: 'WDS-01',
    name: 'W Design System',
    description: 'design',
    status: 'active',
    updated: 'today',
    starred: true,
    recent: true,
  },
  {
    id: 2,
    code: 'WCP-02',
    name: 'Customer Portal',
    description: 'portal',
    status: 'review',
    updated: 'yesterday',
    starred: false,
    recent: true,
  },
  {
    id: 3,
    code: 'WFN-03',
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

const colorGroups: readonly { id: ColorGroupId; tokens: readonly string[] }[] =
  [
    {
      id: 'surfaces',
      tokens: [
        '--w-color-canvas',
        '--w-color-surface-subtle',
        '--w-color-surface',
        '--w-color-surface-muted',
        '--w-color-surface-raised',
      ],
    },
    {
      id: 'ink',
      tokens: [
        '--w-color-text',
        '--w-color-muted',
        '--w-color-border',
        '--w-color-border-strong',
      ],
    },
    {
      id: 'action',
      tokens: [
        '--w-color-action',
        '--w-color-action-hover',
        '--w-color-on-action',
        '--w-color-accent',
        '--w-color-accent-soft',
      ],
    },
    {
      id: 'semantic',
      tokens: [
        '--w-color-success',
        '--w-color-success-soft',
        '--w-color-warning',
        '--w-color-warning-soft',
        '--w-color-danger',
        '--w-color-danger-soft',
      ],
    },
  ];

const typographyOrder: readonly TypographyRole[] = [
  'display',
  'headline',
  'title',
  'body',
  'label',
  'caption',
];

const projectViewOrder: readonly ProjectView[] = ['all', 'recent', 'starred'];
const componentTabOrder: readonly ComponentTab[] = [
  'standard',
  'compact',
  'quiet',
];

function HomePage() {
  const [theme, updateTheme] = useState<Theme>(readThemeFromDocument);
  const [locale, updateLocale] = useState<Locale>(readLocaleFromDocument);
  const [projects, setProjects] = useState<ProjectRecord[]>(initialProjects);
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
  const [previewLoading, setPreviewLoading] = useState(false);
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

  const viewCounts: Record<ProjectView, number> = useMemo(
    () => ({
      all: projects.length,
      recent: projects.filter((project) => project.recent).length,
      starred: projects.filter((project) => project.starred).length,
    }),
    [projects],
  );

  const localizedProjects = useMemo(
    () =>
      projects.map((project) =>
        project.description === 'local'
          ? project
          : {
              ...project,
              name: copy.workspace.sampleNames[project.description],
            },
      ),
    [projects, copy.workspace.sampleNames],
  );

  const filteredProjects = useMemo(
    () => filterProjects(localizedProjects, projectView, searchQuery),
    [localizedProjects, projectView, searchQuery],
  );

  const selectedProject =
    filteredProjects.find((project) => project.id === selectedProjectId) ??
    filteredProjects[0] ??
    null;

  const tokenValues = useMemo(() => {
    // Re-read computed CSS tokens whenever theme changes
    void theme;
    const style = getComputedStyle(document.documentElement);
    const map: Record<string, string> = {};
    for (const group of colorGroups) {
      for (const name of group.tokens) {
        map[name] = style.getPropertyValue(name).trim();
      }
    }
    return map;
  }, [theme]);

  const projectSegments: SegmentedOption<ProjectView>[] = projectViewOrder.map(
    (id) => ({
      id,
      label: copy.workspace.views[id],
    }),
  );

  const componentTabs: TabOption<ComponentTab>[] = componentTabOrder.map(
    (id) => ({
      id,
      label: copy.components.tabs[id],
    }),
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
    if (projects[0]) {
      setSelectedProjectId(projects[0].id);
    }
  }

  function toggleStarProject(id: number) {
    setProjects((current) =>
      current.map((project) =>
        project.id === id ? { ...project, starred: !project.starred } : project,
      ),
    );
  }

  function cycleSelectedProjectStatus(id: number) {
    setProjects((current) =>
      current.map((project) =>
        project.id === id
          ? {
              ...project,
              status: nextProjectStatus(project.status),
              updated: 'justNow',
              recent: true,
            }
          : project,
      ),
    );
  }

  async function submitProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = validateProjectName(
      projectName,
      localizedProjects.map((project) => project.name),
    );

    if (error) {
      setProjectNameError(error);
      return;
    }

    const name = projectName.trim();
    setProjectNameError(null);
    setIsSubmittingProject(true);
    await new Promise<void>((resolve) => window.setTimeout(resolve, 360));

    const id = nextProjectId.current;
    const project: ProjectRecord = {
      id,
      code: `WPR-${String(id).padStart(2, '0')}`,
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
            <span className="brand__tag">v1</span>
          </a>

          <nav aria-label={copy.navigationLabel} className="site-nav">
            <a href="#workspace">{copy.navigation.workspace}</a>
            <a href="#surfaces">{copy.navigation.surfaces}</a>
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
              size="sm"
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
              size="sm"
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
            <p className="hero__pill">
              <span aria-hidden="true" className="hero__pill-dot" />
              <span>{copy.hero.eyebrow}</span>
            </p>
            <h1 id="hero-title">
              <span>{copy.hero.titleFirst}</span>
              <span>{copy.hero.titleSecond}</span>
            </h1>
            <p className="hero__description">{copy.hero.description}</p>
            <div className="hero__actions">
              <a
                className="button button--primary button--lg"
                href="#workspace"
              >
                <span className="button__content">
                  {copy.hero.primaryAction}
                  <Icon name="arrow" />
                </span>
              </a>
              <a
                className="button button--secondary button--lg"
                href="#surfaces"
              >
                <span className="button__content">
                  <Icon name="layers" />
                  {copy.hero.secondaryAction}
                </span>
              </a>
            </div>
          </div>

          <div className="hero__pillars">
            <div className="hero__pillar">
              <span className="hero__pillar-label">
                {copy.hero.pillars.surfaces.label}
              </span>
              <span className="hero__pillar-value">
                {copy.hero.pillars.surfaces.value}
              </span>
            </div>
            <div className="hero__pillar">
              <span className="hero__pillar-label">
                {copy.hero.pillars.contrast.label}
              </span>
              <span className="hero__pillar-value">
                {copy.hero.pillars.contrast.value}
              </span>
            </div>
            <div className="hero__pillar">
              <span className="hero__pillar-label">
                {copy.hero.pillars.stack.label}
              </span>
              <span className="hero__pillar-value">
                {copy.hero.pillars.stack.value}
              </span>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="workspace-heading"
          className="workspace-section"
          id="workspace"
        >
          <div className="workspace-section__intro">
            <div>
              <p className="eyebrow">{copy.workspace.eyebrow}</p>
              <h2 id="workspace-heading">{copy.workspace.title}</h2>
              <p>{copy.workspace.description}</p>
            </div>
          </div>

          <div className="workspace-window">
            <aside
              aria-label={copy.workspace.projectViews}
              className="workspace-rail"
            >
              <div>
                <div className="workspace-identity">
                  <span aria-hidden="true" className="workspace-identity__mark">
                    W
                  </span>
                  <div className="workspace-identity__copy">
                    <strong>{copy.workspace.spaceName}</strong>
                    <span>{copy.workspace.spacePlan}</span>
                  </div>
                </div>

                <div className="rail-nav">
                  <p className="rail-nav__label">
                    {copy.workspace.projectViews}
                  </p>
                  {projectViewOrder.map((viewId) => (
                    <button
                      aria-pressed={projectView === viewId}
                      className="rail-nav__item"
                      key={viewId}
                      onClick={() => setProjectView(viewId)}
                      type="button"
                    >
                      <span>{copy.workspace.views[viewId]}</span>
                      <span className="rail-nav__count">
                        {viewCounts[viewId]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rail-footer">
                <span aria-hidden="true" className="rail-footer__dot" />
                <span>{copy.workspace.localBadge}</span>
              </div>
            </aside>

            <div className="workspace-main">
              <div className="workspace-toolbar">
                <div className="workspace-mobile-views">
                  <SegmentedControl
                    id="mobile-project-view"
                    items={projectSegments}
                    label={copy.workspace.projectViews}
                    onChange={setProjectView}
                    value={projectView}
                  />
                </div>
                <div className="workspace-toolbar__controls">
                  <div className="workspace-search">
                    <TextField
                      hideLabel
                      id="workspace-search"
                      label={copy.workspace.searchLabel}
                      leadingIcon={<Icon name="search" />}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder={copy.workspace.searchPlaceholder}
                      type="search"
                      value={searchQuery}
                    />
                  </div>
                  <Button
                    aria-controls={
                      isCreateOpen ? 'project-create-form' : undefined
                    }
                    aria-expanded={isCreateOpen}
                    disabled={isSubmittingProject}
                    onClick={isCreateOpen ? closeProjectForm : openProjectForm}
                  >
                    <Icon name={isCreateOpen ? 'x' : 'plus'} />
                    {isCreateOpen
                      ? copy.workspace.closeForm
                      : copy.workspace.newProject}
                  </Button>
                </div>
              </div>

              {isCreateOpen && (
                <div className="project-create-drawer">
                  <form
                    className="project-create-form"
                    id="project-create-form"
                    noValidate
                    onSubmit={submitProject}
                  >
                    <TextField
                      disabled={isSubmittingProject}
                      error={
                        projectNameError
                          ? copy.workspace.errors[projectNameError]
                          : undefined
                      }
                      hint={copy.workspace.nameHint}
                      id="new-project-name"
                      label={copy.workspace.nameLabel}
                      onChange={(event) => {
                        setProjectName(event.target.value);
                        if (projectNameError) {
                          setProjectNameError(null);
                        }
                      }}
                      placeholder={copy.workspace.namePlaceholder}
                      value={projectName}
                    />
                    <div className="project-create-form__actions">
                      <Button
                        disabled={isSubmittingProject}
                        onClick={closeProjectForm}
                        variant="secondary"
                      >
                        {copy.workspace.cancel}
                      </Button>
                      <Button
                        loading={isSubmittingProject}
                        loadingLabel={copy.workspace.creating}
                        type="submit"
                      >
                        {copy.workspace.createSubmit}
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {createdProjectName && (
                <p className="feedback-line" role="status">
                  <Icon name="check" />
                  <span>
                    {copy.workspace.createdNotice} {createdProjectName}
                  </span>
                </p>
              )}

              <div className="workspace-results">
                {filteredProjects.length === 0 ? (
                  <EmptyState
                    actionLabel={copy.workspace.resetFilters}
                    description={copy.workspace.emptyDescription}
                    onAction={resetProjectFilters}
                    title={copy.workspace.emptyTitle}
                  />
                ) : (
                  <ul className="project-list">
                    {filteredProjects.map((project) => (
                      <li key={project.id}>
                        <button
                          aria-pressed={selectedProject?.id === project.id}
                          className="project-row"
                          onClick={() => setSelectedProjectId(project.id)}
                          type="button"
                        >
                          <div className="project-row__main">
                            <div className="project-row__title-line">
                              <span className="project-row__code">
                                {project.code}
                              </span>
                              <strong>{project.name}</strong>
                              {project.starred && (
                                <span
                                  aria-hidden="true"
                                  className="project-row__star"
                                >
                                  <Icon name="star" />
                                </span>
                              )}
                            </div>
                            <span className="project-row__description">
                              {copy.workspace.descriptions[project.description]}
                            </span>
                          </div>
                          <div className="project-row__meta">
                            <StatusBadge tone={statusTones[project.status]}>
                              {copy.workspace.statuses[project.status]}
                            </StatusBadge>
                            <span className="project-row__updated">
                              {copy.workspace.updated[project.updated]}
                            </span>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <aside
              aria-label={copy.workspace.selectedProject}
              className="workspace-inspector"
            >
              {selectedProject ? (
                <div className="project-detail">
                  <div className="project-detail__header">
                    <p className="eyebrow">{copy.workspace.selectedProject}</p>
                    <StatusBadge tone={statusTones[selectedProject.status]}>
                      {copy.workspace.statuses[selectedProject.status]}
                    </StatusBadge>
                  </div>

                  <h3>{selectedProject.name}</h3>
                  <p className="project-detail__summary">
                    {copy.workspace.descriptions[selectedProject.description]}
                  </p>

                  <div className="project-detail__actions">
                    <Button
                      onClick={() => toggleStarProject(selectedProject.id)}
                      size="sm"
                      variant="secondary"
                    >
                      <Icon name="star" />
                      {selectedProject.starred
                        ? copy.workspace.unstarAction
                        : copy.workspace.starAction}
                    </Button>
                    <Button
                      onClick={() =>
                        cycleSelectedProjectStatus(selectedProject.id)
                      }
                      size="sm"
                      variant="ghost"
                    >
                      <Icon name="sliders" />
                      {copy.workspace.cycleStatusAction}
                    </Button>
                  </div>

                  <dl className="project-detail__facts">
                    <div>
                      <dt>{copy.workspace.codeLabel}</dt>
                      <dd>{selectedProject.code}</dd>
                    </div>
                    <div>
                      <dt>{copy.workspace.statusLabel}</dt>
                      <dd>{copy.workspace.statuses[selectedProject.status]}</dd>
                    </div>
                    <div>
                      <dt>{copy.workspace.updatedLabel}</dt>
                      <dd>{copy.workspace.updated[selectedProject.updated]}</dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <div className="project-detail">
                  <p className="eyebrow">{copy.workspace.selectedProject}</p>
                  <p className="project-detail__summary">
                    {copy.workspace.emptyDescription}
                  </p>
                </div>
              )}

              <Callout title={copy.workspace.previewNoteTitle} tone="info">
                {copy.workspace.previewNote}
              </Callout>
            </aside>
          </div>
        </section>

        <section
          aria-labelledby="surfaces-heading"
          className="editorial-section"
          id="surfaces"
        >
          <div className="section-intro">
            <p className="eyebrow">{copy.surfaces.eyebrow}</p>
            <h2 id="surfaces-heading">{copy.surfaces.title}</h2>
            <p>{copy.surfaces.description}</p>
          </div>

          <div className="surface-grid">
            <div className="surface-card surface-card--canvas">
              <div className="surface-card__head">
                <strong>{copy.surfaces.tiers.canvas.name}</strong>
                <code>{copy.surfaces.tiers.canvas.token}</code>
              </div>
              <p>{copy.surfaces.tiers.canvas.role}</p>
            </div>
            <div className="surface-card surface-card--subtle">
              <div className="surface-card__head">
                <strong>{copy.surfaces.tiers.subtle.name}</strong>
                <code>{copy.surfaces.tiers.subtle.token}</code>
              </div>
              <p>{copy.surfaces.tiers.subtle.role}</p>
            </div>
            <div className="surface-card surface-card--surface">
              <div className="surface-card__head">
                <strong>{copy.surfaces.tiers.surface.name}</strong>
                <code>{copy.surfaces.tiers.surface.token}</code>
              </div>
              <p>{copy.surfaces.tiers.surface.role}</p>
            </div>
            <div className="surface-card surface-card--raised">
              <div className="surface-card__head">
                <strong>{copy.surfaces.tiers.raised.name}</strong>
                <code>{copy.surfaces.tiers.raised.token}</code>
              </div>
              <p>{copy.surfaces.tiers.raised.role}</p>
            </div>
          </div>

          <Panel title={copy.surfaces.rulesTitle} variant="inset">
            <ul className="rules-list">
              {copy.surfaces.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </Panel>
        </section>

        <section
          aria-labelledby="typography-heading"
          className="editorial-section"
          id="typography"
        >
          <div className="section-intro">
            <p className="eyebrow">{copy.typography.eyebrow}</p>
            <h2 id="typography-heading">{copy.typography.title}</h2>
            <p>{copy.typography.description}</p>
          </div>

          <div className="type-specimens">
            {typeRoles.map((item) => (
              <div className="type-specimen" key={item.role}>
                <div className="type-specimen__meta">
                  <span className="type-specimen__role">{item.label}</span>
                  <code>{item.token}</code>
                  <span>{item.spec}</span>
                </div>
                <p className={`type-sample type-sample--${item.role}`}>
                  {item.sample}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="color-heading"
          className="editorial-section"
          id="color"
        >
          <div className="section-intro">
            <p className="eyebrow">{copy.color.eyebrow}</p>
            <h2 id="color-heading">{copy.color.title}</h2>
            <p>{copy.color.description}</p>
          </div>

          <div className="color-groups">
            {colorGroups.map((group) => {
              const meta = copy.color.groups[group.id];
              return (
                <div className="color-group" key={group.id}>
                  <div className="color-group__head">
                    <h3>{meta.title}</h3>
                    <p>{meta.subtitle}</p>
                  </div>
                  <ul className="token-grid">
                    {group.tokens.map((name) => {
                      const value = tokenValues[name] ?? '';
                      const isRowFeedback = copyFeedback?.name === name;
                      return (
                        <li className="token-tile" key={name}>
                          <span
                            aria-hidden="true"
                            className="token-swatch"
                            style={{ backgroundColor: `var(${name})` }}
                          />
                          <div className="token-tile__info">
                            <code>{name}</code>
                            <span className="token-tile__hex">{value}</span>
                          </div>
                          <div className="token-tile__action">
                            <Button
                              aria-label={
                                isRowFeedback
                                  ? `${name}: ${copyFeedback.message}`
                                  : `${copy.color.copyAction} ${name}`
                              }
                              onClick={() => copyToken(name, value)}
                              size="sm"
                              variant="secondary"
                            >
                              <Icon
                                name={
                                  isRowFeedback &&
                                  copyFeedback.kind === 'success'
                                    ? 'check'
                                    : 'copy'
                                }
                              />
                              <span>
                                {isRowFeedback
                                  ? copyFeedback.message
                                  : copy.color.copyAction}
                              </span>
                            </Button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>

          <p className="color-contrast-note">{copy.color.contrastNote}</p>
          <div aria-live="polite" className="sr-only" role="status">
            {copyFeedback
              ? `${copyFeedback.name}: ${copyFeedback.message}`
              : ''}
          </div>
        </section>

        <section
          aria-labelledby="components-heading"
          className="editorial-section"
          id="components"
        >
          <div className="section-intro">
            <p className="eyebrow">{copy.components.eyebrow}</p>
            <h2 id="components-heading">{copy.components.title}</h2>
            <p>{copy.components.description}</p>
          </div>

          <div className="specimen-grid">
            <div className="specimen-card">
              <div className="specimen-card__head">
                <h3>{copy.components.buttonsTitle}</h3>
                <p className="specimen-card__note">
                  {copy.components.buttonsNote}
                </p>
              </div>
              <div className="specimen-actions">
                <Button
                  loading={previewLoading}
                  loadingLabel={copy.components.loadingButton}
                >
                  {copy.components.primaryButton}
                </Button>
                <Button variant="secondary">
                  {copy.components.secondaryButton}
                </Button>
                <Button variant="ghost">{copy.components.ghostButton}</Button>
                <Button variant="danger">{copy.components.dangerButton}</Button>
                <Button disabled>{copy.components.disabledButton}</Button>
              </div>
              <div className="specimen-divider" />
              <div className="specimen-actions">
                <Button size="sm" variant="secondary">
                  sm
                </Button>
                <Button size="md" variant="secondary">
                  md
                </Button>
                <Button size="lg" variant="secondary">
                  lg
                </Button>
                <Button
                  onClick={() => setPreviewLoading((current) => !current)}
                  size="sm"
                  variant="ghost"
                >
                  {previewLoading
                    ? copy.components.loadingToggleOff
                    : copy.components.loadingToggleOn}
                </Button>
              </div>
              <p className="specimen-card__note">
                {copy.components.sizesLabel}
              </p>
            </div>

            <div className="specimen-card">
              <div className="specimen-card__head">
                <h3>{copy.components.fieldTitle}</h3>
              </div>
              <form className="email-form" noValidate onSubmit={submitEmail}>
                <TextField
                  className={
                    emailState === 'success' ? 'text-field--success' : undefined
                  }
                  error={
                    emailState === 'error'
                      ? copy.components.emailError
                      : undefined
                  }
                  hint={copy.components.emailHint}
                  id="specimen-email"
                  label={copy.components.emailLabel}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (emailState !== 'idle') {
                      setEmailState('idle');
                    }
                  }}
                  placeholder={copy.components.emailPlaceholder}
                  type="email"
                  value={email}
                />
                <div className="email-form__actions">
                  <Button size="sm" type="submit">
                    {copy.components.validateEmail}
                  </Button>
                  {emailState === 'success' && (
                    <span className="form-success" role="status">
                      <Icon name="check" />
                      <span>{copy.components.emailSuccess}</span>
                    </span>
                  )}
                </div>
              </form>
              <div className="specimen-divider" />
              <TextField
                disabled
                id="specimen-disabled"
                label={copy.components.disabledFieldLabel}
                value={copy.components.disabledFieldValue}
              />
            </div>

            <div className="specimen-card">
              <div className="specimen-card__head">
                <h3>{copy.components.tabsTitle}</h3>
                <p className="specimen-card__note">
                  {copy.components.segmentedTitle}
                </p>
              </div>
              <div>
                <SegmentedControl
                  id="density-segment"
                  items={componentTabs}
                  label={copy.components.segmentedLabel}
                  onChange={setComponentTab}
                  value={componentTab}
                />
              </div>
              <TabBar
                id="density-tab"
                items={componentTabs}
                label={copy.components.tabsLabel}
                onSelect={setComponentTab}
                selected={componentTab}
              />
              <div
                aria-labelledby={`density-tab-${componentTab}`}
                className="tab-specimen"
                id="density-tab-panel"
                role="tabpanel"
                tabIndex={0}
              >
                <strong>
                  {copy.components.tabDetails[componentTab].title}
                </strong>
                <p>{copy.components.tabDetails[componentTab].description}</p>
              </div>
            </div>

            <div className="specimen-card">
              <div className="specimen-card__head">
                <h3>{copy.components.badgesTitle}</h3>
              </div>
              <div className="badge-specimens">
                {badgeTones.map((tone) => (
                  <StatusBadge key={tone} tone={tone}>
                    {copy.components.badgeLabels[tone]}
                  </StatusBadge>
                ))}
              </div>
              <div className="specimen-divider" />
              <div className="callout-stack">
                <Callout title={copy.components.calloutInfoTitle} tone="info">
                  {copy.components.calloutInfoBody}
                </Callout>
                <Callout
                  title={copy.components.calloutSuccessTitle}
                  tone="success"
                >
                  {copy.components.calloutSuccessBody}
                </Callout>
              </div>
            </div>

            <div className="specimen-card specimen-card--wide">
              <div className="specimen-card__head">
                <h3>{copy.components.tableTitle}</h3>
              </div>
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
                        {copy.components.tableColumns.surface}
                      </th>
                      <th scope="col">{copy.components.tableColumns.token}</th>
                      <th scope="col">{copy.components.tableColumns.state}</th>
                      <th scope="col">{copy.components.tableColumns.role}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {componentRows.map((row) => (
                      <tr key={row.token}>
                        <th scope="row">{row.surface}</th>
                        <td>
                          <code>{row.token}</code>
                        </td>
                        <td>
                          <StatusBadge
                            tone={
                              row.token === '--w-color-surface-subtle'
                                ? 'warning'
                                : row.token === '--w-color-surface-raised'
                                  ? 'info'
                                  : 'success'
                            }
                          >
                            {row.state}
                          </StatusBadge>
                        </td>
                        <td>{row.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="specimen-card specimen-card--wide">
              <div className="specimen-card__head">
                <h3>{copy.components.emptyTitle}</h3>
              </div>
              <EmptyState
                actionLabel={copy.components.emptyAction}
                description={copy.components.emptyDescription}
                onAction={openProjectForm}
                title={copy.components.emptyHeading}
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-shell site-footer__inner">
          <p>{copy.footer.note}</p>
          <a className="text-link" href="#top">
            {copy.footer.top}
          </a>
        </div>
      </footer>
    </div>
  );
}
