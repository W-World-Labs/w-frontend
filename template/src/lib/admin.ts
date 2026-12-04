import type { Locale } from './preferences';
import { isValidEmail } from './validation';

export type AdminSection = 'overview' | 'services' | 'members' | 'audit';
export type TimeRange = '7d' | '30d' | '90d';
export type ServiceStatus = 'healthy' | 'warning' | 'paused';
export type MemberRole = 'owner' | 'admin' | 'member' | 'viewer';
export type AuditSeverity = 'info' | 'success' | 'warning';

export type AdminService = {
  id: string;
  name: string;
  region: string;
  owner: string;
  status: ServiceStatus;
  latencyMs: number;
  requestsPerMin: number;
  cpuPercent: number;
  memoryPercent: number;
  version: string;
  updatedAgo: { 'zh-CN': string; en: string };
};

export type AdminMember = {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  team: { 'zh-CN': string; en: string };
  lastActive: { 'zh-CN': string; en: string };
  mfaEnabled: boolean;
};

export type AuditEntry = {
  id: string;
  timestamp: string;
  actor: string;
  action: { 'zh-CN': string; en: string };
  target: string;
  region: string;
  severity: AuditSeverity;
};

export type KpiMetric = {
  id: 'workspaces' | 'requests' | 'latency' | 'errors';
  value: string;
  delta: string;
  positive: boolean;
};

export type ThroughputPoint = {
  label: string;
  value: number;
  requestsLabel: string;
};

export const initialServices: AdminService[] = [
  {
    id: 'svc-gateway-01',
    name: 'Edge API Gateway',
    region: 'ap-east-1',
    owner: 'Lin Wei',
    status: 'healthy',
    latencyMs: 34,
    requestsPerMin: 18420,
    cpuPercent: 42,
    memoryPercent: 58,
    version: 'v2.14.3',
    updatedAgo: { 'zh-CN': '12 分钟前', en: '12m ago' },
  },
  {
    id: 'svc-auth-02',
    name: 'W-ID Identity Broker',
    region: 'us-west-2',
    owner: 'Maya Chen',
    status: 'healthy',
    latencyMs: 41,
    requestsPerMin: 9640,
    cpuPercent: 31,
    memoryPercent: 49,
    version: 'v3.2.0',
    updatedAgo: { 'zh-CN': '38 分钟前', en: '38m ago' },
  },
  {
    id: 'svc-mail-03',
    name: 'W-Mail Worker Relay',
    region: 'eu-central-1',
    owner: 'Hao Zhang',
    status: 'warning',
    latencyMs: 118,
    requestsPerMin: 6210,
    cpuPercent: 79,
    memoryPercent: 74,
    version: 'v1.9.8',
    updatedAgo: { 'zh-CN': '2 小时前', en: '2h ago' },
  },
  {
    id: 'svc-media-04',
    name: 'Asset Transform Pipeline',
    region: 'ap-northeast-1',
    owner: 'Sora Sato',
    status: 'healthy',
    latencyMs: 52,
    requestsPerMin: 4380,
    cpuPercent: 47,
    memoryPercent: 61,
    version: 'v1.4.2',
    updatedAgo: { 'zh-CN': '5 小时前', en: '5h ago' },
  },
  {
    id: 'svc-sandbox-05',
    name: 'Preview Build Runner',
    region: 'us-east-1',
    owner: 'Alex Rivera',
    status: 'paused',
    latencyMs: 0,
    requestsPerMin: 0,
    cpuPercent: 4,
    memoryPercent: 18,
    version: 'v0.19.1',
    updatedAgo: { 'zh-CN': '昨天', en: 'Yesterday' },
  },
];

export const initialMembers: AdminMember[] = [
  {
    id: 'mem-01',
    name: 'Lin Wei',
    email: 'lin.wei@w-world.dev',
    role: 'owner',
    team: { 'zh-CN': '核心平台', en: 'Core Platform' },
    lastActive: { 'zh-CN': '刚刚', en: 'Just now' },
    mfaEnabled: true,
  },
  {
    id: 'mem-02',
    name: 'Maya Chen',
    email: 'maya.chen@w-world.dev',
    role: 'admin',
    team: { 'zh-CN': '设计系统', en: 'Design Systems' },
    lastActive: { 'zh-CN': '15 分钟前', en: '15m ago' },
    mfaEnabled: true,
  },
  {
    id: 'mem-03',
    name: 'Hao Zhang',
    email: 'hao.zhang@w-world.dev',
    role: 'member',
    team: { 'zh-CN': '基础设施', en: 'Infrastructure' },
    lastActive: { 'zh-CN': '1 小时前', en: '1h ago' },
    mfaEnabled: true,
  },
  {
    id: 'mem-04',
    name: 'Sora Sato',
    email: 'sora.sato@w-world.dev',
    role: 'viewer',
    team: { 'zh-CN': '质量保障', en: 'Quality Assurance' },
    lastActive: { 'zh-CN': '昨天', en: 'Yesterday' },
    mfaEnabled: false,
  },
];

