import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Download, Sliders, Upload, Sparkles } from 'lucide-react';
import type { AssetItem, SiteProject } from '../types/site';
import { INDUSTRY_PRESETS, createProjectFromTemplate } from '../templates/catalog';
import { PRESET_THEMES, getPresetTheme } from '../themes/presets';
import { createModuleByType } from '../modules/registry';
import { renderSiteHtml } from '../renderer/renderSite';
import { buildStandaloneExport } from '../exporter/exportHtml';
import { compressImageFile } from '../utils/imageCompressor';
import { triggerDownload } from '../utils/clipboard';
import { uid } from '../utils/id';

interface QuickDeliveryPageProps {
  onFinishToAdvanced: (project: SiteProject, uploadedAssets: AssetItem[]) => Promise<void>;
  onCancel: () => void;
  onNotify: (msg: string) => void;
}

const STEPS = [
  '1. 选择行业/模板',
  '2. 品牌名称',
  '3. 简介定位',
  '4. 核心业务',
  '5. 上传产品图',
  '6. 联系方式',
  '7. 主题配色',
  '8. 实时预览',
  '9. 导出交付',
];

export const QuickDeliveryPage: React.FC<QuickDeliveryPageProps> = ({
  onFinishToAdvanced,
  onCancel,
  onNotify,
}) => {
  const [step, setStep] = useState(0);
  const [industryId, setIndustryId] = useState(INDUSTRY_PRESETS[1].id);
  const [brandName, setBrandName] = useState(INDUSTRY_PRESETS[1].defaultBrand);
  const [tagline, setTagline] = useState(INDUSTRY_PRESETS[1].defaultTagline);
  const [summary, setSummary] = useState(INDUSTRY_PRESETS[1].defaultSummary);
  const [city, setCity] = useState('广东 · 佛山');
  const [servicesText, setServicesText] = useState(INDUSTRY_PRESETS[1].defaultServices.join('\n'));
  const [productPhotos, setProductPhotos] = useState<Array<{ name: string; dataUrl: string; asset: AssetItem }>>([]);
  const [contactPerson, setContactPerson] = useState('张经理');
  const [wechatId, setWechatId] = useState('BizWeChat_2026');
  const [phone, setPhone] = useState('138-0000-6688');
  const [address, setAddress] = useState('示例产业园 88 号');
  const [themeId, setThemeId] = useState(INDUSTRY_PRESETS[1].themeId);
  const [uploading, setUploading] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const preset = INDUSTRY_PRESETS.find((i) => i.id === industryId) || INDUSTRY_PRESETS[0];

  const selectIndustry = (id: string) => {
    const found = INDUSTRY_PRESETS.find((i) => i.id === id);
    if (!found) return;
    setIndustryId(id);
    setBrandName(found.defaultBrand);
    setTagline(found.defaultTagline);
    setSummary(found.defaultSummary);
    setServicesText(found.defaultServices.join('\n'));
    setThemeId(found.themeId);
  };

  const builtProject: SiteProject = useMemo(() => {
    const proj = createProjectFromTemplate(preset.templateId, brandName || preset.defaultBrand, false);
    proj.industryPreset = preset.id;
    proj.theme = getPresetTheme(themeId);
    proj.exportSettings.siteTitle = brandName || preset.defaultBrand;
    proj.exportSettings.brandName = brandName || preset.defaultBrand;
    proj.exportSettings.shareTitle = brandName || preset.defaultBrand;
    proj.exportSettings.siteDescription = summary;
    proj.exportSettings.shareDescription = tagline;

    const serviceLines = servicesText.split('\n').map((s) => s.trim()).filter(Boolean);

    proj.modules = proj.modules.map((m) => {
      if (m.type === 'navbar') {
        return { ...m, data: { ...m.data, brandName: brandName || m.data.brandName } };
      }
      if (m.type === 'hero') {
        return {
          ...m,
          data: {
            ...m.data,
            headline: tagline || m.data.headline,
            subheadline: summary || m.data.subheadline,
            bgImage: productPhotos[0]?.dataUrl || m.data.bgImage,
          },
        };
      }
      if (m.type === 'about') {
        return {
          ...m,
          data: {
            ...m.data,
            name: brandName || m.data.name,
            roleOrTagline: tagline || m.data.roleOrTagline,
            summary: summary || m.data.summary,
            city: city || m.data.city,
          },
        };
      }
      if (m.type === 'services' && serviceLines.length > 0) {
        return {
          ...m,
          data: {
            ...m.data,
            items: serviceLines.map((line, i) => ({
              id: uid('qsrv'),
              name: line,
              imageUrl: productPhotos[i]?.dataUrl || m.data.items[i % Math.max(1, m.data.items.length)]?.imageUrl || '',
              icon: 'compass',
              description: `${brandName}为您提供专业的${line}服务，透明报价、按期交付。`,
              advantage: '专属顾问一对一跟进',
              scope: city,
              ctaText: '立即咨询',
              ctaTarget: '#contact',
            })),
          },
        };
      }
      if (m.type === 'products' && productPhotos.length > 0) {
        return {
          ...m,
          data: {
            ...m.data,
            items: productPhotos.map((ph, i) => ({
              id: uid('qprod'),
              name: ph.name.replace(/\.[^.]+$/, '') || `主打产品 ${i + 1}`,
              category: preset.name,
              imageUrl: ph.dataUrl,
              summary: `${brandName}热销推荐款式，支持规格与细节定制。`,
              specs: '支持按需定制',
              material: '严选优质主材',
              parameters: '欢迎联系客服获取完整参数表',
              priceText: '咨询获取专属报价',
              showPrice: true,
              sellingPoints: ['源头直供高性价比', '品质稳定售后无忧'],
              ctaText: '询价此产品',
            })),
          },
        };
      }
      if (m.type === 'contact') {
        return {
          ...m,
          data: {
            ...m.data,
            contactPerson,
            wechatId,
            phone,
            address,
          },
        };
      }
      if (m.type === 'footer') {
        return {
          ...m,
          data: {
            ...m.data,
            brandName,
            copyright: `© ${new Date().getFullYear()} ${brandName} 保留所有权利`,
            contactSummary: `电话：${phone} ｜ 微信：${wechatId}`,
          },
        };
      }
      return m;
    });

    if (preset.enableQuoteCalculator && !proj.modules.some((m) => m.type === 'quote')) {
      const quoteMod = createModuleByType('quote');
      proj.modules.splice(Math.max(1, proj.modules.length - 3), 0, quoteMod);
    }

    return proj;
  }, [preset, brandName, tagline, summary, city, servicesText, productPhotos, contactPerson, wechatId, phone, address, themeId]);

  const previewHtml = useMemo(() => renderSiteHtml(builtProject, { mode: 'export' }), [builtProject]);

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setUploading(true);
    try {
      const next = [...productPhotos];
      for (const f of files) {
        const res = await compressImageFile(f, { mode: 'balanced' });
        const asset: AssetItem = {
          id: uid('img'),
          projectId: builtProject.id,
          name: f.name,
          dataUrl: res.dataUrl,
          mimeType: res.mimeType,
          originalSize: res.originalSize,
          compressedSize: res.compressedSize,
          width: res.width,
          height: res.height,
          compressionRatio: res.compressionRatio,
          mode: 'balanced',
          createdAt: Date.now(),
          order: next.length,
        };
        next.push({ name: f.name, dataUrl: res.dataUrl, asset });
      }
      setProductPhotos(next);
      onNotify(`已压缩并添加 ${files.length} 张产品图片`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '图片上传失败');
    } finally {
      setUploading(false);
    }
  };

  const handleExportNow = async () => {
    const pkg = buildStandaloneExport(builtProject);
    triggerDownload(new Blob([pkg.html], { type: 'text/html;charset=utf-8' }), pkg.fileName);
    await onFinishToAdvanced(
      builtProject,
      productPhotos.map((p) => ({ ...p.asset, projectId: builtProject.id }))
    );
    onNotify(`已导出 ${pkg.fileName}，同时已保存项目到本地供随时二次修改`);
  };

  return (
    <div className="wb-full-pane">
      <div style={{ maxWidth: 980, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
          <div>
            <div className="wb-badge" style={{ marginBottom: 6 }}><Sparkles size={12} /> 10 分钟接单快速交付模式</div>
            <h1 style={{ fontSize: 21, margin: 0 }}>按步骤填写 9 步，极速产出可交付独立 HTML 网站</h1>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="wb-btn wb-btn-soft wb-btn-sm"
              onClick={() =>
                onFinishToAdvanced(
                  builtProject,
                  productPhotos.map((p) => ({ ...p.asset, projectId: builtProject.id }))
                )
              }
            >
              <Sliders size={13} /> 立即切入高级编辑模式
            </button>
            <button type="button" className="wb-btn wb-btn-sm" onClick={onCancel}>返回工作台</button>
          </div>
        </div>

        {/* Stepper */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 10, marginBottom: 16 }}>
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`wb-btn wb-btn-sm${step === idx ? ' wb-btn-primary' : idx < step ? ' wb-btn-soft' : ''}`}
            >
              {idx < step && <Check size={12} />}
              {label}
            </button>
          ))}
        </div>

        <div className="wb-group" style={{ padding: 22 }}>
          {step === 0 && (
            <div>
              <h3 style={{ marginTop: 0 }}>第一步：选择行业预设（共 12 个接单高频行业）</h3>
              <p style={{ fontSize: 13, color: 'var(--wb-muted)' }}>系统将自动匹配最适合的模板版式、字段与报价器配置。</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
                {INDUSTRY_PRESETS.map((ind) => (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => selectIndustry(ind.id)}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      border: industryId === ind.id ? '2px solid var(--wb-primary)' : '1px solid var(--wb-border)',
                      background: industryId === ind.id ? 'var(--wb-primary-soft)' : '#FFFFFF',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{ind.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--wb-muted)' }}>{ind.category} {ind.enableQuoteCalculator ? '· 含报价测算' : ''}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h3 style={{ marginTop: 0 }}>第二步：填写品牌或个人名称</h3>
              <div className="wb-field">
                <label className="wb-label">品牌名称 / 个人姓名</label>
                <input className="wb-input" value={brandName} onChange={(e) => setBrandName(e.target.value)} />
              </div>
              <div className="wb-field">
                <label className="wb-label">一句话核心标语（首屏大标题）</label>
                <input className="wb-input" value={tagline} onChange={(e) => setTagline(e.target.value)} />
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 style={{ marginTop: 0 }}>第三步：填写企业或个人简介</h3>
              <div className="wb-field">
                <label className="wb-label">所在城市 / 服务区域</label>
                <input className="wb-input" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="wb-field">
                <label className="wb-label">核心简介（2–3 句话说明您的实力与优势）</label>
                <textarea className="wb-textarea" style={{ minHeight: 110 }} value={summary} onChange={(e) => setSummary(e.target.value)} />
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h3 style={{ marginTop: 0 }}>第四步：填写核心业务（每行一项）</h3>
              <textarea
                className="wb-textarea"
                style={{ minHeight: 130 }}
                value={servicesText}
                onChange={(e) => setServicesText(e.target.value)}
                placeholder="系统断桥平开窗&#10;极窄全景推拉门&#10;别墅阳光房定制"
              />
            </div>
          )}

          {step === 4 && (
            <div>
              <h3 style={{ marginTop: 0 }}>第五步：上传产品或案例图片（选填，不上传将使用内置行业图）</h3>
              <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={handleUploadPhotos} />
              <button type="button" className="wb-btn wb-btn-primary" disabled={uploading} onClick={() => fileRef.current?.click()}>
                <Upload size={14} /> {uploading ? '正在压缩…' : '批量选择产品图片'}
              </button>
              {productPhotos.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10, marginTop: 14 }}>
                  {productPhotos.map((p, idx) => (
                    <div key={idx} style={{ border: '1px solid var(--wb-border)', borderRadius: 8, padding: 6 }}>
                      <img src={p.dataUrl} alt={p.name} style={{ width: '100%', height: 84, objectFit: 'cover', borderRadius: 5 }} />
                      <div style={{ fontSize: 11, marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div>
              <h3 style={{ marginTop: 0 }}>第六步：填写微信号与联系方式</h3>
              <div className="wb-row-2">
                <div className="wb-field">
                  <label className="wb-label">联系人</label>
                  <input className="wb-input" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
                </div>
                <div className="wb-field">
                  <label className="wb-label">微信号（支持前台一键复制）</label>
                  <input className="wb-input" value={wechatId} onChange={(e) => setWechatId(e.target.value)} />
                </div>
                <div className="wb-field">
                  <label className="wb-label">联系电话</label>
                  <input className="wb-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div className="wb-field">
                  <label className="wb-label">公司/门店地址</label>
                  <input className="wb-input" value={address} onChange={(e) => setAddress(e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {step === 6 && (
            <div>
              <h3 style={{ marginTop: 0 }}>第七步：选择网站主题配色</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 10 }}>
                {PRESET_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      border: themeId === t.id ? '2px solid var(--wb-primary)' : '1px solid var(--wb-border)',
                      background: themeId === t.id ? 'var(--wb-primary-soft)' : '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ width: 24, height: 24, borderRadius: 6, background: t.primaryColor, flexShrink: 0 }} />
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 7 && (
            <div>
              <h3 style={{ marginTop: 0 }}>第八步：实时预览成片效果</h3>
              <div style={{ height: 520, border: '1px solid var(--wb-border)', borderRadius: 12, overflow: 'hidden' }}>
                <iframe title="快速建站预览" srcDoc={previewHtml} sandbox="allow-scripts allow-forms" style={{ width: '100%', height: '100%', border: 'none' }} />
              </div>
            </div>
          )}

          {step === 8 && (
            <div style={{ textAlign: 'center', padding: '18px 0' }}>
              <h3 style={{ marginTop: 0, fontSize: 20 }}>第九步：您的商业网站已准备就绪！</h3>
              <p style={{ fontSize: 13, color: 'var(--wb-muted)', maxWidth: 540, margin: '0 auto 20px' }}>
                您可以直接一键导出纯离线独立 HTML 交付客户，或者保存后进入高级编辑器继续精调每个模块、案例、报价器与表单。
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                <button type="button" className="wb-btn wb-btn-primary" onClick={handleExportNow}>
                  <Download size={15} /> 一键导出独立 HTML 网站
                </button>
                <button
                  type="button"
                  className="wb-btn wb-btn-soft"
                  onClick={() =>
                    onFinishToAdvanced(
                      builtProject,
                      productPhotos.map((p) => ({ ...p.asset, projectId: builtProject.id }))
                    )
                  }
                >
                  <Sliders size={15} /> 保存并进入高级编辑器精修
                </button>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22, paddingTop: 14, borderTop: '1px solid var(--wb-border)' }}>
            <button type="button" className="wb-btn" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
              <ArrowLeft size={14} /> 上一步
            </button>
            {step < STEPS.length - 1 ? (
              <button type="button" className="wb-btn wb-btn-primary" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
                下一步 <ArrowRight size={14} />
              </button>
            ) : (
              <button type="button" className="wb-btn wb-btn-primary" onClick={handleExportNow}>
                <Download size={14} /> 完成并导出
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
