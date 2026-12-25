import React, { useState } from 'react';
import { RotateCcw, Save, Trash2, Check } from 'lucide-react';
import type { ShadowStrength, ThemeConfig } from '../types/site';
import { FONT_OPTIONS, PRESET_THEMES, getPresetTheme } from '../themes/presets';
import { uid } from '../utils/id';

interface ThemePanelProps {
  theme: ThemeConfig;
  customThemes: ThemeConfig[];
  defaultThemeId: string;
  onChange: (next: ThemeConfig) => void;
  onSaveCustomTheme: (theme: ThemeConfig) => Promise<void>;
  onDeleteCustomTheme: (id: string) => Promise<void>;
}

const COLOR_FIELDS: Array<{ key: keyof ThemeConfig; label: string }> = [
  { key: 'primaryColor', label: '主色' },
  { key: 'secondaryColor', label: '辅助色' },
  { key: 'accentColor', label: '强调色' },
  { key: 'pageBg', label: '页面背景' },
  { key: 'sectionBg', label: '模块/卡片背景' },
  { key: 'headingColor', label: '标题颜色' },
  { key: 'bodyColor', label: '正文颜色' },
  { key: 'buttonColor', label: '按钮背景色' },
  { key: 'buttonTextColor', label: '按钮文字色' },
];

