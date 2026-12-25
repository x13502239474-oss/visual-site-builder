import React, { useRef, useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Upload } from 'lucide-react';
import type { AssetItem, CompressionMode, SiteModule } from '../types/site';
import { ImageField } from '../components/ImageField';
import { compressImageFile } from '../utils/imageCompressor';
import { uid } from '../utils/id';

export interface SubEditorProps<T extends SiteModule> {
  module: T;
  onChange: (next: T) => void;
  assets: AssetItem[];
  projectId: string;
  onAssetAdded: (asset: AssetItem) => Promise<void>;
  compressionMode: CompressionMode;
}

function swapItems<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const copy = [...arr];
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy;
}

export const NavbarEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'navbar' }>>> = ({
  module,
  onChange,
  assets,
  projectId,
  onAssetAdded,
  compressionMode,
}) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  return (
    <>
      <div className="wb-group">
        <div className="wb-group-title">品牌标识与样式</div>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">品牌名称</label>
            <input className="wb-input" value={d.brandName} onChange={(e) => patch({ brandName: e.target.value })} />
          </div>
          <div className="wb-field">
            <label className="wb-label">品牌英文名</label>
            <input className="wb-input" value={d.brandEnName} onChange={(e) => patch({ brandEnName: e.target.value })} />
          </div>
        </div>
        <ImageField
          label="品牌 Logo"
          value={d.logoUrl}
          onChange={(url) => patch({ logoUrl: url })}
          assets={assets}
          projectId={projectId}
          onAssetAdded={onAssetAdded}
          compressionMode={compressionMode}
          compact
        />
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">联系按钮文字</label>
            <input className="wb-input" value={d.ctaText} onChange={(e) => patch({ ctaText: e.target.value })} />
          </div>
          <div className="wb-field">
            <label className="wb-label">按钮跳转目标</label>
            <input className="wb-input" value={d.ctaTarget} onChange={(e) => patch({ ctaTarget: e.target.value })} placeholder="#contact 或 https://..." />
          </div>
        </div>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">导航背景颜色</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input type="color" value={d.bgColor || '#FFFFFF'} onChange={(e) => patch({ bgColor: e.target.value })} style={{ width: 38, height: 34, border: 'none', background: 'none' }} />
              <input className="wb-input" value={d.bgColor} onChange={(e) => patch({ bgColor: e.target.value })} />
            </div>
          </div>
          <div className="wb-field" style={{ display: 'flex', alignItems: 'flex-end' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer', paddingBottom: 8 }}>
              <input type="checkbox" checked={d.sticky} onChange={(e) => patch({ sticky: e.target.checked })} />
              固定在页面顶部
            </label>
          </div>
        </div>
      </div>

      <div className="wb-group">
        <div className="wb-group-title">
          <span>导航菜单项（支持锚点 #about / #products）</span>
          <button
            type="button"
            className="wb-btn wb-btn-sm wb-btn-soft"
            onClick={() => patch({ links: [...d.links, { id: uid('nav'), label: '新菜单', target: '#contact' }] })}
          >
            <Plus size={12} /> 添加
          </button>
        </div>
        {d.links.map((lk, idx) => (
          <div key={lk.id} className="wb-item-card" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input
              className="wb-input"
              value={lk.label}
              placeholder="菜单名称"
              onChange={(e) => {
                const next = [...d.links];
                next[idx] = { ...lk, label: e.target.value };
                patch({ links: next });
              }}
            />
            <input
              className="wb-input"
              value={lk.target}
              placeholder="#products"
              onChange={(e) => {
                const next = [...d.links];
                next[idx] = { ...lk, target: e.target.value };
                patch({ links: next });
              }}
            />
            <button
              type="button"
              className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon"
              onClick={() => patch({ links: d.links.filter((_, i) => i !== idx) })}
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </>
  );
};

export const HeroEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'hero' }>>> = ({
  module,
  onChange,
  assets,
  projectId,
  onAssetAdded,
  compressionMode,
}) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  return (
    <>
      <div className="wb-group">
        <div className="wb-group-title">首屏版式与视觉</div>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">布局模式</label>
            <select className="wb-select" value={d.layout} onChange={(e) => patch({ layout: e.target.value as typeof d.layout })}>
              <option value="bg-cover">大图背景</option>
              <option value="split-right">左文右图</option>
              <option value="centered">居中布局</option>
              <option value="fullscreen">全屏首屏</option>
              <option value="carousel">图片轮播</option>
            </select>
          </div>
          <div className="wb-field">
            <label className="wb-label">文字对齐</label>
            <select className="wb-select" value={d.textAlign} onChange={(e) => patch({ textAlign: e.target.value as typeof d.textAlign })}>
              <option value="left">左对齐</option>
              <option value="center">居中对齐</option>
              <option value="right">右对齐</option>
            </select>
          </div>
        </div>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">图片焦点位置</label>
            <select className="wb-select" value={d.imagePosition} onChange={(e) => patch({ imagePosition: e.target.value as typeof d.imagePosition })}>
              <option value="center">居中</option>
              <option value="top">顶部</option>
              <option value="bottom">底部</option>
            </select>
          </div>
          <div className="wb-field">
            <label className="wb-label">遮罩透明度：{Math.round(d.overlayOpacity * 100)}%</label>
            <input
              type="range"
              min={0}
              max={0.85}
              step={0.05}
              value={d.overlayOpacity}
              onChange={(e) => patch({ overlayOpacity: Number(e.target.value) })}
              style={{ width: '100%' }}
            />
          </div>
        </div>
        <div className="wb-field">
          <label className="wb-label">背景底色</label>
          <div style={{ display: 'flex', gap: 6 }}>
            <input type="color" value={d.bgColor || '#0F172A'} onChange={(e) => patch({ bgColor: e.target.value })} style={{ width: 38, height: 34, border: 'none', background: 'none' }} />
            <input className="wb-input" value={d.bgColor} onChange={(e) => patch({ bgColor: e.target.value })} />
          </div>
        </div>
        <ImageField
          label="主背景图 / 右侧展示图"
          value={d.bgImage}
          onChange={(url) => patch({ bgImage: url })}
          assets={assets}
          projectId={projectId}
          onAssetAdded={onAssetAdded}
          compressionMode={compressionMode}
        />
      </div>

      <div className="wb-group">
        <div className="wb-group-title">文案与行动按钮</div>
        <div className="wb-field">
          <label className="wb-label">顶部小标签</label>
          <input className="wb-input" value={d.eyebrow} onChange={(e) => patch({ eyebrow: e.target.value })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">主标题</label>
          <input className="wb-input" value={d.headline} onChange={(e) => patch({ headline: e.target.value })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">副标题</label>
          <textarea className="wb-textarea" value={d.subheadline} onChange={(e) => patch({ subheadline: e.target.value })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">宣传语</label>
          <input className="wb-input" value={d.slogan} onChange={(e) => patch({ slogan: e.target.value })} />
        </div>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">主按钮文字</label>
            <input className="wb-input" value={d.primaryBtnText} onChange={(e) => patch({ primaryBtnText: e.target.value })} />
          </div>
          <div className="wb-field">
            <label className="wb-label">主按钮动作（锚点/链接）</label>
            <input className="wb-input" value={d.primaryBtnAction} onChange={(e) => patch({ primaryBtnAction: e.target.value })} />
          </div>
        </div>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">次按钮文字</label>
            <input className="wb-input" value={d.secondaryBtnText} onChange={(e) => patch({ secondaryBtnText: e.target.value })} />
          </div>
          <div className="wb-field">
            <label className="wb-label">次按钮动作</label>
            <input className="wb-input" value={d.secondaryBtnAction} onChange={(e) => patch({ secondaryBtnAction: e.target.value })} />
          </div>
        </div>
      </div>

      {d.layout === 'carousel' && (
        <div className="wb-group">
          <div className="wb-group-title">
            <span>轮播图列表 ({d.slides.length})</span>
            <button
              type="button"
              className="wb-btn wb-btn-sm wb-btn-soft"
              onClick={() =>
                patch({
                  slides: [...d.slides, { id: uid('sl'), imageUrl: d.bgImage, title: '新增轮播标题', subtitle: '填写该页副标题说明' }],
                })
              }
            >
              <Plus size={12} /> 新增轮播页
            </button>
          </div>
          {d.slides.map((sl, i) => (
            <div key={sl.id} className="wb-item-card">
              <div className="wb-item-head">
                <strong style={{ fontSize: 12 }}>第 {i + 1} 张轮播</strong>
                <button
                  type="button"
                  className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon"
                  onClick={() => patch({ slides: d.slides.filter((_, idx) => idx !== i) })}
                >
                  <Trash2 size={12} />
                </button>
              </div>
              <div className="wb-field">
                <input
                  className="wb-input"
                  value={sl.title}
                  placeholder="轮播主标题"
                  onChange={(e) => {
                    const next = [...d.slides];
                    next[i] = { ...sl, title: e.target.value };
                    patch({ slides: next });
                  }}
                />
              </div>
              <div className="wb-field">
                <input
                  className="wb-input"
                  value={sl.subtitle}
                  placeholder="轮播副标题"
                  onChange={(e) => {
                    const next = [...d.slides];
                    next[i] = { ...sl, subtitle: e.target.value };
                    patch({ slides: next });
                  }}
                />
              </div>
              <ImageField
                label="轮播图片"
                value={sl.imageUrl}
                onChange={(url) => {
                  const next = [...d.slides];
                  next[i] = { ...sl, imageUrl: url };
                  patch({ slides: next });
                }}
                assets={assets}
                projectId={projectId}
                onAssetAdded={onAssetAdded}
                compressionMode={compressionMode}
                compact
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export const AboutEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'about' }>>> = ({
  module,
  onChange,
  assets,
  projectId,
  onAssetAdded,
  compressionMode,
}) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  return (
    <div className="wb-group">
      <div className="wb-group-title">个人或企业简介信息</div>
      <div className="wb-field">
        <label className="wb-label">名称</label>
        <input className="wb-input" value={d.name} onChange={(e) => patch({ name: e.target.value })} />
      </div>
      <div className="wb-field">
        <label className="wb-label">身份定位 / 企业标语</label>
        <input className="wb-input" value={d.roleOrTagline} onChange={(e) => patch({ roleOrTagline: e.target.value })} />
      </div>
      <ImageField
        label="头像或企业实景图"
        value={d.imageUrl}
        onChange={(url) => patch({ imageUrl: url })}
        assets={assets}
        projectId={projectId}
        onAssetAdded={onAssetAdded}
        compressionMode={compressionMode}
      />
      <div className="wb-row-3">
        <div className="wb-field">
          <label className="wb-label">成立时间</label>
          <input className="wb-input" value={d.foundedYear} onChange={(e) => patch({ foundedYear: e.target.value })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">所在城市</label>
          <input className="wb-input" value={d.city} onChange={(e) => patch({ city: e.target.value })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">行业领域</label>
          <input className="wb-input" value={d.industry} onChange={(e) => patch({ industry: e.target.value })} />
        </div>
      </div>
      <div className="wb-field">
        <label className="wb-label">核心简介</label>
        <textarea className="wb-textarea" value={d.summary} onChange={(e) => patch({ summary: e.target.value })} />
      </div>
      <div className="wb-field">
        <label className="wb-label">详细介绍（每行一段）</label>
        <textarea
          className="wb-textarea"
          value={(d.paragraphs || []).join('\n')}
          onChange={(e) => patch({ paragraphs: e.target.value.split('\n') })}
        />
      </div>
      <div className="wb-field">
        <label className="wb-label">重点亮点（每行一条）</label>
        <textarea
          className="wb-textarea"
          value={(d.highlights || []).join('\n')}
          onChange={(e) => patch({ highlights: e.target.value.split('\n') })}
        />
      </div>
      <div className="wb-field">
        <label className="wb-label">补充说明（支持 &lt;strong&gt; / &lt;em&gt; 安全富文本）</label>
        <textarea className="wb-textarea" value={d.richNotes} onChange={(e) => patch({ richNotes: e.target.value })} />
      </div>
    </div>
  );
};

export const ServicesEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'services' }>>> = ({
  module,
  onChange,
  assets,
  projectId,
  onAssetAdded,
  compressionMode,
}) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  return (
    <>
      <div className="wb-group">
        <div className="wb-field">
          <label className="wb-label">展示布局</label>
          <select className="wb-select" value={d.layout} onChange={(e) => patch({ layout: e.target.value as typeof d.layout })}>
            <option value="grid-3">三列网格</option>
            <option value="grid-4">四列网格</option>
            <option value="list">图文列表</option>
            <option value="horizontal">横向滑动展示</option>
            <option value="icon-grid">极简图标卡片</option>
          </select>
        </div>
      </div>

      <div className="wb-group">
        <div className="wb-group-title">
          <span>业务项目 ({d.items.length})</span>
          <button
            type="button"
            className="wb-btn wb-btn-sm wb-btn-soft"
            onClick={() =>
              patch({
                items: [
                  ...d.items,
                  {
                    id: uid('srv'),
                    name: '新增核心业务',
                    imageUrl: '',
                    icon: 'compass',
                    description: '简述该业务解决的客户问题与交付方式',
                    advantage: '核心优势说明',
                    scope: '适用服务范围',
                    ctaText: '立即咨询',
                    ctaTarget: '#contact',
                  },
                ],
              })
            }
          >
            <Plus size={12} /> 添加业务
          </button>
        </div>
        {d.items.map((it, idx) => (
          <div key={it.id} className="wb-item-card">
            <div className="wb-item-head">
              <strong style={{ fontSize: 12 }}>{it.name || `业务 ${idx + 1}`}</strong>
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => patch({ items: swapItems(d.items, idx, -1) })}><ArrowUp size={12} /></button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => patch({ items: swapItems(d.items, idx, 1) })}><ArrowDown size={12} /></button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon" onClick={() => patch({ items: d.items.filter((_, i) => i !== idx) })}><Trash2 size={12} /></button>
              </div>
            </div>
            <div className="wb-field">
              <label className="wb-label">业务名称</label>
              <input className="wb-input" value={it.name} onChange={(e) => { const n = [...d.items]; n[idx] = { ...it, name: e.target.value }; patch({ items: n }); }} />
            </div>
            <div className="wb-field">
              <label className="wb-label">业务介绍</label>
              <textarea className="wb-textarea" value={it.description} onChange={(e) => { const n = [...d.items]; n[idx] = { ...it, description: e.target.value }; patch({ items: n }); }} />
            </div>
            <div className="wb-row-2">
              <div className="wb-field">
                <label className="wb-label">业务优势</label>
                <input className="wb-input" value={it.advantage} onChange={(e) => { const n = [...d.items]; n[idx] = { ...it, advantage: e.target.value }; patch({ items: n }); }} />
              </div>
              <div className="wb-field">
                <label className="wb-label">服务范围</label>
                <input className="wb-input" value={it.scope} onChange={(e) => { const n = [...d.items]; n[idx] = { ...it, scope: e.target.value }; patch({ items: n }); }} />
              </div>
            </div>
            <div className="wb-row-2">
              <div className="wb-field">
                <label className="wb-label">咨询按钮文字</label>
                <input className="wb-input" value={it.ctaText} onChange={(e) => { const n = [...d.items]; n[idx] = { ...it, ctaText: e.target.value }; patch({ items: n }); }} />
              </div>
              <div className="wb-field">
                <label className="wb-label">按钮跳转</label>
                <input className="wb-input" value={it.ctaTarget} onChange={(e) => { const n = [...d.items]; n[idx] = { ...it, ctaTarget: e.target.value }; patch({ items: n }); }} />
              </div>
            </div>
            <ImageField
              label="业务配图"
              value={it.imageUrl}
              onChange={(url) => { const n = [...d.items]; n[idx] = { ...it, imageUrl: url }; patch({ items: n }); }}
              assets={assets}
              projectId={projectId}
              onAssetAdded={onAssetAdded}
              compressionMode={compressionMode}
              compact
            />
          </div>
        ))}
      </div>
    </>
  );
};

export const AdvantagesEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'advantages' }>>> = ({
  module,
  onChange,
  assets,
  projectId,
  onAssetAdded,
  compressionMode,
}) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  return (
    <div className="wb-group">
      <div className="wb-field">
        <label className="wb-label">顶部说明/数据提示（正式发布可清空）</label>
        <input className="wb-input" value={d.note} onChange={(e) => patch({ note: e.target.value })} />
      </div>
      <div className="wb-group-title" style={{ marginTop: 12 }}>
        <span>核心优势与数字指标 ({d.items.length})</span>
        <button
          type="button"
          className="wb-btn wb-btn-sm wb-btn-soft"
          onClick={() =>
            patch({
              items: [...d.items, { id: uid('adv'), title: '新优势项', description: '补充优势说明', icon: 'award', imageUrl: '', metricValue: '100%', metricUnit: '' }],
            })
          }
        >
          <Plus size={12} /> 添加指标
        </button>
      </div>
      {d.items.map((it, idx) => (
        <div key={it.id} className="wb-item-card">
          <div className="wb-item-head">
            <strong style={{ fontSize: 12 }}>{it.title}</strong>
            <button type="button" className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon" onClick={() => patch({ items: d.items.filter((_, i) => i !== idx) })}><Trash2 size={12} /></button>
          </div>
          <div className="wb-row-2">
            <div className="wb-field">
              <label className="wb-label">数字指标</label>
              <input className="wb-input" value={it.metricValue} onChange={(e) => { const n = [...d.items]; n[idx] = { ...it, metricValue: e.target.value }; patch({ items: n }); }} />
            </div>
            <div className="wb-field">
              <label className="wb-label">指标单位</label>
              <input className="wb-input" value={it.metricUnit} onChange={(e) => { const n = [...d.items]; n[idx] = { ...it, metricUnit: e.target.value }; patch({ items: n }); }} />
            </div>
          </div>
          <div className="wb-field">
            <label className="wb-label">优势标题</label>
            <input className="wb-input" value={it.title} onChange={(e) => { const n = [...d.items]; n[idx] = { ...it, title: e.target.value }; patch({ items: n }); }} />
          </div>
          <div className="wb-field">
            <label className="wb-label">优势描述</label>
            <input className="wb-input" value={it.description} onChange={(e) => { const n = [...d.items]; n[idx] = { ...it, description: e.target.value }; patch({ items: n }); }} />
          </div>
          <ImageField
            label="自定义图标/小图（可选）"
            value={it.imageUrl}
            onChange={(url) => { const n = [...d.items]; n[idx] = { ...it, imageUrl: url }; patch({ items: n }); }}
            assets={assets}
            projectId={projectId}
            onAssetAdded={onAssetAdded}
            compressionMode={compressionMode}
            compact
          />
        </div>
      ))}
    </div>
  );
};

export const ProductsEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'products' }>>> = ({
  module,
  onChange,
  assets,
  projectId,
  onAssetAdded,
  compressionMode,
}) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  return (
    <>
      <div className="wb-group">
        <div className="wb-group-title">产品展示设置</div>
        <div className="wb-field">
          <label className="wb-label">展示模式</label>
          <select className="wb-select" value={d.layout} onChange={(e) => patch({ layout: e.target.value as typeof d.layout })}>
            <option value="grid">产品网格卡片</option>
            <option value="list">图文详情列表</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <input type="checkbox" checked={d.enableCategoryFilter} onChange={(e) => patch({ enableCategoryFilter: e.target.checked })} />
            启用分类筛选
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <input type="checkbox" checked={d.enableSearch} onChange={(e) => patch({ enableSearch: e.target.checked })} />
            启用产品搜索
          </label>
        </div>
      </div>

      <div className="wb-group">
        <div className="wb-group-title">
          <span>产品列表 ({d.items.length})</span>
          <button
            type="button"
            className="wb-btn wb-btn-sm wb-btn-soft"
            onClick={() =>
              patch({
                items: [
                  ...d.items,
                  {
                    id: uid('prod'),
                    name: '新产品名称',
                    category: '主推系列',
                    imageUrl: '',
                    summary: '简要介绍产品特点与适用场景',
                    specs: '常规尺寸 / 支持定制',
                    material: '优选主材',
                    parameters: '参数配置说明',
                    priceText: '¥ 999 起',
                    showPrice: true,
                    sellingPoints: ['核心卖点一', '核心卖点二'],
                    ctaText: '咨询该产品报价',
                  },
                ],
              })
            }
          >
            <Plus size={12} /> 添加产品
          </button>
        </div>

        {d.items.map((p, idx) => (
          <div key={p.id} className="wb-item-card">
            <div className="wb-item-head">
              <strong style={{ fontSize: 12 }}>{p.name || `产品 ${idx + 1}`}</strong>
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => patch({ items: swapItems(d.items, idx, -1) })}><ArrowUp size={12} /></button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => patch({ items: swapItems(d.items, idx, 1) })}><ArrowDown size={12} /></button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon" onClick={() => patch({ items: d.items.filter((_, i) => i !== idx) })}><Trash2 size={12} /></button>
              </div>
            </div>
            <div className="wb-row-2">
              <div className="wb-field">
                <label className="wb-label">产品名称</label>
                <input className="wb-input" value={p.name} onChange={(e) => { const n = [...d.items]; n[idx] = { ...p, name: e.target.value }; patch({ items: n }); }} />
              </div>
              <div className="wb-field">
                <label className="wb-label">产品分类</label>
                <input className="wb-input" value={p.category} onChange={(e) => { const n = [...d.items]; n[idx] = { ...p, category: e.target.value }; patch({ items: n }); }} />
              </div>
            </div>
            <ImageField
              label="产品图片"
              value={p.imageUrl}
              onChange={(url) => { const n = [...d.items]; n[idx] = { ...p, imageUrl: url }; patch({ items: n }); }}
              assets={assets}
              projectId={projectId}
              onAssetAdded={onAssetAdded}
              compressionMode={compressionMode}
              compact
            />
            <div className="wb-field">
              <label className="wb-label">产品简介</label>
              <textarea className="wb-textarea" value={p.summary} onChange={(e) => { const n = [...d.items]; n[idx] = { ...p, summary: e.target.value }; patch({ items: n }); }} />
            </div>
            <div className="wb-row-2">
              <div className="wb-field">
                <label className="wb-label">产品规格</label>
                <input className="wb-input" value={p.specs} onChange={(e) => { const n = [...d.items]; n[idx] = { ...p, specs: e.target.value }; patch({ items: n }); }} />
              </div>
              <div className="wb-field">
                <label className="wb-label">产品材质</label>
                <input className="wb-input" value={p.material} onChange={(e) => { const n = [...d.items]; n[idx] = { ...p, material: e.target.value }; patch({ items: n }); }} />
              </div>
            </div>
            <div className="wb-field">
              <label className="wb-label">产品参数</label>
              <input className="wb-input" value={p.parameters} onChange={(e) => { const n = [...d.items]; n[idx] = { ...p, parameters: e.target.value }; patch({ items: n }); }} />
            </div>
            <div className="wb-row-2">
              <div className="wb-field">
                <label className="wb-label">参考价格</label>
                <input className="wb-input" value={p.priceText} onChange={(e) => { const n = [...d.items]; n[idx] = { ...p, priceText: e.target.value }; patch({ items: n }); }} />
              </div>
              <div className="wb-field" style={{ display: 'flex', alignItems: 'flex-end' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, paddingBottom: 8 }}>
                  <input type="checkbox" checked={p.showPrice} onChange={(e) => { const n = [...d.items]; n[idx] = { ...p, showPrice: e.target.checked }; patch({ items: n }); }} />
                  在前台显示价格
                </label>
              </div>
            </div>
            <div className="wb-field">
              <label className="wb-label">核心卖点（每行一条）</label>
              <textarea
                className="wb-textarea"
                value={(p.sellingPoints || []).join('\n')}
                onChange={(e) => { const n = [...d.items]; n[idx] = { ...p, sellingPoints: e.target.value.split('\n') }; patch({ items: n }); }}
              />
            </div>
            <div className="wb-field">
              <label className="wb-label">询价按钮文案</label>
              <input className="wb-input" value={p.ctaText} onChange={(e) => { const n = [...d.items]; n[idx] = { ...p, ctaText: e.target.value }; patch({ items: n }); }} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export const GalleryEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'gallery' }>>> = ({
  module,
  onChange,
  assets,
  projectId,
  onAssetAdded,
  compressionMode,
}) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });
  const batchRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleBatchUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setUploading(true);
    try {
      const added = [...d.items];
      for (const file of files) {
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
          order: assets.length + added.length,
        };
        await onAssetAdded(asset);
        added.push({
          id: uid('gal'),
          imageUrl: res.dataUrl,
          title: file.name.replace(/\.[^.]+$/, ''),
          caption: '',
        });
      }
      patch({ items: added });
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <div className="wb-group">
        <div className="wb-field">
          <label className="wb-label">图库展示方式</label>
          <select className="wb-select" value={d.layout} onChange={(e) => patch({ layout: e.target.value as typeof d.layout })}>
            <option value="grid-9">九宫格网格</option>
            <option value="masonry">瀑布流画廊</option>
            <option value="carousel">大图轮播浏览</option>
            <option value="horizontal">横向滑动</option>
          </select>
        </div>
        <input ref={batchRef} type="file" multiple accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={handleBatchUpload} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="wb-btn wb-btn-primary wb-btn-sm" disabled={uploading} onClick={() => batchRef.current?.click()}>
            <Upload size={13} />
            {uploading ? '批量压缩上传中…' : '批量上传多图'}
          </button>
          <button
            type="button"
            className="wb-btn wb-btn-sm"
            onClick={() => patch({ items: [...d.items, { id: uid('gal'), imageUrl: '', title: '新图片', caption: '' }] })}
          >
            <Plus size={12} /> 手动加一项
          </button>
        </div>
      </div>

      <div className="wb-group">
        <div className="wb-group-title">图库图片 ({d.items.length})</div>
        {d.items.map((g, idx) => (
          <div key={g.id} className="wb-item-card">
            <div className="wb-item-head">
              <strong style={{ fontSize: 12 }}>图片 {idx + 1}</strong>
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => patch({ items: swapItems(d.items, idx, -1) })}><ArrowUp size={12} /></button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => patch({ items: swapItems(d.items, idx, 1) })}><ArrowDown size={12} /></button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon" onClick={() => patch({ items: d.items.filter((_, i) => i !== idx) })}><Trash2 size={12} /></button>
              </div>
            </div>
            <ImageField
              label="图片素材"
              value={g.imageUrl}
              onChange={(url) => { const n = [...d.items]; n[idx] = { ...g, imageUrl: url }; patch({ items: n }); }}
              assets={assets}
              projectId={projectId}
              onAssetAdded={onAssetAdded}
              compressionMode={compressionMode}
              compact
            />
            <div className="wb-row-2">
              <input className="wb-input" value={g.title} placeholder="图片标题" onChange={(e) => { const n = [...d.items]; n[idx] = { ...g, title: e.target.value }; patch({ items: n }); }} />
              <input className="wb-input" value={g.caption} placeholder="图片说明" onChange={(e) => { const n = [...d.items]; n[idx] = { ...g, caption: e.target.value }; patch({ items: n }); }} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export const CasesEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'cases' }>>> = ({
  module,
  onChange,
  assets,
  projectId,
  onAssetAdded,
  compressionMode,
}) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  return (
    <div className="wb-group">
      <div className="wb-group-title">
        <span>案例列表 ({d.items.length})</span>
        <button
          type="button"
          className="wb-btn wb-btn-sm wb-btn-soft"
          onClick={() =>
            patch({
              items: [
                ...d.items,
                {
                  id: uid('case'),
                  name: '新交付案例',
                  category: '典型案例',
                  imageUrl: '',
                  background: '客户痛点与项目背景说明',
                  description: '实施策略与交付细节',
                  result: '客户验收成果与反馈',
                  date: '2026-12',
                },
              ],
            })
          }
        >
          <Plus size={12} /> 新增案例
        </button>
      </div>
      {d.items.map((c, idx) => (
        <div key={c.id} className="wb-item-card">
          <div className="wb-item-head">
            <strong style={{ fontSize: 12 }}>{c.name}</strong>
            <button type="button" className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon" onClick={() => patch({ items: d.items.filter((_, i) => i !== idx) })}><Trash2 size={12} /></button>
          </div>
          <div className="wb-field">
            <label className="wb-label">案例名称</label>
            <input className="wb-input" value={c.name} onChange={(e) => { const n = [...d.items]; n[idx] = { ...c, name: e.target.value }; patch({ items: n }); }} />
          </div>
          <div className="wb-row-2">
            <div className="wb-field">
              <label className="wb-label">项目分类</label>
              <input className="wb-input" value={c.category} onChange={(e) => { const n = [...d.items]; n[idx] = { ...c, category: e.target.value }; patch({ items: n }); }} />
            </div>
            <div className="wb-field">
              <label className="wb-label">项目时间</label>
              <input className="wb-input" value={c.date} onChange={(e) => { const n = [...d.items]; n[idx] = { ...c, date: e.target.value }; patch({ items: n }); }} />
            </div>
          </div>
          <ImageField
            label="案例封面图"
            value={c.imageUrl}
            onChange={(url) => { const n = [...d.items]; n[idx] = { ...c, imageUrl: url }; patch({ items: n }); }}
            assets={assets}
            projectId={projectId}
            onAssetAdded={onAssetAdded}
            compressionMode={compressionMode}
            compact
          />
          <div className="wb-field">
            <label className="wb-label">项目背景</label>
            <textarea className="wb-textarea" value={c.background} onChange={(e) => { const n = [...d.items]; n[idx] = { ...c, background: e.target.value }; patch({ items: n }); }} />
          </div>
          <div className="wb-field">
            <label className="wb-label">项目介绍</label>
            <textarea className="wb-textarea" value={c.description} onChange={(e) => { const n = [...d.items]; n[idx] = { ...c, description: e.target.value }; patch({ items: n }); }} />
          </div>
          <div className="wb-field">
            <label className="wb-label">项目成果</label>
            <textarea className="wb-textarea" value={c.result} onChange={(e) => { const n = [...d.items]; n[idx] = { ...c, result: e.target.value }; patch({ items: n }); }} />
          </div>
        </div>
      ))}
    </div>
  );
};
