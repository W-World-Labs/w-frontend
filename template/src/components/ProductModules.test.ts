import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PreferencesContext } from '../lib/usePreferences';
import { ProductModulesPage } from '../routes/modules';

function renderWithLocale(locale: 'zh-CN' | 'en') {
  return renderToStaticMarkup(
    createElement(
      PreferencesContext.Provider,
      {
        value: {
          theme: 'light',
          locale,
          toggleTheme: () => {},
          toggleLocale: () => {},
        },
      },
      createElement(ProductModulesPage),
    ),
  );
}

describe('ProductModulesPage', () => {
  it('renders all 8 product modules including Chat Workbench, Multi-Agent DAG, and Knowledge Governance in zh-CN', () => {
    const html = renderWithLocale('zh-CN');

    expect(html).toContain('AI 对话台');
    expect(html).toContain('多 Agent 编排');
    expect(html).toContain('知识库治理');
    expect(html).toContain('多模态标注');
    expect(html).toContain('RSI 自提升闭环');
    expect(html).toContain('多模态数据标注与质检台');
    expect(html).toContain('RSI 自主迭代与评测门禁闭环');
    expect(html).toContain('Prompt 评测台');
    expect(html).toContain('模型路由观测');
    expect(html).toContain('Prompt 调试与双模型评测对比');
    expect(html).toContain('模型路由网关与 Trace 瀑布观测');
    expect(html).toContain('三栏收件箱');
    expect(html).toContain('迭代看板');
    expect(html).toContain('套餐与用量');
    expect(html).toContain('媒体处理台');
    expect(html).toContain('登录与 ⌘K');
    expect(html).toContain('read_csv');
    expect(html).toContain('深度思考');
    expect(html).toContain('多 Agent 协作拓扑与调度');
    expect(html).toContain('知识库解析、切片与治理');
    expect(html).toContain('高密度虚拟数据表套件');
    expect(html).toContain('多面合一项目控制台 · proj-alpha');
    expect(html).toContain('身份、授权与域名治理中心');
    expect(html).toContain('双语营销落地页模板 · W-Platform');
    expect(html).toContain('主机与 GPU 舰队监控');
    expect(html).toContain('WebSSH 终端与组网拓扑');
    expect(html).toContain('对象存储、只读 SQL 与静态发布');
    expect(html).toContain('AI 成本日志、数据血缘与查重台');
    expect(html).toContain('空间地理与态势情报终端');
    expect(html).toContain('3D 数字孪生、CAD 与点云台');
    expect(html).toContain('多路视频墙与频谱瀑布台');
    expect(html).toContain('硬件烧录、多轨录制与同传控制台');
    expect(html).toContain('学术文献、专利权利要求与期刊情报台');
    expect(html).toContain('资产发现、连接监控与安全事件回放台');
    expect(html).toContain('垂直行业工作台：经营财务、量化回测与值班白板');
    expect(html).toContain('团队网盘、端到端加密传输与防误删清理台');
    expect(html).toContain('全真语言机考、深度专注审计与 A/B/C/F 门禁评审台');
    expect(html).toContain('全部领域');
  });

  it('renders all 29 product modules in English', () => {
    const html = renderWithLocale('en');

    expect(html).toContain('AI Copilot');
    expect(html).toContain('Multi-Agent');
    expect(html).toContain('Knowledge KB');
    expect(html).toContain('Multimodal QA');
    expect(html).toContain('RSI Eval Loop');
    expect(html).toContain('Multimodal Annotation &amp; QA Studio');
    expect(html).toContain('RSI Self-Improvement &amp; Eval Gate Loop');
    expect(html).toContain('Eval Arena');
    expect(html).toContain('LLM Gateway');
    expect(html).toContain('Prompt Studio &amp; Model Eval Arena');
    expect(html).toContain('LLM Routing Gateway &amp; Trace Waterfall');
    expect(html).toContain('Split Inbox');
    expect(html).toContain('Sprint Kanban');
    expect(html).toContain('Billing &amp; Usage');
    expect(html).toContain('Media Studio');
    expect(html).toContain('Auth &amp; ⌘K');
    expect(html).toContain('Multi-Agent Workflow Graph');
    expect(html).toContain('KB Parsing, Chunking &amp; Governance');
    expect(html).toContain('High-Density Virtual Data Table');
    expect(html).toContain('Multi-Surface Project · proj-alpha');
    expect(html).toContain('Identity, Licensing &amp; DNS Governance');
    expect(html).toContain('Bilingual Marketing Template · W-Platform');
    expect(html).toContain('Host &amp; GPU Fleet Monitor');
    expect(html).toContain('WebSSH Terminal &amp; Mesh Topology');
    expect(html).toContain('Object Storage, SQL &amp; Static Deploy');
    expect(html).toContain('AI Cost Logs, Lineage &amp; Dedup Studio');
    expect(html).toContain('Spatial Map &amp; Intel Terminal');
    expect(html).toContain('3D Digital Twin, CAD &amp; Mesh');
    expect(html).toContain('Video Wall &amp; Spectrum Studio');
    expect(html).toContain('Hardware Flasher, Capture &amp; Dubbing');
    expect(html).toContain('Research, Patent Claim Chart &amp; Journal Desk');
    expect(html).toContain(
      'Asset Discovery, Process Monitor &amp; Incident Replay',
    );
    expect(html).toContain(
      'Vertical Workbenches: SMB Ops, Quant &amp; Duty Board',
    );
    expect(html).toContain('Team Drive, E2EE Transfer &amp; Safe Local Dedup');
    expect(html).toContain(
      'Language CBT Exam, Focus Audit &amp; A/B/C/F Task Gate',
    );
    expect(html).toContain('All Domains');
  });
});
