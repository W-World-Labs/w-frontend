import { useEffect, useRef, useState } from 'react';
import {
  evaluateExamScore,
  evaluateTaskGate,
  type GateGrade,
} from '../lib/domain-workbenches';
import type { Locale } from '../lib/preferences';

type StudioTab = 'exam' | 'focus' | 'review';

interface ExamQuestion {
  id: 'q1' | 'q2' | 'q3';
  prompt: { 'zh-CN': string; en: string };
  options: Record<'A' | 'B' | 'C', { 'zh-CN': string; en: string }>;
  answer: 'A' | 'B' | 'C';
}

const examQuestions: ExamQuestion[] = [
  {
    id: 'q1',
    prompt: {
      'zh-CN': 'Q1. 文中设计 Token 的核心解耦对象是什么？',
      en: 'Q1. What do modern design tokens decouple in the passage?',
    },
    options: {
      A: { 'zh-CN': '字体大小与路由结构', en: 'Font size and routing' },
      B: {
        'zh-CN': '语义对比度与主题极性',
        en: 'Semantic contrast and theme polarity',
      },
      C: {
        'zh-CN': '网络延迟与缓存容量',
        en: 'Network latency and cache size',
      },
    },
    answer: 'B',
  },
  {
    id: 'q2',
    prompt: {
      'zh-CN': 'Q2. 这种解耦带来的主要收益是？',
      en: 'Q2. What primary benefit does this decoupling enable?',
    },
    options: {
      A: {
        'zh-CN': '跨视口可预测的可读性',
        en: 'Predictable readability across viewports',
      },
      B: { 'zh-CN': '自动消除全部动画', en: 'Automatic removal of all motion' },
      C: { 'zh-CN': '无需响应式断点', en: 'Zero responsive breakpoints' },
    },
    answer: 'A',
  },
  {
    id: 'q3',
    prompt: {
      'zh-CN': 'Q3. 文中提到的响应式视口覆盖范围是？',
      en: 'Q3. Which viewport range is cited in the passage?',
    },
    options: {
      A: { 'zh-CN': '768px–1024px', en: '768px–1024px' },
      B: { 'zh-CN': '1024px–1920px', en: '1024px–1920px' },
      C: { 'zh-CN': '320px–1440px', en: '320px–1440px' },
    },
    answer: 'C',
  },
];

const examKey: Record<string, string> = { q1: 'B', q2: 'A', q3: 'C' };
const weeklyFocusHours = [4.5, 6.0, 5.2, 7.1, 6.4, 3.0, 4.0];

