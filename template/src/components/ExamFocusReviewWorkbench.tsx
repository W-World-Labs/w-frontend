import { useState } from 'react';
import {
  evaluateExamScore,
  evaluateTaskGate,
  type GateGrade,
} from '../lib/domain-workbenches';
import type { Locale } from '../lib/preferences';

type StudioTab = 'exam' | 'focus' | 'review';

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
  const [claimed, setClaimed] = useState<boolean>(false);
  const [evidenceUrl, setEvidenceUrl] = useState<string>(
    'https://evidence.example.invalid/run/402',
  );
  const [grade, setGrade] = useState<GateGrade>('A');

  const score = evaluateExamScore(answers, examKey);
  const gate = evaluateTaskGate(grade);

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
            {(['q1', 'q2', 'q3'] as const).map((qid) => (
              <div className="pm-card__actions" key={qid}>
                <span className="tabular-nums">{qid.toUpperCase()}</span>
                <div className="pm-pill-group">
                  {(['A', 'B', 'C'] as const).map((opt) => (
                    <button
                      aria-pressed={answers[qid] === opt}
                      className="pm-pill"
                      key={opt}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [qid]: opt }))
                      }
                      type="button"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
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
              {focusMinutes}:00
            </strong>
            <div className="pm-pill-group">
              {[25, 45, 60].map((m) => (
                <button
                  aria-pressed={focusMinutes === m}
                  className="pm-pill tabular-nums"
                  key={m}
                  onClick={() => setFocusMinutes(m)}
                  type="button"
                >
                  {m} min
                </button>
              ))}
            </div>
          </div>

          <div className="pm-panel">
            <strong>
              {zh ? '本周深度专注审计 (小时)' : 'Weekly Focus Audit (Hours)'}
            </strong>
            <div
              className="pm-spectrum-bars"
              role="img"
              aria-label="Weekly focus"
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
          </div>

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
