import React, { useMemo } from 'react';
import { Download, FileJson, Eye, AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { ExportSettings, SiteProject } from '../types/site';
import { runExportPreflight } from '../exporter/exportHtml';
import { formatBytes } from '../utils/id';

interface ExportPanelProps {
  project: SiteProject;
  onUpdateExportSettings: (patch: Partial<ExportSettings>) => void;
  onExportHtml: () => void;
  onExportProjectBackup: () => void;
  onOpenExportPreview: () => void;
  onJumpToModule: (moduleId: string) => void;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({
  project,
  onUpdateExportSettings,
  onExportHtml,
  onExportProjectBackup,
  onOpenExportPreview,
  onJumpToModule,
}) => {
  const es = project.exportSettings;
  const preflight = useMemo(() => runExportPreflight(project), [project]);
  const errorCount = preflight.issues.filter((i) => i.level === 'error').length;

  return (
    <div>
      <div className="wb-group" style={{ background: 'linear-gradient(135deg, #EFF6FF, #F8FAFC)', borderColor: 'var(--wb-primary-border)' }}>
        <div className="wb-group-title">
          <span>一键交付独立 HTML 网站</span>
          <span className="wb-badge">{formatBytes(preflight.estimatedBytes)}</span>
        </div>
        <p style={{ fontSize: 12, color: 'var(--wb-text-sub)', margin: '0 0 12px', lineHeight: 1.5 }}>
          导出的单文件 HTML 内联全部样式、脚本与 Base64 图片，<strong>不含编辑器本身</strong>、不依赖 React/CDN/联网，Windows 直接双击打开或重命名为 <code>index.html</code> 即可部署至 GitHub Pages。
        </p>
        <div style={{ display: 'grid', gap: 8 }}>
          <button
            type="button"
            className="wb-btn wb-btn-primary"
            style={{ width: '100%' }}
            onClick={onExportHtml}
          >
            <Download size={15} />
            导出独立 HTML 网站（交付客户）
          </button>
          <div className="wb-row-2">
            <button type="button" className="wb-btn" onClick={onOpenExportPreview}>
              <Eye size={14} /> 导出前纯净预览
            </button>
            <button type="button" className="wb-btn wb-btn-soft" onClick={onExportProjectBackup}>
              <FileJson size={14} /> 导出项目 JSON 备份
            </button>
          </div>
        </div>
        <div style={{ fontSize: 11, color: 'var(--wb-muted)', marginTop: 8 }}>
          区分说明：「独立 HTML」用于交付客户直接打开；「项目 JSON 备份」包含全部可编辑模块与图片素材，用于换电脑重新导入继续编辑。
        </div>
      </div>

      <div className="wb-group">
        <div className="wb-group-title">
          <span>导出前自动质检 ({errorCount === 0 ? '可正常导出' : `${errorCount} 项需处理`})</span>
        </div>
        <div style={{ display: 'grid', gap: 7 }}>
          {preflight.issues.map((iss, idx) => {
            const Icon = iss.level === 'error' ? AlertCircle : iss.level === 'warning' ? AlertTriangle : CheckCircle2;
            const color = iss.level === 'error' ? '#DC2626' : iss.level === 'warning' ? '#B45309' : '#059669';
            const bg = iss.level === 'error' ? '#FEF2F2' : iss.level === 'warning' ? '#FFFBEB' : '#ECFDF5';
            return (
              <div
                key={`${iss.code}_${idx}`}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: bg,
                  color,
                  fontSize: 12,
                  cursor: iss.moduleId ? 'pointer' : 'default',
                }}
                onClick={() => iss.moduleId && onJumpToModule(iss.moduleId)}
              >
                <Icon size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                <span style={{ flex: 1 }}>{iss.message}</span>
                {iss.moduleId && <span style={{ textDecoration: 'underline', flexShrink: 0 }}>去修改</span>}
              </div>
            );
          })}
        </div>
      </div>

      <div className="wb-group">
        <div className="wb-group-title">导出文件与 SEO / 分享信息</div>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">导出文件名</label>
            <input className="wb-input" value={es.fileName} onChange={(e) => onUpdateExportSettings({ fileName: e.target.value })} placeholder="index.html" />
          </div>
          <div className="wb-field">
            <label className="wb-label">品牌名称</label>
            <input className="wb-input" value={es.brandName} onChange={(e) => onUpdateExportSettings({ brandName: e.target.value })} />
          </div>
        </div>
        <div className="wb-field">
          <label className="wb-label">网站标题 (&lt;title&gt;)</label>
          <input className="wb-input" value={es.siteTitle} onChange={(e) => onUpdateExportSettings({ siteTitle: e.target.value })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">网站描述 (meta description)</label>
          <textarea className="wb-textarea" value={es.siteDescription} onChange={(e) => onUpdateExportSettings({ siteDescription: e.target.value })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">网站关键词</label>
          <input className="wb-input" value={es.siteKeywords} onChange={(e) => onUpdateExportSettings({ siteKeywords: e.target.value })} placeholder="用逗号分隔" />
        </div>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">社交分享标题 (og:title)</label>
            <input className="wb-input" value={es.shareTitle} onChange={(e) => onUpdateExportSettings({ shareTitle: e.target.value })} />
          </div>
          <div className="wb-field">
            <label className="wb-label">社交分享描述</label>
            <input className="wb-input" value={es.shareDescription} onChange={(e) => onUpdateExportSettings({ shareDescription: e.target.value })} />
          </div>
        </div>
        <div className="wb-field">
          <label className="wb-label">默认图片压缩质量参考：{Math.round((es.imageQuality || 0.85) * 100)}%</label>
          <input type="range" min={0.5} max={0.95} step={0.05} value={es.imageQuality || 0.85} onChange={(e) => onUpdateExportSettings({ imageQuality: Number(e.target.value) })} style={{ width: '100%' }} />
        </div>
        <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={es.showFooter} onChange={(e) => onUpdateExportSettings({ showFooter: e.target.checked })} />
            导出页面显示底部页脚
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={es.minifyCode} onChange={(e) => onUpdateExportSettings({ minifyCode: e.target.checked })} />
            压缩导出的 CSS 与 JS 代码体积
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={es.keepComments} onChange={(e) => onUpdateExportSettings({ keepComments: e.target.checked })} />
            在 HTML 中保留模块结构注释（便于二次维护）
          </label>
        </div>
      </div>
    </div>
  );
};