export const initialAuditEntries: AuditEntry[] = [
  {
    id: 'aud-904',
    timestamp: '10:42:18',
    actor: 'lin.wei@w-world.dev',
    action: {
      'zh-CN': '发布生产版本 v2.14.3',
      en: 'Deployed production release v2.14.3',
    },
    target: 'svc-gateway-01',
    region: 'ap-east-1',
    severity: 'success',
  },
  {
    id: 'aud-903',
    timestamp: '10:18:05',
    actor: 'system:autoscaler',
    action: {
      'zh-CN': '触发 P95 延迟告警阈值 (>100 ms)',
      en: 'Triggered P95 latency alert (>100 ms)',
    },
    target: 'svc-mail-03',
    region: 'eu-central-1',
    severity: 'warning',
  },
  {
    id: 'aud-902',
    timestamp: '09:51:40',
    actor: 'maya.chen@w-world.dev',
    action: {
      'zh-CN': '更新角色权限策略（设计系统组）',
      en: 'Updated role policy (Design Systems)',
    },
    target: 'policy/design-editors',
    region: 'global',
    severity: 'info',
  },
  {
    id: 'aud-901',
    timestamp: '09:12:22',
    actor: 'alex.rivera@w-world.dev',
    action: {
      'zh-CN': '手动暂停预览构建节点',
      en: 'Paused preview build runner',
    },
    target: 'svc-sandbox-05',
    region: 'us-east-1',
    severity: 'info',
  },
];

export const kpiByRange: Record<TimeRange, readonly KpiMetric[]> = {
  '7d': [
    { id: 'workspaces', value: '128', delta: '+12.4%', positive: true },
    { id: 'requests', value: '1.42M', delta: '+8.1%', positive: true },
    { id: 'latency', value: '42 ms', delta: '-6.2%', positive: true },
    { id: 'errors', value: '0.03%', delta: '-0.01%', positive: true },
  ],
  '30d': [
    { id: 'workspaces', value: '146', delta: '+19.8%', positive: true },
    { id: 'requests', value: '5.84M', delta: '+14.3%', positive: true },
    { id: 'latency', value: '46 ms', delta: '-3.4%', positive: true },
    { id: 'errors', value: '0.04%', delta: '+0.01%', positive: false },
  ],
  '90d': [
    { id: 'workspaces', value: '164', delta: '+34.0%', positive: true },
    { id: 'requests', value: '16.9M', delta: '+28.7%', positive: true },
    { id: 'latency', value: '49 ms', delta: '-11.5%', positive: true },
    { id: 'errors', value: '0.05%', delta: '-0.02%', positive: true },
  ],
};

