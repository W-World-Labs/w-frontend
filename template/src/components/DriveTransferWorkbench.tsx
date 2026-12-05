import { useState } from 'react';
import type { Locale } from '../lib/preferences';

interface DuplicateFile {
  id: string;
  path: string;
  sizeMb: number;
  sha: string;
}

const initialDuplicates: DuplicateFile[] = [
  {
    id: 'dup-1',
    path: '/archive/synthetic-dataset-v1-copy.tar',
    sizeMb: 142.4,
    sha: 'a81f...92c0',
  },
  {
    id: 'dup-2',
    path: '/downloads/synthetic-dataset-v1 (1).tar',
    sizeMb: 142.4,
    sha: 'a81f...92c0',
  },
];

export function DriveTransferWorkbench({ locale }: { locale: Locale }) {
  const zh = locale === 'zh-CN';
  const [transferPct, setTransferPct] = useState<number>(64);
  const [clipboardItems, setClipboardItems] = useState<string[]>([
    'https://drop.example.invalid/s/e2ee-8821',
  ]);
  const [formTitle, setFormTitle] = useState<string>(
    'Q4 Vendor Evidence Intake',
  );
  const [dups, setDups] = useState<DuplicateFile[]>(initialDuplicates);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const confirmDelete = (id: string) => {
    setDups((prev) => prev.filter((d) => d.id !== id));
    setPendingDeleteId(null);
  };

  return (
    <section
      aria-label={
        zh ? '网盘、加密传输与本地重复清理工作台' : 'Drive, E2EE & Dedup Studio'
      }
      className="pm-workbench"
    >
      <header className="pm-workbench__head">
        <div>
          <h2 className="pm-workbench__title">
            {zh
              ? '团队网盘、端到端加密传输与防误删清理台'
              : 'Team Drive, E2EE Transfer & Safe Local Dedup'}
          </h2>
          <p className="pm-workbench__sub tabular-nums">
            {zh
              ? `AES-GCM-256 断点续传 ${transferPct}% · 待核对重复文件 ${dups.length} 项`
              : `AES-GCM-256 resumable ${transferPct}% · ${dups.length} duplicate files`}
          </p>
        </div>
        <button
          className="pm-btn pm-btn--primary"
          onClick={() =>
            setTransferPct((p) => (p >= 100 ? 25 : Math.min(100, p + 18)))
          }
          type="button"
        >
          {zh ? '推进断点续传 (+18%)' : 'Advance Resumable (+18%)'}
        </button>
      </header>

      <div className="pm-eval-cols">
        <div className="pm-panel">
          <strong>
            {zh
              ? '加密直连与跨端剪贴板同步'
              : 'E2EE Direct Transfer & Clipboard Sync'}
          </strong>
          <div className="pm-bar-track">
            <div className="pm-bar-fill" style={{ width: `${transferPct}%` }} />
          </div>
          <div className="pm-chunk-list">
            {clipboardItems.map((clip, i) => (
              <div className="pm-card pm-console-code" key={i}>
                <code>{clip}</code>
              </div>
            ))}
          </div>
          <button
            className="pm-pill"
            onClick={() =>
              setClipboardItems((prev) => [
                `e2ee-snippet-${prev.length + 1}@example.invalid`,
                ...prev,
              ])
            }
            type="button"
          >
            {zh ? '+ 同步合成剪贴板条目' : '+ Sync Synthetic Clipboard Item'}
          </button>
        </div>

        <div className="pm-panel">
          <strong>
            {zh ? '可复用表单与文件收集门户' : 'Reusable Collection Portal'}
          </strong>
          <input
            aria-label={zh ? '收集门户标题' : 'Collection portal title'}
            className="pm-input"
            onChange={(e) => setFormTitle(e.target.value)}
            type="text"
            value={formTitle}
          />
          <div className="pm-card">
            <strong>{formTitle}</strong>
            <span className="pm-dag-stage">
              {zh
                ? '公开链接：https://collect.example.invalid/f/intake-01 · 仅接收 PDF/CSV'
                : 'Public URL: https://collect.example.invalid/f/intake-01 · PDF/CSV only'}
            </span>
          </div>
        </div>
      </div>

      <div className="pm-panel">
        <strong>
          {zh
            ? '本地重复文件扫描比对（防误删二次确认）'
            : 'Local Duplicate Scanner (Two-Step Delete Guard)'}
        </strong>
        <div className="pm-chunk-list">
          {dups.length === 0 ? (
            <p className="pm-dag-stage">
              {zh ? '无剩余重复文件。' : 'No remaining duplicate files.'}
            </p>
          ) : (
            dups.map((file) => (
              <div className="pm-card pm-card__actions" key={file.id}>
                <div>
                  <strong className="tabular-nums">{file.path}</strong>
                  <p className="pm-dag-stage tabular-nums">
                    {file.sizeMb} MB · SHA256 {file.sha}
                  </p>
                </div>
                {pendingDeleteId === file.id ? (
                  <div className="pm-pill-group">
                    <button
                      className="pm-btn pm-btn--primary"
                      onClick={() => confirmDelete(file.id)}
                      type="button"
                    >
                      {zh ? '二次确认删除' : 'Confirm Delete'}
                    </button>
                    <button
                      className="pm-pill"
                      onClick={() => setPendingDeleteId(null)}
                      type="button"
                    >
                      {zh ? '取消' : 'Cancel'}
                    </button>
                  </div>
                ) : (
                  <button
                    className="pm-pill"
                    onClick={() => setPendingDeleteId(file.id)}
                    type="button"
                  >
                    {zh ? '标记清理' : 'Remove Duplicate'}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
