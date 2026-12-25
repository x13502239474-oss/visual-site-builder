import React, { useMemo, useState } from 'react';
import { Search, Eye, Plus, RefreshCw, X, Check } from 'lucide-react';
import type { SiteProject, TemplateDefinition } from '../types/site';
import { TEMPLATES, createProjectFromTemplate } from '../templates/catalog';
import { renderSiteHtml } from '../renderer/renderSite';

interface TemplatesPageProps {
  currentProject: SiteProject | null;
  onCreateFromTemplate: (templateId: string) => void;
  onApplyTemplateToCurrent: (templateId: string, resetContent: boolean) => void;
}

const CATEGORIES = ['全部', '企业官网', '个人品牌', '制造与建材', '产品与招商', '作品集', '活动推广'] as const;

export const TemplatesPage: React.FC<TemplatesPageProps> = ({
  currentProject,
  onCreateFromTemplate,
  onApplyTemplateToCurrent,
}) => {
  const [cat, setCat] = useState<string>('全部');
  const [query, setQuery] = useState('');
  const [previewTpl, setPreviewTpl] = useState<TemplateDefinition | null>(null);
  const [switchTarget, setSwitchTarget] = useState<TemplateDefinition | null>(null);
  const [resetContent, setResetContent] = useState(false);

  const filtered = TEMPLATES.filter((t) => {
    if (cat !== '全部' && t.category !== cat) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.tagline.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.layoutSignature.toLowerCase().includes(q)
    );
  });

  const previewHtml = useMemo(() => {
    if (!previewTpl) return '';
    const tempProject = createProjectFromTemplate(previewTpl.id, previewTpl.name, true);
    return renderSiteHtml(tempProject, { mode: 'export' });
  }, [previewTpl]);

  return (
    <div className="wb-full-pane">
      <div style={{ maxWidth: 1240, margin: '0 auto' }}>
        <div style={{ marginBottom: 18 }}>
          <h1 style={{ fontSize: 22, margin: '0 0 4px' }}>商业模板中心（12 套独立版式）</h1>
          <p style={{ fontSize: 13, color: 'var(--wb-muted)', margin: 0 }}>
            每套模板均拥有独立的页面结构、首屏布局、模块组合与行业视觉方案。已有项目切换模板时默认智能保留您的内容与联系方式。
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            marginBottom: 18,
            padding: 12,
            background: '#FFFFFF',
            borderRadius: 12,
            border: '1px solid var(--wb-border)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={`wb-btn wb-btn-sm${cat === c ? ' wb-btn-primary' : ''}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div style={{ position: 'relative', minWidth: 220 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: '#94A3B8' }} />
            <input
              className="wb-input"
              style={{ paddingLeft: 32 }}
              value={query}
              placeholder="搜索门窗、名片、设计、招商…"
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="wb-grid-cards">
          {filtered.map((tpl) => {
            const isCurrent = currentProject?.templateId === tpl.id;
            return (
              <article key={tpl.id} className="wb-card">
                <div className="wb-card-cover" style={{ cursor: 'pointer' }} onClick={() => setPreviewTpl(tpl)}>
                  <img src={tpl.thumbnail} alt={tpl.name} />
                  <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6 }}>
                    <span className="wb-badge" style={{ background: 'rgba(15,23,42,0.75)', color: '#FFFFFF' }}>{tpl.category}</span>
                    {isCurrent && <span className="wb-badge" style={{ background: '#2563EB', color: '#FFFFFF' }}><Check size={11} /> 当前使用</span>}
                  </div>
                </div>
                <div style={{ padding: 14, display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <strong style={{ fontSize: 15, marginBottom: 4 }}>{tpl.name}</strong>
                  <div style={{ fontSize: 12, color: 'var(--wb-primary)', fontWeight: 500, marginBottom: 6 }}>
                    {tpl.layoutSignature}
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--wb-muted)', margin: '0 0 12px', flex: 1, lineHeight: 1.5 }}>
                    {tpl.description}
                  </p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button type="button" className="wb-btn wb-btn-sm" onClick={() => setPreviewTpl(tpl)}>
                      <Eye size={13} /> 大图预览
                    </button>
                    {currentProject && (
                      <button
                        type="button"
                        className="wb-btn wb-btn-sm wb-btn-soft"
                        onClick={() => {
                          setResetContent(false);
                          setSwitchTarget(tpl);
                        }}
                      >
                        <RefreshCw size={13} /> 套用到本项目
                      </button>
                    )}
                    <button
                      type="button"
                      className="wb-btn wb-btn-primary wb-btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => onCreateFromTemplate(tpl.id)}
                    >
                      <Plus size={13} /> 创建新项目
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {previewTpl && (
        <div className="wb-modal-mask" onClick={() => setPreviewTpl(null)}>
          <div className="wb-modal is-wide" onClick={(e) => e.stopPropagation()}>
            <div className="wb-modal-head">
              <div>
                <strong>{previewTpl.name}</strong>
                <span style={{ fontSize: 12, color: 'var(--wb-muted)', marginLeft: 10 }}>{previewTpl.layoutSignature}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="wb-btn wb-btn-primary wb-btn-sm"
                  onClick={() => {
                    onCreateFromTemplate(previewTpl.id);
                    setPreviewTpl(null);
                  }}
                >
                  使用此模板新建项目
                </button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => setPreviewTpl(null)}>
                  <X size={16} />
                </button>
              </div>
            </div>
            <div style={{ flex: 1, background: '#E2E8F0' }}>
              <iframe
                title={previewTpl.name}
                srcDoc={previewHtml}
                sandbox="allow-scripts allow-forms"
                style={{ width: '100%', height: '100%', border: 'none' }}
              />
            </div>
          </div>
        </div>
      )}

      {switchTarget && currentProject && (
        <div className="wb-modal-mask" onClick={() => setSwitchTarget(null)}>
          <div className="wb-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="wb-modal-head">
              <strong>切换模板确认：{switchTarget.name}</strong>
              <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => setSwitchTarget(null)}>
                <X size={15} />
              </button>
            </div>
            <div className="wb-modal-body" style={{ fontSize: 13, lineHeight: 1.6 }}>
              <p style={{ marginTop: 0 }}>
                即将把当前项目 <strong>「{currentProject.name}」</strong> 切换为 <strong>{switchTarget.name}</strong>。切换前系统会自动为您保存快照（并支持撤销）。
              </p>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: 10, borderRadius: 8, background: '#F8FAFC', border: '1px solid var(--wb-border)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={resetContent}
                  onChange={(e) => setResetContent(e.target.checked)}
                  style={{ marginTop: 3 }}
                />
                <span>
                  <strong>同时重置为新模板的示例内容</strong>
                  <div style={{ fontSize: 11, color: 'var(--wb-muted)' }}>
                    不勾选（推荐）：自动保留您已填写的品牌名、简介、产品、案例、上传图片与微信号/联系方式，仅应用新模板的版式和配色。
                  </div>
                </span>
              </label>
            </div>
            <div className="wb-modal-foot">
              <button type="button" className="wb-btn" onClick={() => setSwitchTarget(null)}>取消</button>
              <button
                type="button"
                className="wb-btn wb-btn-primary"
                onClick={() => {
                  onApplyTemplateToCurrent(switchTarget.id, resetContent);
                  setSwitchTarget(null);
                }}
              >
                确认切换模板
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