export const throughputByRange: Record<TimeRange, readonly ThroughputPoint[]> =
  {
    '7d': [
      { label: '01', value: 52, requestsLabel: '162k' },
      { label: '02', value: 64, requestsLabel: '198k' },
      { label: '03', value: 58, requestsLabel: '181k' },
      { label: '04', value: 76, requestsLabel: '234k' },
      { label: '05', value: 88, requestsLabel: '271k' },
      { label: '06', value: 71, requestsLabel: '219k' },
      { label: '07', value: 94, requestsLabel: '289k' },
      { label: '08', value: 83, requestsLabel: '254k' },
      { label: '09', value: 79, requestsLabel: '243k' },
      { label: '10', value: 91, requestsLabel: '281k' },
      { label: '11', value: 86, requestsLabel: '265k' },
      { label: '12', value: 98, requestsLabel: '302k' },
    ],
    '30d': [
      { label: 'W1', value: 61, requestsLabel: '1.12M' },
      { label: 'W2', value: 68, requestsLabel: '1.25M' },
      { label: 'W3', value: 74, requestsLabel: '1.38M' },
      { label: 'W4', value: 82, requestsLabel: '1.51M' },
      { label: 'W5', value: 79, requestsLabel: '1.46M' },
      { label: 'W6', value: 88, requestsLabel: '1.62M' },
      { label: 'W7', value: 93, requestsLabel: '1.71M' },
      { label: 'W8', value: 85, requestsLabel: '1.57M' },
      { label: 'W9', value: 90, requestsLabel: '1.66M' },
      { label: 'W10', value: 96, requestsLabel: '1.77M' },
      { label: 'W11', value: 89, requestsLabel: '1.64M' },
      { label: 'W12', value: 100, requestsLabel: '1.84M' },
    ],
    '90d': [
      { label: 'M1', value: 48, requestsLabel: '4.1M' },
      { label: 'M2', value: 55, requestsLabel: '4.6M' },
      { label: 'M3', value: 62, requestsLabel: '5.1M' },
      { label: 'M4', value: 67, requestsLabel: '5.5M' },
      { label: 'M5', value: 73, requestsLabel: '5.9M' },
      { label: 'M6', value: 70, requestsLabel: '5.7M' },
      { label: 'M7', value: 78, requestsLabel: '6.3M' },
      { label: 'M8', value: 84, requestsLabel: '6.8M' },
      { label: 'M9', value: 82, requestsLabel: '6.6M' },
      { label: 'M10', value: 91, requestsLabel: '7.4M' },
      { label: 'M11', value: 95, requestsLabel: '7.7M' },
      { label: 'M12', value: 100, requestsLabel: '8.1M' },
    ],
  };

export function filterAdminServices(
  services: readonly AdminService[],
  statusFilter: 'all' | ServiceStatus,
  query: string,
): AdminService[] {
  const normalized = query.trim().toLowerCase();

  return services.filter((service) => {
    if (statusFilter !== 'all' && service.status !== statusFilter) {
      return false;
    }

    if (!normalized) {
      return true;
    }

    return (
      service.name.toLowerCase().includes(normalized) ||
      service.id.toLowerCase().includes(normalized) ||
      service.region.toLowerCase().includes(normalized) ||
      service.owner.toLowerCase().includes(normalized)
    );
  });
}

export function toggleServicePause(status: ServiceStatus): ServiceStatus {
  return status === 'paused' ? 'healthy' : 'paused';
}

export function cycleMemberRole(role: MemberRole): MemberRole {
  if (role === 'owner') return 'owner';
  if (role === 'admin') return 'member';
  if (role === 'member') return 'viewer';
  return 'admin';
}

export function validateServiceName(
  rawName: string,
  existingNames: readonly string[],
): 'empty' | 'duplicate' | null {
  const trimmed = rawName.trim();
  if (!trimmed) {
    return 'empty';
  }
  if (existingNames.some((n) => n.toLowerCase() === trimmed.toLowerCase())) {
    return 'duplicate';
  }
  return null;
}

export function validateInviteEmail(
  rawEmail: string,
  existingEmails: readonly string[],
): 'invalid' | 'duplicate' | null {
  const trimmed = rawEmail.trim();
  if (!isValidEmail(trimmed)) {
    return 'invalid';
  }
  if (existingEmails.some((e) => e.toLowerCase() === trimmed.toLowerCase())) {
    return 'duplicate';
  }
  return null;
}

export const adminCopy: Record<
  Locale,
  {
    workspaceName: string;
    workspaceEnv: string;
    operational: string;
    navLabel: string;
    sections: Record<AdminSection, string>;
    settingsShortcut: string;
    ranges: Record<TimeRange, string>;
    rangeLabel: string;
    kpiLabels: Record<KpiMetric['id'], { label: string; hint: string }>;
    chartTitle: string;
    chartSubtitle: string;
    chartPeak: string;
    servicesTitle: string;
    servicesDesc: string;
    newService: string;
    searchServices: string;
    statusFilterLabel: string;
    statusFilters: Record<'all' | ServiceStatus, string>;
    statusNames: Record<ServiceStatus, string>;
    columns: {
      service: string;
      region: string;
      latency: string;
      rpm: string;
      status: string;
      action: string;
    };
    pause: string;
    resume: string;
    emptyServicesTitle: string;
    emptyServicesDesc: string;
    resetFilters: string;
    inspectorTitle: string;
    inspectorEmpty: string;
    copyId: string;
    copied: string;
    ownerLabel: string;
    versionLabel: string;
    updatedLabel: string;
    cpuLabel: string;
    memoryLabel: string;
    openSettings: string;
    createServiceTitle: string;
    serviceNameLabel: string;
    serviceNamePlaceholder: string;
    serviceRegionLabel: string;
    createConfirm: string;
    cancel: string;
    serviceErrors: { empty: string; duplicate: string };
    membersTitle: string;
    membersDesc: string;
    inviteMember: string;
    inviteEmailLabel: string;
    inviteEmailPlaceholder: string;
    inviteConfirm: string;
    inviteErrors: { invalid: string; duplicate: string };
    memberColumns: {
      member: string;
      team: string;
      role: string;
      mfa: string;
      lastActive: string;
      action: string;
    };
    roleNames: Record<MemberRole, string>;
    mfaOn: string;
    mfaOff: string;
    cycleRole: string;
    ownerLocked: string;
    auditTitle: string;
    auditDesc: string;
    auditSeverity: Record<AuditSeverity, string>;
  }
