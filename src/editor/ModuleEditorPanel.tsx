import React from 'react';
import { RotateCcw, Eye, EyeOff } from 'lucide-react';
import type { AssetItem, CompressionMode, SiteModule } from '../types/site';
import { MODULE_REGISTRY } from '../modules/registry';
import {
  AboutEditor,
  AdvantagesEditor,
  CasesEditor,
  GalleryEditor,
  HeroEditor,
  NavbarEditor,
  ProductsEditor,
  ServicesEditor,
} from './editorsBasic';
import {
  ContactEditor,
  CustomTextEditor,
  FaqEditor,
  FooterEditor,
  InquiryEditor,
  ProcessEditor,
  QuoteEditor,
  TestimonialsEditor,
} from './editorsInteractive';

interface ModuleEditorPanelProps {
  modules: SiteModule[];
  selectedModuleId: string | null;
  onSelectModule: (id: string) => void;
  onUpdateModule: (updated: SiteModule) => void;
  onResetModule: (id: string) => void;
  assets: AssetItem[];
  projectId: string;
  onAssetAdded: (asset: AssetItem) => Promise<void>;
  compressionMode: CompressionMode;
}

export const ModuleEditorPanel: React.FC<ModuleEditorPanelProps> = ({
  modules,
  selectedModuleId,
  onSelectModule,
  onUpdateModule,
  onResetModule,
  assets,
  projectId,
  onAssetAdded,
  compressionMode,
}) => {
  const mod = modules.find((m) => m.id === selectedModuleId) || modules[0];
  if (!mod) {
    return <div style={{ color: 'var(--wb-muted)', fontSize: 13 }}>当前页面暂无模块，请先在「页面模块」中添加。</div>;
  }

  const meta = MODULE_REGISTRY[mod.type];
  const ov = mod.styleOverride || {};

  const updateOverride = (patch: Partial<NonNullable<SiteModule['styleOverride']>>) => {
    onUpdateModule({
      ...mod,
      styleOverride: { ...ov, ...patch },
    });
  };

  return (
    <div>
      <div className="wb-group" style={{ background: '#F8FAFC' }}>
        <div className="wb-field">
          <label className="wb-label">快速切换当前编辑模块</label>
          <select className="wb-select" value={mod.id} onChange={(e) => onSelectModule(e.target.value)}>
            {modules.map((m, i) => (
              <option key={m.id} value={m.id}>
                {i + 1}. {m.title || MODULE_REGISTRY[m.type]?.label}（{MODULE_REGISTRY[m.type]?.label}）{!m.visible ? ' [已隐藏]' : ''}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <span className="wb-badge">{meta?.label}</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="wb-btn wb-btn-sm"
              onClick={() => onUpdateModule({ ...mod, visible: !mod.visible })}
            >
              {mod.visible ? <Eye size={12} /> : <EyeOff size={12} />}
              {mod.visible ? '显示中' : '已隐藏'}
            </button>
            <button
              type="button"
              className="wb-btn wb-btn-sm"
              onClick={() => onResetModule(mod.id)}
              title="恢复此模块的默认配置"
            >
              <RotateCcw size={12} />
              恢复默认
            </button>
          </div>
        </div>
      </div>

      {mod.type !== 'navbar' && mod.type !== 'footer' && (
        <div className="wb-group">
          <div className="wb-group-title">模块标题与局部样式覆盖</div>
          <div className="wb-row-2">
            <div className="wb-field">
              <label className="wb-label">模块主标题</label>
              <input className="wb-input" value={mod.title} onChange={(e) => onUpdateModule({ ...mod, title: e.target.value })} />
            </div>
            <div className="wb-field">
              <label className="wb-label">锚点 ID（用于导航跳转）</label>
              <input className="wb-input" value={mod.anchorId} onChange={(e) => onUpdateModule({ ...mod, anchorId: e.target.value.replace(/[^a-zA-Z0-9_-]/g, '') })} />
            </div>
          </div>
          <div className="wb-field">
            <label className="wb-label">模块副标题</label>
            <input className="wb-input" value={mod.subtitle || ''} onChange={(e) => onUpdateModule({ ...mod, subtitle: e.target.value })} />
          </div>
          <div className="wb-row-3">
            <div className="wb-field">
              <label className="wb-label">局部背景色</label>
              <input className="wb-input" value={ov.backgroundColor || ''} placeholder="默认" onChange={(e) => updateOverride({ backgroundColor: e.target.value || undefined })} />
            </div>
            <div className="wb-field">
              <label className="wb-label">局部文字色</label>
              <input className="wb-input" value={ov.textColor || ''} placeholder="默认" onChange={(e) => updateOverride({ textColor: e.target.value || undefined })} />
            </div>
            <div className="wb-field">
              <label className="wb-label">上下间距(px)</label>
              <input
                type="number"
                className="wb-input"
                value={ov.paddingY ?? ''}
                placeholder="跟随主题"
                onChange={(e) => updateOverride({ paddingY: e.target.value === '' ? undefined : Number(e.target.value) })}
              />
            </div>
          </div>
        </div>
      )}

      {mod.type === 'navbar' && <NavbarEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'hero' && <HeroEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'about' && <AboutEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'services' && <ServicesEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'advantages' && <AdvantagesEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'products' && <ProductsEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'gallery' && <GalleryEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'cases' && <CasesEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'process' && <ProcessEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'testimonials' && <TestimonialsEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'faq' && <FaqEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'quote' && <QuoteEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'contact' && <ContactEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'inquiry' && <InquiryEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'customText' && <CustomTextEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
      {mod.type === 'footer' && <FooterEditor module={mod} onChange={onUpdateModule} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} />}
    </div>
  );
};
