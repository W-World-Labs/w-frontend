import { useState } from 'react';
import type { Locale } from '../lib/preferences';

export type ExtendedStyleId =
  | 'nordic'
  | 'cyber'
  | 'terracotta'
  | 'blueprint'
  | 'pastel'
  | 'zen'
  | 'quant'
  | 'solarpunk';

type ShowcaseItem = {
  id: string;
  label: { 'zh-CN': string; en: string };
  meta: { 'zh-CN': string; en: string };
  value: string;
  delta: string;
  active: boolean;
};

type ShowcaseSpec = {
  title: { 'zh-CN': string; en: string };
  badge: { 'zh-CN': string; en: string };
  kpis: {
    label: { 'zh-CN': string; en: string };
    value: string;
    note: string;
  }[];
  actionLabel: { 'zh-CN': string; en: string };
  items: ShowcaseItem[];
};

const SHOWCASE_SPECS: Record<ExtendedStyleId, ShowcaseSpec> = {
  nordic: {
    title: {
      'zh-CN': '北欧极简 · 气候与空间中控',
      en: 'Nordic · Spatial Climate Console',
    },
    badge: { 'zh-CN': '09 极简北欧', en: '09 Nordic' },
    kpis: [
      {
        label: { 'zh-CN': '室内恒温', en: 'Ambient Temp' },
        value: '21.4 °C',
        note: '±0.2°',
      },
      {
        label: { 'zh-CN': '空气质量', en: 'Air Purity' },
        value: '98 / 100',
        note: 'PM2.5 4µg',
      },
      {
        label: { 'zh-CN': '今日能耗', en: 'Daily Load' },
        value: '4.18 kWh',
        note: '-14% YoY',
      },
    ],
    actionLabel: { 'zh-CN': '切换节能模式', en: 'Toggle Eco Mode' },
    items: [
      {
        id: 'n1',
        label: { 'zh-CN': '起居厅地暖回路', en: 'Living Room Radiant Loop' },
        meta: { 'zh-CN': '北区 · 静默运行', en: 'North Zone · Quiet' },
        value: '21.5 °C',
        delta: 'Auto',
        active: true,
      },
      {
        id: 'n2',
        label: { 'zh-CN': '书房新风热交换', en: 'Studio HRV Ventilation' },
        meta: { 'zh-CN': 'CO₂ 460 ppm', en: 'CO₂ 460 ppm' },
        value: '180 m³/h',
        delta: 'Low',
        active: true,
      },
      {
        id: 'n3',
        label: { 'zh-CN': '日光百叶联动', en: 'Daylight Louver Sync' },
        meta: { 'zh-CN': '自然光 640 lux', en: 'Daylight 640 lux' },
        value: '68%',
        delta: 'Open',
        active: false,
      },
    ],
  },
  cyber: {
    title: {
      'zh-CN': '赛博霓虹 · 边缘信号与入侵矩阵',
      en: 'Cyber · Edge Signal & Intrusion Matrix',
    },
    badge: { 'zh-CN': '10 赛博霓虹', en: '10 Cyber' },
    kpis: [
      {
        label: { 'zh-CN': '实时吞吐', en: 'Wire Throughput' },
        value: '48.6 Gbps',
        note: '0.02% drop',
      },
      {
        label: { 'zh-CN': '拦截异常', en: 'Blocked Probes' },
        value: '1,284',
        note: 'Last 15m',
      },
      {
        label: { 'zh-CN': '签名延迟', en: 'Verify Latency' },
        value: '1.4 ms',
        note: 'p99',
      },
    ],
    actionLabel: { 'zh-CN': '切换隔离护盾', en: 'Toggle Shield' },
    items: [
      {
        id: 'c1',
        label: { 'zh-CN': '边界探针 #04', en: 'Perimeter Probe #04' },
        meta: {
          'zh-CN': 'edge-sg.example.invalid',
          en: 'edge-sg.example.invalid',
        },
        value: '99.98%',
        delta: 'ARMED',
        active: true,
      },
      {
        id: 'c2',
        label: { 'zh-CN': 'TLS 指纹规则组', en: 'JA4 Fingerprint Ruleset' },
        meta: { 'zh-CN': 'v4.12 · 418 条规则', en: 'v4.12 · 418 rules' },
        value: '0.8 ms',
        delta: 'LIVE',
        active: true,
      },
      {
        id: 'c3',
        label: { 'zh-CN': '蜜罐诱饵节点', en: 'Decoy Honeypot Mesh' },
        meta: { 'zh-CN': '隔离沙箱', en: 'Isolated sandbox' },
        value: '14 hits',
        delta: 'IDLE',
        active: false,
      },
    ],
  },
  terracotta: {
    title: {
      'zh-CN': '陶土工艺 · 工作室窑炉与原料库存',
      en: 'Terracotta · Kiln & Studio Material Ledger',
    },
    badge: { 'zh-CN': '11 陶土工艺', en: '11 Terracotta' },
    kpis: [
      {
        label: { 'zh-CN': '待烧制批次', en: 'Active Batches' },
        value: '14',
        note: '1,240 °C',
      },
      {
        label: { 'zh-CN': '粗陶原泥', en: 'Stoneware Clay' },
        value: '382 kg',
        note: '68% Stock',
      },
      {
        label: { 'zh-CN': '本月交付率', en: 'On-time Craft' },
        value: '96.4%',
        note: '+3.1%',
      },
    ],
    actionLabel: { 'zh-CN': '标记出窑状态', en: 'Toggle Kiln Status' },
    items: [
      {
        id: 't1',
        label: {
          'zh-CN': '赤陶手冲壶 #B204',
          en: 'Terracotta Pour-Over #B204',
        },
        meta: { 'zh-CN': '釉面：哑光铁红', en: 'Glaze: Matte Iron Red' },
        value: '48 pcs',
        delta: 'Firing',
        active: true,
      },
      {
        id: 't2',
        label: {
          'zh-CN': '粗颗粒陶盘 #B209',
          en: 'Speckled Serving Plate #B209',
        },
        meta: { 'zh-CN': '自然风干 36h', en: 'Air Dry 36h' },
        value: '96 pcs',
        delta: 'Ready',
        active: true,
      },
      {
        id: 't3',
        label: { 'zh-CN': '矿物釉料试片', en: 'Mineral Glaze Test Tiles' },
        meta: { 'zh-CN': '配方 #19-C', en: 'Recipe #19-C' },
        value: '24 pcs',
        delta: 'Review',
        active: false,
      },
    ],
  },
  blueprint: {
    title: {
      'zh-CN': '蓝图工程 · 结构公差与 CAD 校验台',
      en: 'Blueprint · Structural Tolerance & CAD Spec',
    },
    badge: { 'zh-CN': '12 蓝图工程', en: '12 Blueprint' },
    kpis: [
      {
        label: { 'zh-CN': '公差合格率', en: 'Tolerance Pass' },
        value: '99.4%',
        note: '±0.02 mm',
      },
      {
        label: { 'zh-CN': '装配体版本', en: 'Assembly Rev' },
        value: 'REV-09.4',
        note: 'Frozen',
      },
      {
        label: { 'zh-CN': '有限元应力', en: 'Peak Stress' },
        value: '142 MPa',
        note: 'SF 2.8x',
      },
    ],
    actionLabel: { 'zh-CN': '切换公差锁定', en: 'Toggle Spec Lock' },
    items: [
      {
        id: 'b1',
        label: { 'zh-CN': '主桁架法兰孔位', en: 'Primary Truss Flange Bore' },
        meta: {
          'zh-CN': 'ISO 2768-mK · 铝 6061-T6',
          en: 'ISO 2768-mK · Al 6061-T6',
        },
        value: 'Ø24.00',
        delta: 'PASS',
        active: true,
      },
      {
        id: 'b2',
        label: { 'zh-CN': '散热鳍片间隙', en: 'Thermal Fin Pitch' },
        meta: { 'zh-CN': 'CNC 5-Axis', en: 'CNC 5-Axis' },
        value: '1.85 mm',
        delta: 'PASS',
        active: true,
      },
      {
        id: 'b3',
        label: { 'zh-CN': '密封槽倒角检查', en: 'O-Ring Groove Chamfer' },
        meta: { 'zh-CN': '待三坐标复检', en: 'Pending CMM check' },
        value: '0.45 mm',
        delta: 'HOLD',
        active: false,
      },
    ],
  },
  pastel: {
    title: {
      'zh-CN': '柔雾粉彩 · 品牌企划与创意排期板',
      en: 'Pastel · Brand Campaign & Moodboard Desk',
    },
    badge: { 'zh-CN': '13 柔雾粉彩', en: '13 Pastel' },
    kpis: [
      {
        label: { 'zh-CN': '春季企划进度', en: 'Spring Launch' },
        value: '82%',
        note: '6d left',
      },
      {
        label: { 'zh-CN': '视觉素材定稿', en: 'Approved Assets' },
        value: '46 / 54',
        note: '+8 today',
      },
      {
        label: { 'zh-CN': '预览点击率', en: 'Preview CTR' },
        value: '5.84%',
        note: '+1.2%',
      },
    ],
    actionLabel: { 'zh-CN': '切换定稿标记', en: 'Toggle Approval' },
    items: [
      {
        id: 'p1',
        label: { 'zh-CN': '主视觉插画横幅', en: 'Hero Editorial Illustration' },
        meta: { 'zh-CN': '首页 + 社媒 3 尺寸', en: 'Web + Social 3 ratios' },
        value: 'v3.2',
        delta: 'Approved',
        active: true,
      },
      {
        id: 'p2',
        label: { 'zh-CN': '包装丝带色卡校样', en: 'Ribbon Pantone Proof' },
        meta: { 'zh-CN': '雾粉 / 燕麦奶', en: 'Blush / Oat Milk' },
        value: '98% match',
        delta: 'Approved',
        active: true,
      },
      {
        id: 'p3',
        label: { 'zh-CN': '新品开箱短视频', en: 'Unboxing Reel Cut' },
        meta: { 'zh-CN': '配乐混音中', en: 'Audio mix pending' },
        value: '00:28',
        delta: 'Draft',
        active: false,
      },
    ],
  },
  zen: {
    title: {
      'zh-CN': '日式禅墨 · 深度阅读与专注手账',
      en: 'Zen · Deep Reading & Focus Journal',
    },
    badge: { 'zh-CN': '14 日式禅墨', en: '14 Zen' },
    kpis: [
      {
        label: { 'zh-CN': '今日静读', en: 'Quiet Reading' },
        value: '95 min',
        note: '3 sessions',
      },
      {
        label: { 'zh-CN': '已完成摘录', en: 'Distilled Notes' },
        value: '12',
        note: 'This week',
      },
      {
        label: { 'zh-CN': '待读队列', en: 'Reading Queue' },
        value: '7',
        note: 'Curated',
      },
    ],
    actionLabel: { 'zh-CN': '切换已读状态', en: 'Toggle Read State' },
    items: [
      {
        id: 'z1',
        label: {
          'zh-CN': '《阴翳礼赞》空间光影笔记',
          en: 'In Praise of Shadows — Light Notes',
        },
        meta: { 'zh-CN': '建筑美学 · 32 页', en: 'Architecture · 32 pp' },
        value: '100%',
        delta: 'Done',
        active: true,
      },
      {
        id: 'z2',
        label: {
          'zh-CN': '排版网格与留白节律',
          en: 'Grid Systems & Whitespace Rhythm',
        },
        meta: { 'zh-CN': '设计理论 · 18 页', en: 'Design Theory · 18 pp' },
        value: '64%',
        delta: 'Reading',
        active: true,
      },
      {
        id: 'z3',
        label: {
          'zh-CN': '无干扰界面写作原则',
          en: 'Calm Interface Writing Principles',
        },
        meta: { 'zh-CN': '长文收藏 · 12 min', en: 'Saved Essay · 12 min' },
        value: '0%',
        delta: 'Queued',
        active: false,
      },
    ],
  },
  quant: {
    title: {
      'zh-CN': '金融终端 · 机构盘口与风控监视器',
      en: 'Quant · Institutional Order & Risk Desk',
    },
    badge: { 'zh-CN': '15 金融终端', en: '15 Quant' },
    kpis: [
      {
        label: { 'zh-CN': '净敞口 VaR', en: 'Portfolio VaR' },
        value: '$1.42M',
        note: '99% 1d',
      },
      {
        label: { 'zh-CN': '成交均价滑点', en: 'Exec Slippage' },
        value: '0.4 bps',
        note: '-0.2 bps',
      },
      {
        label: { 'zh-CN': '策略夏普比', en: 'Live Sharpe' },
        value: '2.68',
        note: '90d rolling',
      },
    ],
    actionLabel: { 'zh-CN': '切换策略启停', en: 'Toggle Strategy' },
    items: [
      {
        id: 'q1',
        label: {
          'zh-CN': '跨期基差套利 · STAT-01',
          en: 'Calendar Basis Arb · STAT-01',
        },
        meta: { 'zh-CN': '做市中性 · 杠杆 1.4x', en: 'Market Neutral · 1.4x' },
        value: '+1.84%',
        delta: 'ACTIVE',
        active: true,
      },
      {
        id: 'q2',
        label: {
          'zh-CN': '波动率曲面均值回归',
          en: 'Vol Surface Mean Reversion',
        },
        meta: { 'zh-CN': 'Gamma 对冲开启', en: 'Gamma hedge on' },
        value: '+0.92%',
        delta: 'ACTIVE',
        active: true,
      },
      {
        id: 'q3',
        label: { 'zh-CN': '尾部风险保护腿', en: 'Tail-Risk Protective Wing' },
        meta: { 'zh-CN': '熔断阈值 2.5σ', en: 'Trigger 2.5σ' },
        value: '-0.11%',
        delta: 'STANDBY',
        active: false,
      },
    ],
  },
  solarpunk: {
    title: {
      'zh-CN': '太阳朋克 · 社区微电网与清洁能源调度',
      en: 'Solarpunk · Community Microgrid Dispatch',
    },
    badge: { 'zh-CN': '16 太阳朋克', en: '16 Solarpunk' },
    kpis: [
      {
        label: { 'zh-CN': '光伏实时发电', en: 'Solar Generation' },
        value: '184.2 kW',
        note: 'Peak 94%',
      },
      {
        label: { 'zh-CN': '储能电池荷电', en: 'Battery SoC' },
        value: '88.5%',
        note: '+12 kW in',
      },
      {
        label: { 'zh-CN': '今日减碳量', en: 'CO₂ Avoided' },
        value: '612 kg',
        note: '100% Clean',
      },
    ],
    actionLabel: { 'zh-CN': '切换并网调度', en: 'Toggle Grid Link' },
    items: [
      {
        id: 's1',
        label: {
          'zh-CN': '温室屋顶光伏阵列 A',
          en: 'Greenhouse Roof PV Array A',
        },
        meta: { 'zh-CN': '日照强度 890 W/m²', en: 'Irradiance 890 W/m²' },
        value: '96.4 kW',
        delta: 'Export',
        active: true,
      },
      {
        id: 's2',
        label: {
          'zh-CN': '社区磷酸铁锂储能站',
          en: 'Community LFP Battery Bank',
        },
        meta: { 'zh-CN': '电芯温度 26.2 °C', en: 'Cell Temp 26.2 °C' },
        value: '88.5%',
        delta: 'Charge',
        active: true,
      },
      {
        id: 's3',
        label: { 'zh-CN': '夜间共享电单车桩', en: 'Night E-Bike Charging Hub' },
        meta: { 'zh-CN': '谷电自动开启', en: 'Off-peak schedule' },
        value: '14.0 kW',
        delta: 'Standby',
        active: false,
      },
    ],
  },
};