> = {
  'zh-CN': {
    workspaceName: 'W-World-Labs',
    workspaceEnv: '生产控制台 · ap-east',
    operational: '99.98% 正常运行',
    navLabel: '后台导航',
    sections: {
      overview: '运行总览',
      services: '服务与节点',
      members: '成员与权限',
      audit: '审计日志',
    },
    settingsShortcut: '前往系统设置',
    ranges: { '7d': '近 7 天', '30d': '近 30 天', '90d': '近 90 天' },
    rangeLabel: '统计周期',
    kpiLabels: {
      workspaces: { label: '活跃工作区', hint: '较上周期增长' },
      requests: { label: '边缘请求量', hint: '全球节点聚合' },
      latency: { label: 'P95 响应延迟', hint: '目标阈值 < 60 ms' },
      errors: { label: '5xx 错误率', hint: 'SLA 上限 0.10%' },
    },
    chartTitle: '请求吞吐趋势',
    chartSubtitle:
      '按时间分段汇总的边缘网关请求分布，悬停或聚焦柱条查看具体数值。',
    chartPeak: '选中区间',
    servicesTitle: '服务实例与节点健康',
    servicesDesc: '点击任意行在右侧检查器查看资源水位、版本与快捷控制。',
    newService: '新建服务',
    searchServices: '按名称、ID、区域或负责人筛选',
    statusFilterLabel: '服务状态筛选',
    statusFilters: {
      all: '全部',
      healthy: '正常',
      warning: '告警',
      paused: '已暂停',
    },
    statusNames: { healthy: '运行中', warning: '高延迟告警', paused: '已暂停' },
    columns: {
      service: '服务',
      region: '区域',
      latency: 'P95 延迟',
      rpm: '请求 / 分',
      status: '状态',
      action: '操作',
    },
    pause: '暂停',
    resume: '恢复',
    emptyServicesTitle: '没有匹配的服务实例',
    emptyServicesDesc: '调整筛选条件或清空搜索关键词后即可恢复全部列表。',
    resetFilters: '重置筛选',
    inspectorTitle: '实例检查器',
    inspectorEmpty: '从左侧列表选择任意服务以查看详情。',
    copyId: '复制 ID',
    copied: '已复制',
    ownerLabel: '负责人',
    versionLabel: '当前版本',
    updatedLabel: '最近变更',
    cpuLabel: 'CPU 水位',
    memoryLabel: '内存水位',
    openSettings: '配置告警策略',
    createServiceTitle: '注册新服务实例',
    serviceNameLabel: '服务名称',
    serviceNamePlaceholder: '例如：Realtime Search Worker',
    serviceRegionLabel: '部署区域',
    createConfirm: '创建实例',
    cancel: '取消',
    serviceErrors: {
      empty: '请输入服务名称。',
      duplicate: '已存在同名服务实例。',
    },
    membersTitle: '成员与访问角色',
    membersDesc: '按最小权限原则分配角色，并统一跟踪 MFA 安全覆盖率。',
    inviteMember: '邀请成员',
    inviteEmailLabel: '工作邮箱',
    inviteEmailPlaceholder: 'name@w-world.dev',
    inviteConfirm: '发送邀请',
    inviteErrors: {
      invalid: '请输入有效的工作邮箱地址。',
      duplicate: '该邮箱已在成员列表中。',
    },
    memberColumns: {
      member: '成员',
      team: '团队',
      role: '角色',
      mfa: 'MFA',
      lastActive: '最近活跃',
      action: '权限调整',
    },
    roleNames: {
      owner: '所有者',
      admin: '管理员',
      member: '成员',
      viewer: '只读',
    },
    mfaOn: '已启用',
    mfaOff: '未绑定',
    cycleRole: '切换角色',
    ownerLocked: '受保护',
    auditTitle: '近期安全与运维审计',
    auditDesc: '关键发布、策略变更与异常告警均按时间倒序记录。',
    auditSeverity: { info: '记录', success: '发布', warning: '告警' },
  },
  en: {
    workspaceName: 'W-World-Labs',
    workspaceEnv: 'Production · ap-east',
    operational: '99.98% Operational',
    navLabel: 'Admin navigation',
    sections: {
      overview: 'Overview',
      services: 'Services',
      members: 'Members & Access',
      audit: 'Audit Log',
    },
    settingsShortcut: 'Workspace Settings',
    ranges: { '7d': '7D', '30d': '30D', '90d': '90D' },
    rangeLabel: 'Reporting range',
    kpiLabels: {
      workspaces: { label: 'Active Workspaces', hint: 'Period over period' },
      requests: { label: 'Edge Requests', hint: 'Global PoP aggregate' },
      latency: { label: 'P95 Latency', hint: 'Target < 60 ms' },
      errors: { label: '5xx Error Rate', hint: 'SLA ceiling 0.10%' },
    },
    chartTitle: 'Request Throughput',
    chartSubtitle:
      'Aggregated edge gateway volume across intervals. Hover or focus any bar to inspect.',
    chartPeak: 'Selected bucket',
    servicesTitle: 'Service Fleet & Node Health',
    servicesDesc:
      'Select any row to inspect live quotas, release version, and quick controls.',
    newService: 'New Service',
    searchServices: 'Filter by name, ID, region, or owner',
    statusFilterLabel: 'Filter by service status',
    statusFilters: {
      all: 'All',
      healthy: 'Healthy',
      warning: 'Warning',
      paused: 'Paused',
    },
    statusNames: {
      healthy: 'Healthy',
      warning: 'High latency',
      paused: 'Paused',
    },
    columns: {
      service: 'Service',
      region: 'Region',
      latency: 'P95',
      rpm: 'Req / min',
      status: 'Status',
      action: 'Action',
    },
    pause: 'Pause',
    resume: 'Resume',
    emptyServicesTitle: 'No matching services',
    emptyServicesDesc: 'Clear the search query or switch status filters.',
    resetFilters: 'Reset filters',
    inspectorTitle: 'Service Inspector',
    inspectorEmpty: 'Select a service row to inspect details.',
    copyId: 'Copy ID',
    copied: 'Copied',
    ownerLabel: 'Owner',
    versionLabel: 'Release',
    updatedLabel: 'Updated',
    cpuLabel: 'CPU utilization',
    memoryLabel: 'Memory utilization',
    openSettings: 'Alert policies',
    createServiceTitle: 'Register New Service',
    serviceNameLabel: 'Service name',
    serviceNamePlaceholder: 'e.g. Realtime Search Worker',
    serviceRegionLabel: 'Region',
    createConfirm: 'Create service',
    cancel: 'Cancel',
    serviceErrors: {
      empty: 'Enter a service name.',
      duplicate: 'A service with this name already exists.',
    },
    membersTitle: 'Members & Access Control',
    membersDesc:
      'Enforce least-privilege roles and monitor MFA enrollment across teams.',
    inviteMember: 'Invite Member',
    inviteEmailLabel: 'Work email',
    inviteEmailPlaceholder: 'name@w-world.dev',
    inviteConfirm: 'Send invite',
    inviteErrors: {
      invalid: 'Enter a valid work email address.',
      duplicate: 'This email is already in the workspace.',
    },
    memberColumns: {
      member: 'Member',
      team: 'Team',
      role: 'Role',
      mfa: 'MFA',
      lastActive: 'Last active',
      action: 'Role',
    },
    roleNames: {
      owner: 'Owner',
      admin: 'Admin',
      member: 'Member',
      viewer: 'Viewer',
    },
    mfaOn: 'Enabled',
    mfaOff: 'Missing',
    cycleRole: 'Cycle role',
    ownerLocked: 'Protected',
    auditTitle: 'Security & Operations Audit',
    auditDesc:
      'Production releases, policy updates, and threshold alerts in reverse chronological order.',
    auditSeverity: { info: 'Event', success: 'Release', warning: 'Alert' },
  },
};