export function ExamFocusReviewWorkbench({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [tab, setTab] = useState<StudioTab>('exam');
  const [answers, setAnswers] = useState<Record<string, string>>({
    q1: 'B',
    q2: 'A',
    q3: 'B',
  });
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [focusMinutes, setFocusMinutes] = useState<number>(25);
  const [remainingSec, setRemainingSec] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const endsAtRef = useRef<number | null>(null);
  const [claimed, setClaimed] = useState<boolean>(false);
  const [evidenceUrl, setEvidenceUrl] = useState<string>(
    'https://evidence.example.invalid/run/402',
  );
  const [evidenceError, setEvidenceError] = useState<string>('');
  const [submittedEvidence, setSubmittedEvidence] = useState<string[]>([]);
  const [grade, setGrade] = useState<GateGrade>('A');

  useEffect(() => {
    if (!timerRunning) return;
    const syncRemaining = () => {
      if (endsAtRef.current === null) return;
      const next = Math.max(
        0,
        Math.ceil((endsAtRef.current - Date.now()) / 1000),
      );
      setRemainingSec(next);
      if (next <= 0) {
        endsAtRef.current = null;
        setTimerRunning(false);
      }
    };
    const id = window.setInterval(syncRemaining, 500);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const selectPresetMinutes = (m: number) => {
    endsAtRef.current = null;
    setFocusMinutes(m);
    setRemainingSec(m * 60);
    setTimerRunning(false);
  };

  const toggleFocusTimer = () => {
    if (timerRunning) {
      if (endsAtRef.current !== null) {
        setRemainingSec(
          Math.max(0, Math.ceil((endsAtRef.current - Date.now()) / 1000)),
        );
      }
      endsAtRef.current = null;
      setTimerRunning(false);
    } else {
      const startSec = remainingSec > 0 ? remainingSec : focusMinutes * 60;
      setRemainingSec(startSec);
      endsAtRef.current = Date.now() + startSec * 1000;
      setTimerRunning(true);
    }
  };

  const attachEvidence = () => {
    const clean = evidenceUrl.trim();
    if (!clean || !claimed) return;
    try {
      const parsed = new URL(clean);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        throw new Error('protocol');
      }
    } catch {
      setEvidenceError(
        zh
          ? '请输入有效的 http(s) 证据链接'
          : 'Enter a valid http(s) evidence URL',
      );
      return;
    }
    setEvidenceError('');
    setSubmittedEvidence((prev) =>
      prev.includes(clean) ? prev : [clean, ...prev],
    );
  };

  const score = evaluateExamScore(answers, examKey);
  const gate = evaluateTaskGate(grade);
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  return (
    <section
      aria-label={
        zh
          ? '语言机考、专注效率与任务评审台'
          : 'Exam, Focus & Task Review Studio'
      }
      className="pm-workbench"
    >
      <header className="pm-workbench__head">
        <div>
          <h2 className="pm-workbench__title">
            {zh
              ? '全真语言机考、深度专注审计与 A/B/C/F 门禁评审台'
              : 'Language CBT Exam, Focus Audit & A/B/C/F Task Gate'}
          </h2>
          <p className="pm-workbench__sub">
            {zh
              ? '听读写分屏与答题卡 · 时间价值过滤与周审计 · 证据提交与人工门禁'
              : 'Split CBT & Answer Sheet · Time-Value Audit · Evidence & Human Gate'}
          </p>
        </div>
        <div className="pm-pill-group">
          {(
            [
              ['exam', zh ? '全真机考' : 'CBT Exam'],
              ['focus', zh ? '专注与周审计' : 'Focus Audit'],
              ['review', zh ? 'A/B/C/F 评审台' : 'Task Gate'],
            ] as const
          ).map(([id, label]) => (
            <button
              aria-pressed={tab === id}
              className="pm-pill"
              key={id}
              onClick={() => setTab(id)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {tab === 'exam' && (
        <div className="pm-eval-cols">
          <div className="pm-panel">
            <strong>
              {zh ? '阅读与听力原文分屏' : 'Reading & Listening Passage'}
            </strong>
            <p className="pm-mail-body">
              {zh
                ? 'Passage 1 (Synthetic): Modern design tokens decouple semantic contrast from theme polarity, enabling predictable readability from 320px to 1440px.'
                : 'Passage 1 (Synthetic): Modern design tokens decouple semantic contrast from theme polarity, enabling predictable readability from 320px to 1440px.'}
            </p>
          </div>

          <div className="pm-panel">
            <div className="pm-card__actions">
              <strong>
                {zh ? '答题卡与即时评分' : 'Answer Sheet & Score'}
              </strong>
              {submitted && (
                <span className="pm-badge pm-badge--ok tabular-nums">
                  {score.correct}/{score.total} ({score.pct}% · Band{' '}
                  {score.band})
                </span>
              )}
            </div>
            <div className="pm-chunk-list">
              {examQuestions.map((q) => (
                <div className="pm-card" key={q.id}>
                  <strong>{q.prompt[locale]}</strong>
                  <div className="pm-pill-group">
                    {(['A', 'B', 'C'] as const).map((opt) => (
                      <button
                        aria-pressed={answers[q.id] === opt}
                        className="pm-pill"
                        key={opt}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt }))
                        }
                        type="button"
                      >
                        {opt}. {q.options[opt][locale]}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button
              className="pm-btn pm-btn--primary"
              onClick={() => setSubmitted(true)}
              type="button"
            >
              {zh ? '交卷并分析成绩' : 'Submit & Grade'}
            </button>
          </div>
        </div>
      )}

      {tab === 'focus' && (
        <div className="pm-eval-cols">
          <div className="pm-panel">
            <strong>
              {zh ? '深度专注计时器' : 'Deep Focus Session Timer'}
            </strong>
            <strong className="pm-kpi-card__val tabular-nums">
              {mm}:{ss}
            </strong>
            <div className="pm-pill-group">
              {[25, 45, 60].map((m) => (
                <button
                  aria-pressed={focusMinutes === m}
                  className="pm-pill tabular-nums"
                  key={m}
                  onClick={() => selectPresetMinutes(m)}
                  type="button"
                >
                  {m} min
                </button>
              ))}
            </div>
            <div className="pm-pill-group">
              <button
                className="pm-btn pm-btn--primary"
                onClick={toggleFocusTimer}
                type="button"
              >
                {timerRunning
                  ? zh
                    ? '暂停计时'
                    : 'Pause'
                  : zh
                    ? '开始专注计时'
                    : 'Start Focus'}
              </button>
              <button
                className="pm-btn"
                onClick={() => {
                  endsAtRef.current = null;
                  setTimerRunning(false);
                  setRemainingSec(focusMinutes * 60);
                }}
                type="button"
              >
                {zh ? '重置' : 'Reset'}
              </button>
            </div>
          </div>

          <div className="pm-panel">
            <strong>
              {zh ? '本周深度专注审计 (小时)' : 'Weekly Focus Audit (Hours)'}
            </strong>
            <div
              aria-label="Weekly focus"
              className="pm-spectrum-bars"
              role="img"
            >
              {weeklyFocusHours.map((h, i) => (
                <div
                  className="pm-spectrum-bar"
                  key={i}
                  style={{ height: `${Math.round((h / 8) * 100)}%` }}
                  title={`Day ${i + 1}: ${h}h`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'review' && (
        <div className="pm-panel">
          <div className="pm-card__actions">
            <strong>
              {zh
                ? '开放任务认领、证据提交与 A/B/C/F 门禁'
                : 'Open Task Claim, Evidence & A/B/C/F Gate'}
            </strong>
            <span
              className={`pm-badge ${
                gate.status === 'approved'
                  ? 'pm-badge--ok'
                  : gate.status === 'rework'
                    ? 'pm-badge--accent'
                    : 'pm-badge--warn'
              }`}
            >
              {grade} · {gate.label[locale]}
            </span>
          </div>

          <div className="pm-card__actions">
            <button
              aria-pressed={claimed}
              className="pm-btn pm-btn--primary"
              onClick={() => setClaimed((v) => !v)}
              type="button"
            >
              {claimed
                ? zh
                  ? '✓ 已认领 TASK-402'
                  : '✓ Claimed TASK-402'
                : zh
                  ? '认领开放任务 TASK-402'
                  : 'Claim Open Task TASK-402'}
            </button>
            <input
              aria-label={zh ? '证据链接' : 'Evidence URL'}
              className="pm-input"
              onChange={(e) => setEvidenceUrl(e.target.value)}
              type="url"
              value={evidenceUrl}
            />
            <button
              className="pm-btn"
              disabled={!claimed || !evidenceUrl.trim()}
              onClick={attachEvidence}
              type="button"
            >
              {zh ? '提交证据' : 'Submit Evidence'}
            </button>
          </div>

          {evidenceError && (
            <span className="pm-badge pm-badge--warn" role="alert">
              {evidenceError}
            </span>
          )}

          {submittedEvidence.length > 0 && (
            <div className="pm-chunk-list">
              {submittedEvidence.map((url) => (
                <div className="pm-card pm-console-code" key={url}>
                  <code>TASK-402 · {url}</code>
                </div>
              ))}
            </div>
          )}

          <div className="pm-pill-group">
            {(['A', 'B', 'C', 'F'] as const).map((g) => (
              <button
                aria-pressed={grade === g}
                className="pm-pill"
                key={g}
                onClick={() => setGrade(g)}
                type="button"
              >
                {zh ? `门禁评级 ${g}` : `Grade ${g}`}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
