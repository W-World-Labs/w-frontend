import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../components/Button';
import { Callout } from '../components/Callout';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import {
  SegmentedControl,
  type SegmentedOption,
} from '../components/SegmentedControl';
import { StatusBadge } from '../components/StatusBadge';
import { TextField } from '../components/TextField';
import {
  applyTableDensity,
  loadWorkspaceSettings,
  resetWorkspaceSettings,
  saveWorkspaceSettings,
  type DensityPreference,
  type WorkspaceSettings,
} from '../lib/settings-store';
import { usePreferences } from '../lib/usePreferences';
import { isValidEmail } from '../lib/validation';

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
});

type ApiKeyRecord = {
  id: string;
  name: string;
  prefix: string;
  scope: string;
  lastUsed: { 'zh-CN': string; en: string };
  active: boolean;
};

const initialApiKeys: ApiKeyRecord[] = [
  {
    id: 'key-1',
    name: 'CI Deploy Token',
    prefix: 'wlive_9f4a••••82c1',
    scope: 'pages:write',
    lastUsed: { 'zh-CN': '14 分钟前', en: '14m ago' },
    active: true,
  },
  {
    id: 'key-2',
    name: 'Audit Log Export',
    prefix: 'wlive_3b0e••••19a4',
    scope: 'audit:read',
    lastUsed: { 'zh-CN': '3 天前', en: '3d ago' },
    active: true,
  },
];

const settingsCopy = {
  'zh-CN': {
    title: '系统设置与安全策略',
    subtitle:
      '用于演示企业级后台中的表单分组、开关控件、密钥管理与高危操作确认。',
    sections: {
      general: '常规信息',
      security: '安全与通知',
      keys: 'API 密钥',
      danger: '危险操作',
    },
    generalDesc: '维护工作区基础标识、告警联系人与默认界面密度。',
    orgName: '工作区名称',
    orgSlug: '工作区标识',
    contactEmail: '告警接收邮箱',
    emailError: '请输入有效的邮箱地址。',
    densityLabel: '默认表格密度',
    densities: { comfortable: '标准留白', compact: '紧凑信息' },
    securityDesc: '通过无障碍开关统一配置身份认证与实时通知策略。',
    toggles: {
      sso: {
        title: '强制单点登录（SSO）',
        desc: '所有成员必须通过 W-ID 组织身份提供商登录控制台。',
      },
      mfa: {
        title: '管理员强制双因素认证',
        desc: '未绑定 MFA 的管理员将被降级为只读权限直至完成绑定。',
      },
      alerts: {
        title: 'P95 延迟超阈值即时告警',
        desc: '任意边缘服务连续 3 分钟超过 100 ms 时发送告警通知。',
      },
    },
    keysDesc: '按最小权限签发可撤销令牌，避免在客户端或公开仓库暴露明文。',
    newKey: '签发只读密钥',
    revoke: '撤销',
    revoked: '已撤销',
    active: '生效中',
    dangerTitle: '重置工作区演示状态',
    dangerBody:
      '此操作将恢复所有设置开关与表单字段至出厂默认值，仅影响当前浏览器会话。',
    dangerAction: '恢复默认设置',
    unsaved: '有未保存的更改',
    saved: '设置已保存',
    save: '保存更改',
    reset: '还原',
  },
  en: {
    title: 'Workspace Settings & Security',
    subtitle:
      'Reference pattern for grouped forms, accessible switches, scoped API tokens, and guarded destructive actions.',
    sections: {
      general: 'General',
      security: 'Security & Alerts',
      keys: 'API Keys',
      danger: 'Danger Zone',
    },
    generalDesc:
      'Configure workspace identity, alert contact email, and default table density.',
    orgName: 'Workspace name',
    orgSlug: 'Workspace slug',
    contactEmail: 'Alert contact email',
    emailError: 'Enter a valid email address.',
    densityLabel: 'Default table density',
    densities: { comfortable: 'Comfortable', compact: 'Compact' },
    securityDesc:
      'Accessible switches controlling identity enforcement and operational notifications.',
    toggles: {
      sso: {
        title: 'Enforce Single Sign-On (SSO)',
        desc: 'Require all members to authenticate via the W-ID identity provider.',
      },
      mfa: {
        title: 'Require MFA for admins',
        desc: 'Restrict admin write access until two-factor authentication is enrolled.',
      },
      alerts: {
        title: 'P95 latency breach alerts',
        desc: 'Notify on-call engineers when any edge service exceeds 100 ms for 3 minutes.',
      },
    },
    keysDesc:
      'Issue least-privilege revocable tokens without exposing secrets in client bundles.',
    newKey: 'Issue read-only key',
    revoke: 'Revoke',
    revoked: 'Revoked',
    active: 'Active',
    dangerTitle: 'Reset workspace demo preferences',
    dangerBody:
      'Restores all settings fields and switches in this browser session back to defaults.',
    dangerAction: 'Reset to defaults',
    unsaved: 'Unsaved changes',
    saved: 'Changes saved',
    save: 'Save changes',
    reset: 'Discard',
  },
} as const;

