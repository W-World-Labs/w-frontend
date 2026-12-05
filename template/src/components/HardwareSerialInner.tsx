import { useState } from 'react';
import type { Locale } from '../lib/preferences';

export default function HardwareSerialInner({
  locale,
  webSerialSupported,
  largeHitTargets,
}: {
  locale: Locale;
  webSerialSupported: boolean;
  largeHitTargets: boolean;
}) {
  const zh = locale === 'zh-CN';
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [serialLog, setSerialLog] = useState<string[]>([
    '[00:00.12] [dry-run] fw-manifest: edge-sensor-v3.2.bin (SHA256 verified)',
  ]);
  const [recording, setRecording] = useState<boolean>(false);
  const [lufs, setLufs] = useState<number>(-16.2);
  const [takes, setTakes] = useState<
    { id: string; tracks: string; peakLufs: number }[]
  >([]);
  const [dubbingLang, setDubbingLang] = useState<'en' | 'ja' | 'de'>('en');

  const btnClass = largeHitTargets ? 'pm-btn pm-hit-large' : 'pm-btn';

  const advanceFlash = () => {
    if (step === 1) {
      setStep(2);
      setSerialLog((l) => [
        ...l,
        '[00:01.04] [dry-run] bootloader signature OK (no physical port opened)',
      ]);
    } else if (step === 2) {
      setStep(3);
      setSerialLog((l) => [
        ...l,
        '[00:03.88] [dry-run] simulated flash sequence complete (synthetic sandbox, no hardware written)',
      ]);
    } else {
      setStep(1);
    }
  };

  const toggleRecording = () => {
    if (recording) {
      setRecording(false);
      setTakes((prev) => [
        {
          id: `take-${String(prev.length + 1).padStart(2, '0')}`,
          tracks: 'Screen + Cam + Mic (simulated)',
          peakLufs: lufs,
        },
        ...prev,
      ]);
    } else {
      setRecording(true);
      setLufs((v) => (v < -15 ? -14.1 : -16.2));
    }
  };

  return (
    <div className="pm-eval-cols">
      <div className="pm-panel">
        <div className="pm-card__actions">
          <strong>
            {zh ? 'Web Serial 硬件烧录向导' : 'Web Serial Flasher'}
          </strong>
          <span
            className={`pm-badge tabular-nums ${webSerialSupported ? 'pm-badge--ok' : 'pm-badge--warn'}`}
          >
            {webSerialSupported
              ? zh
                ? `WebSerial 可用 · 步骤 ${step}/3`
                : `WebSerial Ready · Step ${step}/3`
              : zh
                ? '无 WebSerial · 离线仿真降级'
                : 'No WebSerial · Fallback Mode'}
          </span>
        </div>

        {!webSerialSupported && (
          <p className="pm-mail-body">
            {zh
              ? '当前浏览器不支持 Web Serial API，已自动切换为脱敏离线固件校验与串口日志模拟态（建议使用 Chromium 桌面端连接真实设备）。'
              : 'Web Serial API is unavailable in this browser; running in safe offline verification & simulated serial log fallback.'}
          </p>
        )}

        <div className="pm-ssh-output" role="log">
          {serialLog.map((line, i) => (
            <div className="pm-ssh-line" key={i}>
              {line}
            </div>
          ))}
        </div>

        <div className="pm-pill-group">
          <button
            className={`${btnClass} pm-btn--primary`}
            onClick={advanceFlash}
            type="button"
          >
            {step === 1
              ? zh
                ? '步骤 1→2：校验固件签名'
                : 'Step 1→2: Verify Firmware'
              : step === 2
                ? zh
                  ? '步骤 2→3：演练模拟烧录'
                  : 'Step 2→3: Simulate Flash (Dry-Run)'
                : zh
                  ? '重新开始向导'
                  : 'Restart Wizard'}
          </button>
        </div>
      </div>

      <div className="pm-panel">
        <div className="pm-card__actions">
          <strong>
            {zh
              ? '多轨演示录制与实时双语同传'
              : 'Multi-Track Recording & Live Dubbing'}
          </strong>
          <span className="pm-badge pm-badge--accent tabular-nums">
            {lufs.toFixed(1)} LUFS
          </span>
        </div>

        <div className="pm-pill-group">
          <button
            aria-pressed={recording}
            className={`${btnClass} pm-btn--primary`}
            onClick={toggleRecording}
            type="button"
          >
            {recording
              ? zh
                ? '停止并保存模拟片段'
                : 'Stop & Save Simulated Take'
              : zh
                ? '开始多轨模拟录制'
                : 'Start Simulated Capture'}
          </button>
          {(['en', 'ja', 'de'] as const).map((lang) => (
            <button
              aria-pressed={dubbingLang === lang}
              className={btnClass}
              key={lang}
              onClick={() => setDubbingLang(lang)}
              type="button"
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>

        {takes.length > 0 && (
          <div className="pm-chunk-list">
            {takes.map((t) => (
              <div className="pm-card pm-card__actions tabular-nums" key={t.id}>
                <span>
                  {t.id} · {t.tracks}
                </span>
                <span className="pm-badge pm-badge--ok">
                  {t.peakLufs.toFixed(1)} LUFS
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="pm-card">
          <strong>
            {zh ? '双语同传字幕 · IoT 语音终端' : 'Live Captions · IoT Voice'}
          </strong>
          <p className="pm-mail-body">
            {zh
              ? '原文：边缘传感节点已完成固件校验，准备切流。'
              : 'Source: Edge sensor node passed firmware check and is ready.'}
          </p>
          <p className="pm-dag-stage">
            {dubbingLang === 'en'
              ? 'EN: Edge sensor node passed firmware verification.'
              : dubbingLang === 'ja'
                ? 'JA: エッジセンサーのファームウェア検証が完了しました。'
                : 'DE: Edge-Sensorknoten hat die Firmware-Prüfung bestanden.'}
          </p>
        </div>
      </div>
    </div>
  );
}