export const ThemePanel: React.FC<ThemePanelProps> = ({
  theme,
  customThemes,
  defaultThemeId,
  onChange,
  onSaveCustomTheme,
  onDeleteCustomTheme,
}) => {
  const [customName, setCustomName] = useState('');

  const patch = (p: Partial<ThemeConfig>) => onChange({ ...theme, ...p });

  const handleSaveCustom = async () => {
    const name = customName.trim() || `自定义主题 ${customThemes.length + 1}`;
    await onSaveCustomTheme({ ...theme, id: uid('theme'), name, isCustom: true });
    setCustomName('');
  };

  return (
    <div>
      <div className="wb-group">
        <div className="wb-group-title">
          <span>9 套预设配色方案</span>
          <button
            type="button"
            className="wb-btn wb-btn-sm"
            onClick={() => onChange(getPresetTheme(defaultThemeId))}
          >
            <RotateCcw size={12} /> 恢复默认主题
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {PRESET_THEMES.map((p) => {
            const active = theme.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onChange({ ...p })}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 9,
                  border: active ? '2px solid var(--wb-primary)' : '1px solid var(--wb-border)',
                  background: active ? 'var(--wb-primary-soft)' : '#FFFFFF',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ display: 'inline-flex', gap: 2, flexShrink: 0 }}>
                  <span style={{ width: 12, height: 20, borderRadius: 3, background: p.primaryColor, border: '1px solid rgba(0,0,0,0.08)' }} />
                  <span style={{ width: 12, height: 20, borderRadius: 3, background: p.pageBg, border: '1px solid rgba(0,0,0,0.12)' }} />
                </span>
                <span style={{ fontSize: 12, fontWeight: 600, flex: 1 }}>{p.name}</span>
                {active && <Check size={13} color="#2563EB" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="wb-group">
        <div className="wb-group-title">保存与应用自定义主题</div>
        <div style={{ display: 'flex', gap: 6, marginBottom: customThemes.length ? 10 : 0 }}>
          <input
            className="wb-input"
            value={customName}
            placeholder="输入自定义主题名称…"
            onChange={(e) => setCustomName(e.target.value)}
          />
          <button type="button" className="wb-btn wb-btn-soft wb-btn-sm" onClick={handleSaveCustom}>
            <Save size={12} /> 保存当前
          </button>
        </div>
        {customThemes.length > 0 && (
          <div style={{ display: 'grid', gap: 6 }}>
            {customThemes.map((ct) => (
              <div key={ct.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px', borderRadius: 8, border: '1px solid var(--wb-border)', background: '#F8FAFC' }}>
                <span style={{ width: 14, height: 14, borderRadius: 4, background: ct.primaryColor }} />
                <button
                  type="button"
                  style={{ flex: 1, textAlign: 'left', border: 'none', background: 'none', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => onChange({ ...ct })}
                >
                  {ct.name}
                </button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon" onClick={() => onDeleteCustomTheme(ct.id)}>
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="wb-group">
        <div className="wb-group-title">精细配色（颜色选择器 + HEX）</div>
        <div style={{ display: 'grid', gap: 9 }}>
          {COLOR_FIELDS.map(({ key, label }) => {
            const val = String(theme[key] || '#2563EB');
            return (
              <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--wb-text-sub)' }}>{label}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="color"
                    value={/^#[0-9a-fA-F]{6}$/.test(val) ? val : '#2563EB'}
                    onChange={(e) => patch({ [key]: e.target.value } as Partial<ThemeConfig>)}
                    style={{ width: 32, height: 28, border: 'none', background: 'none', cursor: 'pointer' }}
                  />
                  <input
                    className="wb-input"
                    style={{ width: 96, padding: '5px 8px', fontSize: 12 }}
                    value={val}
                    onChange={(e) => patch({ [key]: e.target.value } as Partial<ThemeConfig>)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="wb-group">
        <div className="wb-group-title">圆角、阴影、排版与间距</div>
        <div className="wb-field">
          <label className="wb-label">字体风格</label>
          <select className="wb-select" value={theme.fontFamily} onChange={(e) => patch({ fontFamily: e.target.value })}>
            {FONT_OPTIONS.map((f) => (
              <option key={f.label} value={f.value}>{f.label}</option>
            ))}
          </select>
        </div>
        <div className="wb-field">
          <label className="wb-label">阴影强度</label>
          <select className="wb-select" value={theme.shadowStrength} onChange={(e) => patch({ shadowStrength: e.target.value as ShadowStrength })}>
            <option value="none">无阴影（极简扁平）</option>
            <option value="soft">轻量柔和阴影（推荐）</option>
            <option value="medium">中等层次阴影</option>
            <option value="strong">深邃立体阴影</option>
          </select>
        </div>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">按钮圆角：{theme.buttonRadius}px</label>
            <input type="range" min={0} max={28} value={theme.buttonRadius} onChange={(e) => patch({ buttonRadius: Number(e.target.value) })} style={{ width: '100%' }} />
          </div>
          <div className="wb-field">
            <label className="wb-label">卡片圆角：{theme.cardRadius}px</label>
            <input type="range" min={0} max={28} value={theme.cardRadius} onChange={(e) => patch({ cardRadius: Number(e.target.value) })} style={{ width: '100%' }} />
          </div>
        </div>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">模块间距：{theme.sectionSpacing}px</label>
            <input type="range" min={36} max={116} step={4} value={theme.sectionSpacing} onChange={(e) => patch({ sectionSpacing: Number(e.target.value) })} style={{ width: '100%' }} />
          </div>
          <div className="wb-field">
            <label className="wb-label">页面最大宽度：{theme.maxWidth}px</label>
            <input type="range" min={960} max={1400} step={20} value={theme.maxWidth} onChange={(e) => patch({ maxWidth: Number(e.target.value) })} style={{ width: '100%' }} />
          </div>
        </div>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">标题字号比例：{Math.round(theme.headingScale * 100)}%</label>
            <input type="range" min={0.85} max={1.3} step={0.05} value={theme.headingScale} onChange={(e) => patch({ headingScale: Number(e.target.value) })} style={{ width: '100%' }} />
          </div>
          <div className="wb-field">
            <label className="wb-label">正文字号：{theme.bodySize}px</label>
            <input type="range" min={13} max={18} step={1} value={theme.bodySize} onChange={(e) => patch({ bodySize: Number(e.target.value) })} style={{ width: '100%' }} />
          </div>
        </div>
      </div>
    </div>
  );
};