export function ExtendedStyleShowcase({
  styleId,
  locale,
}: {
  styleId: ExtendedStyleId;
  locale: Locale;
}) {
  const spec = SHOWCASE_SPECS[styleId];
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const zh = locale === 'zh-CN';

  function isItemActive(item: ShowcaseItem): boolean {
    return toggles[item.id] ?? item.active;
  }

  function flipItem(item: ShowcaseItem) {
    setToggles((prev) => ({
      ...prev,
      [item.id]: !(prev[item.id] ?? item.active),
    }));
  }

  const activeCount = spec.items.filter(isItemActive).length;

  return (
    <section aria-label={spec.title[locale]} className="ext-stage">
      <header className="ext-stage__head">
        <div>
          <span className="ext-stage__badge">{spec.badge[locale]}</span>
          <h2 className="ext-stage__title">{spec.title[locale]}</h2>
        </div>
        <span className="ext-stage__summary tabular-nums">
          {zh
            ? `运行中 ${activeCount} / ${spec.items.length}`
            : `Active ${activeCount} / ${spec.items.length}`}
        </span>
      </header>

      <div className="ext-stage__kpis">
        {spec.kpis.map((kpi) => (
          <article className="ext-kpi" key={kpi.label.en}>
            <span className="ext-kpi__label">{kpi.label[locale]}</span>
            <strong className="ext-kpi__value tabular-nums">{kpi.value}</strong>
            <span className="ext-kpi__note tabular-nums">{kpi.note}</span>
          </article>
        ))}
      </div>

      <div className="ext-stage__list">
        {spec.items.map((item) => {
          const on = isItemActive(item);
          return (
            <div className="ext-row" key={item.id}>
              <div className="ext-row__main">
                <strong className="ext-row__title">{item.label[locale]}</strong>
                <span className="ext-row__meta">{item.meta[locale]}</span>
              </div>
              <div className="ext-row__right">
                <span className="ext-row__val tabular-nums">{item.value}</span>
                <span className="ext-row__delta">{item.delta}</span>
                <button
                  aria-pressed={on}
                  className="ext-row__btn"
                  onClick={() => flipItem(item)}
                  type="button"
                >
                  {on ? (zh ? '已启用' : 'On') : zh ? '已暂停' : 'Off'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
