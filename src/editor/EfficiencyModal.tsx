import React, { useRef, useState } from 'react';
import { X, Wand2, RotateCcw, ShieldAlert, Download, Upload, Keyboard } from 'lucide-react';

interface EfficiencyModalProps {
  open: boolean;
  onClose: () => void;
  onBatchReplace: (payload: { brandName?: string; wechatId?: string; phone?: string; primaryColor?: string }) => void;
  onResetToTemplate: () => void;
  onExportAllBackup: () => void;
  onImportBackupFile: (file: File) => void;
  onClearAllLocalData: () => void;
}

export const EfficiencyModal: React.FC<EfficiencyModalProps> = ({
  open,
  onClose,
  onBatchReplace,
  onResetToTemplate,
  onExportAllBackup,
  onImportBackupFile,
  onClearAllLocalData,
}) => {
  const [brandName, setBrandName] = useState('');
  const [wechatId, setWechatId] = useState('');
  const [phone, setPhone] = useState('');
  const [primaryColor, setPrimaryColor] = useState('');
  const [confirmClearStep, setConfirmClearStep] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  return (
    <div className="wb-modal-mask" onClick={onClose}>
      <div className="wb-modal" onClick={(e) => e.stopPropagation()}>
        <div className="wb-modal-head">
          <strong style={{ fontSize: 16 }}>效率工具、全局替换与本地数据安全设置</strong>
          <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={onClose}><X size={16} /></button>
        </div>

        <div className="wb-modal-body">
          <div className="wb-group">
            <div className="wb-group-title">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Wand2 size={14} /> 一键全站批量替换（接单改客户资料神器）</span>
            </div>
            <div className="wb-row-2">
              <div className="wb-field">
                <label className="wb-label">一键替换品牌名称（留空则不改）</label>
                <input className="wb-input" value={brandName} placeholder="输入客户新品牌名" onChange={(e) => setBrandName(e.target.value)} />
              </div>
              <div className="wb-field">
                <label className="wb-label">一键替换微信号</label>
                <input className="wb-input" value={wechatId} placeholder="输入客户新微信号" onChange={(e) => setWechatId(e.target.value)} />
              </div>
              <div className="wb-field">
                <label className="wb-label">一键替换联系电话</label>
                <input className="wb-input" value={phone} placeholder="输入客户新手机号" onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="wb-field">
                <label className="wb-label">一键更换主题主色 (HEX)</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(primaryColor) ? primaryColor : '#2563EB'} onChange={(e) => setPrimaryColor(e.target.value)} style={{ width: 36, height: 34, border: 'none', background: 'none' }} />
                  <input className="wb-input" value={primaryColor} placeholder="#2563EB" onChange={(e) => setPrimaryColor(e.target.value)} />
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="wb-btn wb-btn-primary wb-btn-sm"
                onClick={() => {
                  onBatchReplace({
                    brandName: brandName.trim() || undefined,
                    wechatId: wechatId.trim() || undefined,
                    phone: phone.trim() || undefined,
                    primaryColor: primaryColor.trim() || undefined,
                  });
                  setBrandName('');
                  setWechatId('');
                  setPhone('');
                  setPrimaryColor('');
                }}
              >
                立即执行全站替换
              </button>
              <button type="button" className="wb-btn wb-btn-sm" onClick={onResetToTemplate}>
                <RotateCcw size={13} /> 一键恢复当前模板初始内容
              </button>
            </div>
          </div>

          <div className="wb-group">
            <div className="wb-group-title">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Keyboard size={14} /> 快捷键说明（输入框打字时自动避让）</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, fontSize: 12 }}>
              <div><code>Ctrl + S</code>：立即保存当前项目</div>
              <div><code>Ctrl + Z</code>：撤销上一步修改</div>
              <div><code>Ctrl + Y</code>：重做修改</div>
              <div><code>Ctrl + P</code>：打开/关闭全屏预览</div>
            </div>
          </div>

          <div className="wb-group" style={{ borderColor: '#FECACA', background: '#FFFDFD' }}>
            <div className="wb-group-title" style={{ color: '#991B1B' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><ShieldAlert size={14} /> 本地数据保护与备份提醒</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--wb-text-sub)', margin: '0 0 12px', lineHeight: 1.6 }}>
              所有项目与上传图片均保存在本机浏览器 IndexedDB 中，<strong>绝不自动上传到任何服务器，也不做统计追踪</strong>。清理浏览器缓存或更换设备可能导致本地数据丢失，建议定期导出完整备份。
            </p>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) onImportBackupFile(f);
              }}
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" className="wb-btn wb-btn-soft wb-btn-sm" onClick={onExportAllBackup}>
                <Download size={13} /> 导出全部项目完整备份 (.json)
              </button>
              <button type="button" className="wb-btn wb-btn-sm" onClick={() => fileRef.current?.click()}>
                <Upload size={13} /> 导入项目备份 (.json)
              </button>
              {!confirmClearStep ? (
                <button type="button" className="wb-btn wb-btn-danger wb-btn-sm" onClick={() => setConfirmClearStep(true)}>
                  清空全部本地数据
                </button>
              ) : (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: '#DC2626', fontWeight: 600 }}>确认清空？不可恢复！</span>
                  <button
                    type="button"
                    className="wb-btn wb-btn-danger wb-btn-sm"
                    onClick={() => {
                      setConfirmClearStep(false);
                      onClearAllLocalData();
                      onClose();
                    }}
                  >
                    二次确认清空
                  </button>
                  <button type="button" className="wb-btn wb-btn-sm" onClick={() => setConfirmClearStep(false)}>取消</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
