import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Upload, Trash2, FolderOpen } from 'lucide-react';
import type { AssetItem, CompressionMode } from '../types/site';
import { compressImageFile } from '../utils/imageCompressor';
import { formatBytes, uid } from '../utils/id';

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
  assets: AssetItem[];
  projectId: string;
  onAssetAdded: (asset: AssetItem) => Promise<void>;
  compressionMode?: CompressionMode;
  compact?: boolean;
}

export const ImageField: React.FC<ImageFieldProps> = ({
  label,
  value,
  onChange,
  assets,
  projectId,
  onAssetAdded,
  compressionMode = 'balanced',
  compact = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [showPicker, setShowPicker] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setErr('');
    try {
      const res = await compressImageFile(file, { mode: compressionMode });
      const asset: AssetItem = {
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
        mode: res.mode,
        createdAt: Date.now(),
        order: assets.length,
      };
      await onAssetAdded(asset);
      onChange(res.dataUrl);
    } catch (error) {
      setErr(error instanceof Error ? error.message : '图片上传处理失败');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wb-field">
      <label className="wb-label">{label}</label>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: compact ? 8 : 10,
          borderRadius: 9,
          border: '1px solid var(--wb-border)',
          background: '#F8FAFC',
        }}
      >
        <div
          style={{
            width: compact ? 52 : 72,
            height: compact ? 42 : 54,
            borderRadius: 7,
            overflow: 'hidden',
            background: '#E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {value ? (
            <img src={value} alt={label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <ImageIcon size={18} color="#94A3B8" />
          )}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, flex: 1 }}>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            style={{ display: 'none' }}
            onChange={handleFile}
          />
          <button
            type="button"
            className="wb-btn wb-btn-sm wb-btn-soft"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            <Upload size={13} />
            {busy ? '压缩中…' : '上传本地图'}
          </button>
          <button
            type="button"
            className="wb-btn wb-btn-sm"
            onClick={() => setShowPicker((v) => !v)}
          >
            <FolderOpen size={13} />
            素材库 ({assets.length})
          </button>
          {value && (
            <button
              type="button"
              className="wb-btn wb-btn-sm wb-btn-danger"
              onClick={() => onChange('')}
              title="清除图片"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      {err && <div style={{ fontSize: 12, color: 'var(--wb-danger)', marginTop: 4 }}>{err}</div>}

      {showPicker && (
        <div
          style={{
            marginTop: 8,
            padding: 10,
            borderRadius: 9,
            border: '1px solid var(--wb-primary-border)',
            background: '#FFFFFF',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
            <span>点击复用本项目已上传素材</span>
            <button type="button" className="wb-btn wb-btn-sm" onClick={() => setShowPicker(false)}>
              关闭
            </button>
          </div>
          {assets.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--wb-muted)' }}>暂无已上传素材，点击上方「上传本地图」即可自动压缩并保存到本地素材库。</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))', gap: 8 }}>
              {assets.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    onChange(a.dataUrl);
                    setShowPicker(false);
                  }}
                  style={{
                    padding: 4,
                    borderRadius: 7,
                    border: value === a.dataUrl ? '2px solid var(--wb-primary)' : '1px solid var(--wb-border)',
                    background: '#F8FAFC',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                  title={`${a.name} (${formatBytes(a.compressedSize)})`}
                >
                  <img src={a.dataUrl} alt={a.name} style={{ width: '100%', height: 52, objectFit: 'cover', borderRadius: 4 }} />
                  <div style={{ fontSize: 10, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 3 }}>
                    {a.name}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