function SettingsPage() {
  const { locale } = usePreferences();
  const copy = settingsCopy[locale];

  const [saved, setSaved] = useState<WorkspaceSettings>(loadWorkspaceSettings);
  const [draft, setDraft] = useState<WorkspaceSettings>(saved);
  const [apiKeys, setApiKeys] = useState<ApiKeyRecord[]>(initialApiKeys);

  const [saveNotice, setSaveNotice] = useState(false);
  const [emailError, setEmailError] = useState(false);

  const isDirty =
    draft.orgName !== saved.orgName ||
    draft.orgSlug !== saved.orgSlug ||
    draft.contactEmail !== saved.contactEmail ||
    draft.density !== saved.density ||
    draft.enforceSso !== saved.enforceSso ||
    draft.requireMfa !== saved.requireMfa ||
    draft.latencyAlerts !== saved.latencyAlerts;

  useEffect(() => {
    applyTableDensity(draft.density);
  }, [draft.density]);

  const densityOptions: SegmentedOption<DensityPreference>[] = [
    { id: 'comfortable', label: copy.densities.comfortable },
    { id: 'compact', label: copy.densities.compact },
  ];

  function updateDraft<Key extends keyof WorkspaceSettings>(
    key: Key,
    value: WorkspaceSettings[Key],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaveNotice(false);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidEmail(draft.contactEmail)) {
      setEmailError(true);
      return;
    }
    setEmailError(false);
    saveWorkspaceSettings(draft);
    setSaved({ ...draft });
    setSaveNotice(true);
  }

  function handleDiscard() {
    setDraft({ ...saved });
    applyTableDensity(saved.density);
    setEmailError(false);
    setSaveNotice(false);
  }

  function handleFactoryReset() {
    const defaults = resetWorkspaceSettings();
    setSaved(defaults);
    setDraft(defaults);
    setEmailError(false);
    setSaveNotice(false);
  }

  function handleIssueKey() {
    const nextNum = apiKeys.length + 1;
    setApiKeys((current) => [
      {
        id: `key-${nextNum}`,
        name: `Metrics Reader #${nextNum}`,
        prefix: `wlive_${String(1000 + nextNum * 37).slice(-4)}••••9d2e`,
        scope: 'metrics:read',
        lastUsed: { 'zh-CN': '刚刚签发', en: 'Just created' },
        active: true,
      },
      ...current,
    ]);
  }

  function handleRevokeKey(id: string) {
    setApiKeys((current) =>
      current.map((key) => (key.id === id ? { ...key, active: false } : key)),
    );
  }

  return (
    <main className="page-shell settings-page">
      <header className="settings-hero">
        <h1>{copy.title}</h1>
        <p className="text-muted">{copy.subtitle}</p>
      </header>

      <div className="settings-layout">
        <nav aria-label={copy.title} className="settings-nav">
          <a href="#settings-general">{copy.sections.general}</a>
          <a href="#settings-security">{copy.sections.security}</a>
          <a href="#settings-keys">{copy.sections.keys}</a>
          <a href="#settings-danger">{copy.sections.danger}</a>
        </nav>

        <form className="settings-stack" noValidate onSubmit={handleSave}>
          <Panel
            description={copy.generalDesc}
            id="settings-general"
            title={copy.sections.general}
          >
            <div className="settings-grid">
              <TextField
                id="settings-org-name"
                label={copy.orgName}
                onChange={(e) => updateDraft('orgName', e.target.value)}
                value={draft.orgName}
              />
              <TextField
                id="settings-org-slug"
                label={copy.orgSlug}
                onChange={(e) => updateDraft('orgSlug', e.target.value)}
                value={draft.orgSlug}
              />
              <TextField
                error={emailError ? copy.emailError : undefined}
                id="settings-contact-email"
                label={copy.contactEmail}
                onChange={(e) => {
                  updateDraft('contactEmail', e.target.value);
                  setEmailError(false);
                }}
                type="email"
                value={draft.contactEmail}
              />
              <div className="settings-control-field">
                <span className="field__label">{copy.densityLabel}</span>
                <SegmentedControl
                  id="settings-density"
                  items={densityOptions}
                  label={copy.densityLabel}
                  onChange={(value) => updateDraft('density', value)}
                  value={draft.density}
                />
              </div>
            </div>
          </Panel>

          <Panel
            description={copy.securityDesc}
            id="settings-security"
            title={copy.sections.security}
          >
            <div className="switch-list">
              {(
                [
                  {
                    id: 'sso',
                    checked: draft.enforceSso,
                    toggle: () => updateDraft('enforceSso', !draft.enforceSso),
                  },
                  {
                    id: 'mfa',
                    checked: draft.requireMfa,
                    toggle: () => updateDraft('requireMfa', !draft.requireMfa),
                  },
                  {
                    id: 'alerts',
                    checked: draft.latencyAlerts,
                    toggle: () =>
                      updateDraft('latencyAlerts', !draft.latencyAlerts),
                  },
                ] as const
              ).map((item) => (
                <div className="switch-row" key={item.id}>
                  <div className="switch-row__copy">
                    <strong>{copy.toggles[item.id].title}</strong>
                    <p className="text-muted">{copy.toggles[item.id].desc}</p>
                  </div>
                  <button
                    aria-checked={item.checked}
                    aria-label={copy.toggles[item.id].title}
                    className="w-switch"
                    onClick={item.toggle}
                    role="switch"
                    type="button"
                  >
                    <span aria-hidden="true" className="w-switch__thumb" />
                  </button>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            actions={
              <Button
                onClick={handleIssueKey}
                size="sm"
                type="button"
                variant="secondary"
              >
                <Icon name="key" />
                <span>{copy.newKey}</span>
              </Button>
            }
            description={copy.keysDesc}
            id="settings-keys"
            title={copy.sections.keys}
          >
            <div
              aria-label={copy.sections.keys}
              className="data-table-scroll"
              role="region"
              tabIndex={0}
            >
              <table
                className="data-table admin-table"
                data-density={draft.density}
              >
                <tbody>
                  {apiKeys.map((key) => (
                    <tr key={key.id}>
                      <td>
                        <div className="member-cell">
                          <strong>{key.name}</strong>
                          <span className="mono-caption">{key.prefix}</span>
                        </div>
                      </td>
                      <td className="mono-caption">{key.scope}</td>
                      <td className="text-muted">{key.lastUsed[locale]}</td>
                      <td>
                        <StatusBadge tone={key.active ? 'success' : 'neutral'}>
                          {key.active ? copy.active : copy.revoked}
                        </StatusBadge>
                      </td>
                      <td className="align-right">
                        <Button
                          disabled={!key.active}
                          onClick={() => handleRevokeKey(key.id)}
                          size="sm"
                          variant="ghost"
                        >
                          {copy.revoke}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel id="settings-danger" title={copy.sections.danger}>
            <Callout title={copy.dangerTitle} tone="danger">
              <p>{copy.dangerBody}</p>
              <div className="danger-actions">
                <Button
                  onClick={handleFactoryReset}
                  size="sm"
                  type="button"
                  variant="danger"
                >
                  {copy.dangerAction}
                </Button>
              </div>
            </Callout>
          </Panel>

          <div className="settings-savebar" role="status">
            <span className="text-muted">
              {isDirty ? copy.unsaved : saveNotice ? copy.saved : ''}
            </span>
            <div className="settings-savebar__actions">
              <Button
                disabled={!isDirty}
                onClick={handleDiscard}
                size="sm"
                type="button"
                variant="ghost"
              >
                {copy.reset}
              </Button>
              <Button
                disabled={!isDirty}
                size="sm"
                type="submit"
                variant="primary"
              >
                {copy.save}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
