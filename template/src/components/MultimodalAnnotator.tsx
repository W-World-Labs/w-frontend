import { useRef, useState } from 'react';
import type { Locale } from '../lib/preferences';

type Modality = 'image' | 'audio' | 'text';
type ReviewState = 'pending' | 'approved' | 'rejected';

interface BBox {
  id: string;
  label: string;
  conf: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

const initialBoxes: BBox[] = [
  { id: 'b1', label: 'Primary CTA', conf: 0.96, x: 12, y: 18, w: 34, h: 28 },
  { id: 'b2', label: 'Defect / Clip', conf: 0.88, x: 54, y: 42, w: 32, h: 34 },
];

const audioSpans = [
  {
    id: 'a1',
    range: '00:01.2 – 00:04.8',
    tag: 'Speech',
    text: { 'zh-CN': '启动边缘灰度切流', en: 'Start edge canary rollout' },
  },
  {
    id: 'a2',
    range: '00:05.1 – 00:07.4',
    tag: 'Noise',
    text: {
      'zh-CN': '高频风扇底噪 (-38 dBFS)',
      en: 'High-freq fan noise (-38 dBFS)',
    },
  },
  {
    id: 'a3',
    range: '00:07.8 – 00:11.0',
    tag: 'Command',
    text: {
      'zh-CN': '回滚至上一稳定版本',
      en: 'Rollback to last stable build',
    },
  },
];

const textTokens = [
  { id: 'tk1', word: 'Cloudflare', tag: 'ORG' },
  { id: 'tk2', word: 'Pages', tag: 'PRODUCT' },
  { id: 'tk3', word: 'P99 < 28ms', tag: 'METRIC' },
  { id: 'tk4', word: 'AP-East', tag: 'REGION' },
];

export function MultimodalAnnotator({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [modality, setModality] = useState<Modality>('image');
  const [boxes, setBoxes] = useState<BBox[]>(initialBoxes);
  const boxSeqRef = useRef(initialBoxes.length + 1);
  const [selectedBoxId, setSelectedBoxId] = useState<string>('b1');
  const [selectedSpanId, setSelectedSpanId] = useState<string>('a1');
  const [nerTags, setNerTags] = useState<Record<string, string>>({
    tk1: 'ORG',
    tk2: 'PRODUCT',
    tk3: 'METRIC',
    tk4: 'REGION',
  });
  const [reviewMap, setReviewMap] = useState<Record<Modality, ReviewState>>({
    image: 'pending',
    audio: 'approved',
    text: 'pending',
  });

  const selectedBox =
    boxes.find((b) => b.id === selectedBoxId) ?? boxes[0] ?? null;
  const approvedCount = Object.values(reviewMap).filter(
    (s) => s === 'approved',
  ).length;

  const addBox = () => {
    const seq = boxSeqRef.current;
    boxSeqRef.current += 1;
    const id = `b-${seq}`;
    const offset = ((seq - 1) * 7) % 42;
    const next: BBox = {
      id,
      label: 'UI Control',
      conf: 0.91,
      x: 16 + offset,
      y: 22 + offset,
      w: 26,
      h: 22,
    };
    setBoxes((prev) => [...prev, next]);
    setSelectedBoxId(id);
    setReviewMap((prev) => ({ ...prev, image: 'pending' }));
  };

  const updateBoxLabel = (label: string) => {
    if (!selectedBox || selectedBox.label === label) return;
    setBoxes((prev) =>
      prev.map((b) => (b.id === selectedBox.id ? { ...b, label } : b)),
    );
    setReviewMap((prev) => ({ ...prev, image: 'pending' }));
  };

  const removeBox = (id: string) => {
    setBoxes((prev) => prev.filter((b) => b.id !== id));
    setReviewMap((prev) => ({ ...prev, image: 'pending' }));
  };

  const setReview = (state: ReviewState) => {
    setReviewMap((prev) => ({ ...prev, [modality]: state }));
  };

  return (
    <section
      aria-label={zh ? '多模态数据标注平台' : 'Multimodal Annotation Studio'}
      className="pm-surface"
    >
      <header className="pm-bar">
        <div className="pm-pill-group">
          <h1 className="pm-bar__title">
            {zh
              ? '多模态数据标注与质检台'
              : 'Multimodal Annotation & QA Studio'}
          </h1>
          <span className="pm-badge tabular-nums">
            {approvedCount}/3 {zh ? '已通过' : 'approved'}
          </span>
        </div>
        <div className="pm-pill-group">
          {(
            [
              { id: 'image', label: zh ? '图像框选' : 'Image BBox' },
              { id: 'audio', label: zh ? '音频片段' : 'Audio Span' },
              { id: 'text', label: zh ? '文本实体' : 'Text NER' },
            ] as const
          ).map((m) => (
            <button
              aria-pressed={modality === m.id}
              className="pm-pill"
              key={m.id}
              onClick={() => setModality(m.id)}
              type="button"
            >
              {m.label}
            </button>
          ))}
        </div>
      </header>

      <div className="pm-media-grid">
        <div className="pm-canvas-wrap">
          {modality === 'image' && (
            <div
              aria-label={zh ? '图像标注画布' : 'Image annotation canvas'}
              className="pm-anno-canvas"
            >
              {boxes.map((box) => (
                <button
                  aria-pressed={selectedBox?.id === box.id}
                  className="pm-bbox"
                  key={box.id}
                  onClick={() => setSelectedBoxId(box.id)}
                  style={{
                    left: `${box.x}%`,
                    top: `${box.y}%`,
                    width: `${box.w}%`,
                    height: `${box.h}%`,
                    zIndex: selectedBox?.id === box.id ? 2 : 1,
                  }}
                  type="button"
                >
                  <span className="pm-bbox__tag tabular-nums">
                    {box.label} · {Math.round(box.conf * 100)}%
                  </span>
                </button>
              ))}
            </div>
          )}

          {modality === 'audio' && (
            <div className="pm-chunk-list">
              {audioSpans.map((sp) => (
                <button
                  aria-pressed={selectedSpanId === sp.id}
                  className="pm-card pm-card--btn"
                  key={sp.id}
                  onClick={() => setSelectedSpanId(sp.id)}
                  type="button"
                >
                  <div className="pm-card__actions">
                    <span className="pm-badge tabular-nums">{sp.range}</span>
                    <span className="pm-badge pm-badge--accent">{sp.tag}</span>
                  </div>
                  <strong>{sp.text[locale]}</strong>
                </button>
              ))}
            </div>
          )}

          {modality === 'text' && (
            <div className="pm-ner-wrap">
              {textTokens.map((tk) => (
                <div className="pm-card" key={tk.id}>
                  <div className="pm-card__actions">
                    <strong>{tk.word}</strong>
                    <span className="pm-badge pm-badge--accent">
                      {nerTags[tk.id]}
                    </span>
                  </div>
                  <div className="pm-pill-group">
                    {(['ORG', 'PRODUCT', 'METRIC', 'REGION'] as const).map(
                      (tag) => (
                        <button
                          aria-pressed={nerTags[tk.id] === tag}
                          className="pm-pill"
                          key={tag}
                          onClick={() =>
                            setNerTags((prev) => ({ ...prev, [tk.id]: tag }))
                          }
                          type="button"
                        >
                          {tag}
                        </button>
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <aside className="pm-controls">
          <div className="pm-card__actions">
            <strong>{zh ? '当前样本审阅' : 'Sample QA'}</strong>
            <span
              className={`pm-badge ${
                reviewMap[modality] === 'approved'
                  ? 'pm-badge--ok'
                  : reviewMap[modality] === 'rejected'
                    ? 'pm-badge--warn'
                    : ''
              }`}
            >
              {reviewMap[modality] === 'approved'
                ? zh
                  ? '已通过'
                  : 'Approved'
                : reviewMap[modality] === 'rejected'
                  ? zh
                    ? '已驳回'
                    : 'Rejected'
                  : zh
                    ? '待审阅'
                    : 'Pending'}
            </span>
          </div>

          {modality === 'image' && (
            <>
              <div className="pm-pill-group">
                <button
                  className="pm-btn pm-btn--primary"
                  onClick={addBox}
                  type="button"
                >
                  {zh ? '+ 新增标注框' : '+ Add BBox'}
                </button>
                {selectedBox && (
                  <button
                    className="pm-btn"
                    onClick={() => removeBox(selectedBox.id)}
                    type="button"
                  >
                    {zh ? '删除选中框' : 'Delete Box'}
                  </button>
                )}
              </div>

              {boxes.length > 0 && (
                <div className="pm-pill-group">
                  {boxes.map((b, i) => (
                    <button
                      aria-pressed={selectedBox?.id === b.id}
                      className="pm-pill"
                      key={b.id}
                      onClick={() => setSelectedBoxId(b.id)}
                      type="button"
                    >
                      #{i + 1} {b.label}
                    </button>
                  ))}
                </div>
              )}

              {selectedBox && (
                <div className="pm-pill-group">
                  {(
                    ['Primary CTA', 'Defect / Clip', 'UI Control'] as const
                  ).map((lbl) => (
                    <button
                      aria-pressed={selectedBox.label === lbl}
                      className="pm-pill"
                      key={lbl}
                      onClick={() => updateBoxLabel(lbl)}
                      type="button"
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          <div className="pm-composer__row">
            <button
              aria-pressed={reviewMap[modality] === 'approved'}
              className="pm-btn pm-btn--primary"
              onClick={() => setReview('approved')}
              type="button"
            >
              {zh ? '通过标注' : 'Approve'}
            </button>
            <button
              aria-pressed={reviewMap[modality] === 'rejected'}
              className="pm-btn"
              onClick={() => setReview('rejected')}
              type="button"
            >
              {zh ? '驳回重标' : 'Reject'}
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
