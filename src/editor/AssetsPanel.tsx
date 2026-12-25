import React, { useRef, useState } from 'react';
import { Upload, Trash2, ArrowUp, ArrowDown, RefreshCw, AlertTriangle } from 'lucide-react';
import type { AssetItem, CompressionMode } from '../types/site';
import { COMPRESSION_PRESETS, compressImageFile, recompressDataUrl } from '../utils/imageCompressor';
import { formatBytes, uid } from '../utils/id';

interface AssetsPanelProps {
  projectId: string;
  assets: AssetItem[];
  compressionMode: CompressionMode;
  onCompressionModeChange: (m: CompressionMode) => void;
  onAssetAdded: (a: AssetItem) => Promise<void>;
  onAssetUpdated: (a: AssetItem) => Promise<void>;
  onAssetDeleted: (id: string) => Promise<void>;
  onNotify: (msg: string) => void;
}

export const AssetsPanel: React.FC<AssetsPanelProps> = ({
  projectId,
  assets,
  compressionMode,
  onCompressionModeChange,
  onAssetAdded,
  onAssetUpdated,
  onAssetDeleted,
  onNotify,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [customMaxW, setCustomMaxW] = useState<number>(COMPRESSION_PRESETS[compressionMode].maxWidth);
  const [customQuality, setCustomQuality] = useState<number>(COMPRESSION_PRESETS[compressionMode].quality);

  const totalCompressed = assets.reduce((sum, a) => sum + a.compressedSize, 0);

  const selectMode = (m: CompressionMode) => {
    onCompressionModeChange(m);
    setCustomMaxW(COMPRESSION_PRESETS[m].maxWidth);
    setCustomQuality(COMPRESSION_PRESETS[m].quality);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    let okCount = 0;
    try {
      for (const file of files) {
        try {
          const res = await compressImageFile(file, {
            mode: compressionMode,
            maxWidth: customMaxW,
            quality: customQuality,
          });
          await onAssetAdded({
            id: uid('img'),
            projectId,
            name: file.name,
            dataUrl: res.dataUrl,
            mimeType: res.mimeType,
            originalSize: res.originalSize,
            compressedSize: res.compressedSize,
            width: res.width,
            height: res.height,
            compressionRatio: res.compressionRatio,
            mode: compressionMode,
            createdAt: Date.now(),
            order: assets.length + okCount,
          });
          okCount++;
        } catch (err) {
          onNotify(err instanceof Error ? err.message : `上传 ${file.name} 失败`);
        }
      }
      if (okCount > 0) {
        onNotify(`成功上传并压缩 ${okCount} 张图片到本地 IndexedDB`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRecompress = async (asset: AssetItem) => {
    setBusy(true);
    try {
      const res = await recompressDataUrl(asset.dataUrl, asset.originalSize, {
        mode: compressionMode,
        maxWidth: customMaxW,
        quality: customQuality,
      });
      await onAssetUpdated({
        ...asset,
        dataUrl: res.dataUrl,
        mimeType: res.mimeType,
        compressedSize: res.compressedSize,
        width: res.width,
        height: res.height,
        compressionRatio: res.compressionRatio,
        mode: compressionMode,
      });
      onNotify(`「${asset.name}」已重新压缩至 ${formatBytes(res.compressedSize)}`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '重新压缩失败');
    } finally {
      setBusy(false);
    }
  };

  const moveOrder = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= assets.length) return;
    const a = assets[idx];
    const b = assets[target];
    await onAssetUpdated({ ...a, order: target });
    await onAssetUpdated({ ...b, order: idx });
  };

  return (
    <div>
      <div className="wb-group">
        <div className="wb-group-title">Canvas 图片压缩配置</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 10 }}>
          {(['hd', 'balanced', 'compact'] as CompressionMode[]).map((m) => (
            <button
              key={m}
              type="button"
              className={`wb-btn wb-btn-sm${compressionMode === m ? ' wb-btn-primary' : ''}`}
              onClick={() => selectMode(m)}
            >
              {COMPRESSION_PRESETS[m].label}
            </button>
          ))}
        </div>
        <div style={{ fontSize: 11, color: 'var(--wb-muted)', marginBottom: 10 }}>
          {COMPRESSION_PRESETS[compressionMode].desc}
        </div>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">最大宽度：{customMaxW}px</label>
            <input type="range" min={480} max={2400} step={80} value={customMaxW} onChange={(e) => setCustomMaxW(Number(e.target.value))} style={{ width: '100%' }} />
          </div>
          <div className="wb-field">
            <label className="wb-label">压缩质量：{Math.round(customQuality * 100)}%</label>
            <input type="range" min={0.4} max={0.96} step={0.04} value={customQuality} onChange={(e) => setCustomQuality(Number(e.target.value))} style={{ width: '100%' }} />
          </div>
        </div>
        <input ref={inputRef} type="file" multiple accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={handleUpload} />
        <button
          type="button"
          className="wb-btn wb-btn-primary"
          style={{ width: '100%', marginTop: 6 }}
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={14} />
          {busy ? '正在本地压缩处理…' : '批量上传本地图片（JPG / PNG / WebP）'}
        </button>
      </div>

      {totalCompressed > 3 * 1024 * 1024 && (
        <div className="wb-group" style={{ background: '#FFFBEB', borderColor: '#FDE68A', display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 12, color: '#92400E' }}>
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            当前项目本地素材累计约 <strong>{formatBytes(totalCompressed)}</strong>，导出单文件 HTML 时会转为 Base64 内嵌，可能导致文件偏大。建议切换到「小体积优先」重新压缩。
          </div>
        </div>
      )}

      <div className="wb-group">
        <div className="wb-group-title">
          <span>本项目素材库 ({assets.length} 张)</span>
          <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--wb-muted)' }}>合计 {formatBytes(totalCompressed)}</span>
        </div>
        {assets.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--wb-muted)', textAlign: 'center', padding: '18px 0' }}>
            暂无上传图片。上传后会自动压缩并保存在本地 IndexedDB，可在任意模块反复复用。
          </div>
        ) : (
          assets.map((a, idx) => (
            <div key={a.id} className="wb-item-card">
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <img src={a.dataUrl} alt={a.name} style={{ width: 64, height: 50, objectFit: 'cover', borderRadius: 6, flexShrink: 0, border: '1px solid var(--wb-border)' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <input
                    className="wb-input"
                    style={{ padding: '4px 7px', fontSize: 12, marginBottom: 4 }}
                    value={a.name}
                    onChange={(e) => onAssetUpdated({ ...a, name: e.target.value })}
                  />
                  <div style={{ fontSize: 11, color: 'var(--wb-muted)' }}>
                    {a.width}×{a.height} ｜ {formatBytes(a.originalSize)} → <strong>{formatBytes(a.compressedSize)}</strong>（省 {a.compressionRatio}%）
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 5, marginTop: 8, justifyContent: 'flex-end' }}>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" disabled={idx === 0} onClick={() => moveOrder(idx, -1)} title="上移"><ArrowUp size={12} /></button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" disabled={idx === assets.length - 1} onClick={() => moveOrder(idx, 1)} title="下移"><ArrowDown size={12} /></button>
                <button type="button" className="wb-btn wb-btn-sm" disabled={busy} onClick={() => handleRecompress(a)} title="按当前参数重新压缩">
                  <RefreshCw size={12} /> 重压缩
                </button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon" onClick={() => onAssetDeleted(a.id)} title="删除素材">
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
