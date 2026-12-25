import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Bold, Italic } from 'lucide-react';
import type { InquiryFieldType, LengthUnit, SiteModule } from '../types/site';
import { ImageField } from '../components/ImageField';
import type { SubEditorProps } from './editorsBasic';
import { uid } from '../utils/id';

function swap<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const copy = [...arr];
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy;
}

export const ProcessEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'process' }>>> = ({ module, onChange }) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  return (
    <div className="wb-group">
      <div className="wb-field">
        <label className="wb-label">流程展示样式</label>
        <select className="wb-select" value={d.layout} onChange={(e) => patch({ layout: e.target.value as typeof d.layout })}>
          <option value="horizontal">横向步骤卡片</option>
          <option value="timeline">时间线布局</option>
          <option value="vertical">纵向步骤</option>
          <option value="icon-steps">图标步骤</option>
        </select>
      </div>
      <div className="wb-group-title" style={{ marginTop: 12 }}>
        <span>流程步骤 ({d.steps.length})</span>
        <button
          type="button"
          className="wb-btn wb-btn-sm wb-btn-soft"
          onClick={() =>
            patch({
              steps: [...d.steps, { id: uid('st'), stepNumber: String(d.steps.length + 1).padStart(2, '0'), title: '新步骤', description: '步骤说明', icon: 'spark' }],
            })
          }
        >
          <Plus size={12} /> 添加步骤
        </button>
      </div>
      {d.steps.map((s, idx) => (
        <div key={s.id} className="wb-item-card">
          <div className="wb-item-head">
            <strong style={{ fontSize: 12 }}>步骤 {s.stepNumber}</strong>
            <div style={{ display: 'flex', gap: 4 }}>
              <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => patch({ steps: swap(d.steps, idx, -1) })}><ArrowUp size={12} /></button>
              <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => patch({ steps: swap(d.steps, idx, 1) })}><ArrowDown size={12} /></button>
              <button type="button" className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon" onClick={() => patch({ steps: d.steps.filter((_, i) => i !== idx) })}><Trash2 size={12} /></button>
            </div>
          </div>
          <div className="wb-row-2">
            <input className="wb-input" value={s.stepNumber} placeholder="序号 01" onChange={(e) => { const n = [...d.steps]; n[idx] = { ...s, stepNumber: e.target.value }; patch({ steps: n }); }} />
            <input className="wb-input" value={s.title} placeholder="步骤标题" onChange={(e) => { const n = [...d.steps]; n[idx] = { ...s, title: e.target.value }; patch({ steps: n }); }} />
          </div>
          <textarea className="wb-textarea" style={{ marginTop: 6 }} value={s.description} onChange={(e) => { const n = [...d.steps]; n[idx] = { ...s, description: e.target.value }; patch({ steps: n }); }} />
        </div>
      ))}
    </div>
  );
};

export const TestimonialsEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'testimonials' }>>> = ({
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
        <label className="wb-label">演示数据提醒（替换为真实评价后可清空）</label>
        <input className="wb-input" value={d.demoNotice} onChange={(e) => patch({ demoNotice: e.target.value })} />
      </div>
      <div className="wb-group-title" style={{ marginTop: 10 }}>
        <span>客户评价列表 ({d.items.length})</span>
        <button
          type="button"
          className="wb-btn wb-btn-sm wb-btn-soft"
          onClick={() =>
            patch({
              items: [...d.items, { id: uid('tst'), clientName: '王先生（示例）', clientRole: '合作客户', avatarUrl: '', content: '请填写客户真实评价内容', date: '2026-12', rating: 5, photoUrl: '', isDemoData: true }],
            })
          }
        >
          <Plus size={12} /> 添加评价
        </button>
      </div>
      {d.items.map((t, idx) => (
        <div key={t.id} className="wb-item-card">
          <div className="wb-item-head">
            <strong style={{ fontSize: 12 }}>{t.clientName}</strong>
            <button type="button" className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon" onClick={() => patch({ items: d.items.filter((_, i) => i !== idx) })}><Trash2 size={12} /></button>
          </div>
          <div className="wb-row-2">
            <input className="wb-input" value={t.clientName} placeholder="客户称呼" onChange={(e) => { const n = [...d.items]; n[idx] = { ...t, clientName: e.target.value }; patch({ items: n }); }} />
            <input className="wb-input" value={t.clientRole} placeholder="身份/项目" onChange={(e) => { const n = [...d.items]; n[idx] = { ...t, clientRole: e.target.value }; patch({ items: n }); }} />
          </div>
          <div className="wb-row-2" style={{ marginTop: 6 }}>
            <input className="wb-input" value={t.date} placeholder="评价时间" onChange={(e) => { const n = [...d.items]; n[idx] = { ...t, date: e.target.value }; patch({ items: n }); }} />
            <select className="wb-select" value={t.rating} onChange={(e) => { const n = [...d.items]; n[idx] = { ...t, rating: Number(e.target.value) }; patch({ items: n }); }}>
              {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} 星</option>)}
            </select>
          </div>
          <textarea className="wb-textarea" style={{ marginTop: 6 }} value={t.content} onChange={(e) => { const n = [...d.items]; n[idx] = { ...t, content: e.target.value }; patch({ items: n }); }} />
          <ImageField label="客户头像" value={t.avatarUrl} onChange={(url) => { const n = [...d.items]; n[idx] = { ...t, avatarUrl: url }; patch({ items: n }); }} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} compact />
        </div>
      ))}
    </div>
  );
};

export const FaqEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'faq' }>>> = ({ module, onChange }) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  return (
    <div className="wb-group">
      <div className="wb-group-title">
        <span>常见问题 ({d.items.length})</span>
        <button
          type="button"
          className="wb-btn wb-btn-sm wb-btn-soft"
          onClick={() => patch({ items: [...d.items, { id: uid('faq'), question: '新问题标题？', answer: '请输入详细解答内容。' }] })}
        >
          <Plus size={12} /> 新增问答
        </button>
      </div>
      {d.items.map((f, idx) => (
        <div key={f.id} className="wb-item-card">
          <div className="wb-item-head">
            <strong style={{ fontSize: 12 }}>问答 {idx + 1}</strong>
            <div style={{ display: 'flex', gap: 4 }}>
              <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => patch({ items: swap(d.items, idx, -1) })}><ArrowUp size={12} /></button>
              <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => patch({ items: swap(d.items, idx, 1) })}><ArrowDown size={12} /></button>
              <button type="button" className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon" onClick={() => patch({ items: d.items.filter((_, i) => i !== idx) })}><Trash2 size={12} /></button>
            </div>
          </div>
          <div className="wb-field">
            <input className="wb-input" value={f.question} placeholder="问题" onChange={(e) => { const n = [...d.items]; n[idx] = { ...f, question: e.target.value }; patch({ items: n }); }} />
          </div>
          <textarea className="wb-textarea" value={f.answer} placeholder="答案" onChange={(e) => { const n = [...d.items]; n[idx] = { ...f, answer: e.target.value }; patch({ items: n }); }} />
        </div>
      ))}
    </div>
  );
};

export const QuoteEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'quote' }>>> = ({ module, onChange }) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  return (
    <>
      <div className="wb-group">
        <div className="wb-group-title">报价测算器全局规则</div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 12, cursor: 'pointer' }}>
          <input type="checkbox" checked={d.showPrice} onChange={(e) => patch({ showPrice: e.target.checked })} />
          显示参考单价与总价（关闭后仅保留面积与尺寸需求填写）
        </label>
        <div className="wb-row-2">
          <div className="wb-field">
            <label className="wb-label">默认尺寸单位</label>
            <select className="wb-select" value={d.defaultUnit} onChange={(e) => patch({ defaultUnit: e.target.value as LengthUnit })}>
              <option value="mm">毫米 (mm)</option>
              <option value="cm">厘米 (cm)</option>
              <option value="m">米 (m)</option>
            </select>
          </div>
          <div className="wb-field">
            <label className="wb-label">货币符号</label>
            <input className="wb-input" value={d.currencySymbol} onChange={(e) => patch({ currencySymbol: e.target.value })} />
          </div>
        </div>
        <div className="wb-row-3">
          <div className="wb-field">
            <label className="wb-label">默认长度</label>
            <input type="number" className="wb-input" value={d.defaultLength} onChange={(e) => patch({ defaultLength: Number(e.target.value) })} />
          </div>
          <div className="wb-field">
            <label className="wb-label">默认宽度</label>
            <input type="number" className="wb-input" value={d.defaultWidth} onChange={(e) => patch({ defaultWidth: Number(e.target.value) })} />
          </div>
          <div className="wb-field">
            <label className="wb-label">默认数量</label>
            <input type="number" min={1} className="wb-input" value={d.defaultQuantity} onChange={(e) => patch({ defaultQuantity: Math.max(1, Number(e.target.value)) })} />
          </div>
        </div>
        <div className="wb-field">
          <label className="wb-label">免责提示语（必填展示）</label>
          <input className="wb-input" value={d.disclaimer} onChange={(e) => patch({ disclaimer: e.target.value })} />
        </div>
      </div>

      <div className="wb-group">
        <div className="wb-group-title">
          <span>可测算产品单价配置 ({d.presets.length})</span>
          <button
            type="button"
            className="wb-btn wb-btn-sm wb-btn-soft"
            onClick={() =>
              patch({
                presets: [
                  ...d.presets,
                  { id: uid('qp'), name: '新定制品类', unitPrice: 800, accessoryPrice: 150, processingFee: 100, installFee: 200, wasteRate: 5, shippingFee: 150, minCharge: 1200 },
                ],
              })
            }
          >
            <Plus size={12} /> 添加品类
          </button>
        </div>
        {d.presets.map((pr, idx) => (
          <div key={pr.id} className="wb-item-card">
            <div className="wb-item-head">
              <strong style={{ fontSize: 12 }}>{pr.name}</strong>
              <button type="button" className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon" onClick={() => patch({ presets: d.presets.filter((_, i) => i !== idx) })}><Trash2 size={12} /></button>
            </div>
            <div className="wb-field">
              <label className="wb-label">产品名称</label>
              <input className="wb-input" value={pr.name} onChange={(e) => { const n = [...d.presets]; n[idx] = { ...pr, name: e.target.value }; patch({ presets: n }); }} />
            </div>
            <div className="wb-row-2">
              <div className="wb-field">
                <label className="wb-label">面积单价 (元/㎡)</label>
                <input type="number" className="wb-input" value={pr.unitPrice} onChange={(e) => { const n = [...d.presets]; n[idx] = { ...pr, unitPrice: Number(e.target.value) }; patch({ presets: n }); }} />
              </div>
              <div className="wb-field">
                <label className="wb-label">损耗比例 (%)</label>
                <input type="number" className="wb-input" value={pr.wasteRate} onChange={(e) => { const n = [...d.presets]; n[idx] = { ...pr, wasteRate: Number(e.target.value) }; patch({ presets: n }); }} />
              </div>
              <div className="wb-field">
                <label className="wb-label">单件配件费 (元)</label>
                <input type="number" className="wb-input" value={pr.accessoryPrice} onChange={(e) => { const n = [...d.presets]; n[idx] = { ...pr, accessoryPrice: Number(e.target.value) }; patch({ presets: n }); }} />
              </div>
              <div className="wb-field">
                <label className="wb-label">加工费 (元)</label>
                <input type="number" className="wb-input" value={pr.processingFee} onChange={(e) => { const n = [...d.presets]; n[idx] = { ...pr, processingFee: Number(e.target.value) }; patch({ presets: n }); }} />
              </div>
              <div className="wb-field">
                <label className="wb-label">安装费 (元)</label>
                <input type="number" className="wb-input" value={pr.installFee} onChange={(e) => { const n = [...d.presets]; n[idx] = { ...pr, installFee: Number(e.target.value) }; patch({ presets: n }); }} />
              </div>
              <div className="wb-field">
                <label className="wb-label">运费 (元)</label>
                <input type="number" className="wb-input" value={pr.shippingFee} onChange={(e) => { const n = [...d.presets]; n[idx] = { ...pr, shippingFee: Number(e.target.value) }; patch({ presets: n }); }} />
              </div>
            </div>
            <div className="wb-field">
              <label className="wb-label">最低收费门槛 (元)</label>
              <input type="number" className="wb-input" value={pr.minCharge} onChange={(e) => { const n = [...d.presets]; n[idx] = { ...pr, minCharge: Number(e.target.value) }; patch({ presets: n }); }} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export const ContactEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'contact' }>>> = ({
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
      <div className="wb-group-title">联系方式与微信二维码</div>
      <div className="wb-row-2">
        <div className="wb-field">
          <label className="wb-label">联系人</label>
          <input className="wb-input" value={d.contactPerson} onChange={(e) => patch({ contactPerson: e.target.value })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">联系时间</label>
          <input className="wb-input" value={d.businessHours} onChange={(e) => patch({ businessHours: e.target.value })} />
        </div>
      </div>
      <div className="wb-row-2">
        <div className="wb-field">
          <label className="wb-label">微信号</label>
          <input className="wb-input" value={d.wechatId} onChange={(e) => patch({ wechatId: e.target.value })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">手机号码</label>
          <input className="wb-input" value={d.phone} onChange={(e) => patch({ phone: e.target.value })} />
        </div>
      </div>
      <div className="wb-row-2">
        <div className="wb-field">
          <label className="wb-label">电子邮箱</label>
          <input className="wb-input" value={d.email} onChange={(e) => patch({ email: e.target.value })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">网站地址</label>
          <input className="wb-input" value={d.website} onChange={(e) => patch({ website: e.target.value })} placeholder="https://..." />
        </div>
      </div>
      <div className="wb-field">
        <label className="wb-label">公司/展厅地址</label>
        <input className="wb-input" value={d.address} onChange={(e) => patch({ address: e.target.value })} />
      </div>
      <div className="wb-field">
        <label className="wb-label">地图导航链接（高德/百度/腾讯地图 https:// 链接）</label>
        <input className="wb-input" value={d.mapUrl} onChange={(e) => patch({ mapUrl: e.target.value })} />
      </div>
      <ImageField
        label="微信二维码图片"
        value={d.wechatQrUrl}
        onChange={(url) => patch({ wechatQrUrl: url })}
        assets={assets}
        projectId={projectId}
        onAssetAdded={onAssetAdded}
        compressionMode={compressionMode}
      />
      <div className="wb-field">
        <label className="wb-label">底部温馨提示</label>
        <input className="wb-input" value={d.note} onChange={(e) => patch({ note: e.target.value })} />
      </div>
    </div>
  );
};

export const InquiryEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'inquiry' }>>> = ({ module, onChange }) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  const quickPresets: Array<{ key: string; label: string; type: InquiryFieldType }> = [
    { key: 'company', label: '公司名称', type: 'text' },
    { key: 'quantity', label: '采购数量', type: 'number' },
    { key: 'length', label: '长度(mm)', type: 'number' },
    { key: 'width', label: '宽度(mm)', type: 'number' },
    { key: 'deliveryDate', label: '期望日期', type: 'date' },
  ];

  return (
    <>
      <div className="wb-group">
        <div className="wb-group-title">提交模式设置</div>
        <div className="wb-field">
          <label className="wb-label">表单提交模式</label>
          <select className="wb-select" value={d.submitMode} onChange={(e) => patch({ submitMode: e.target.value as typeof d.submitMode })}>
            <option value="summary">模式 A：生成需求摘要并一键复制（纯本地离线可用）</option>
            <option value="mailto">模式 B：调用邮件客户端发送（需联网与本机邮箱）</option>
            <option value="webhook">模式 C：外部第三方表单接口（需联网，受跨域/服务商费用影响）</option>
          </select>
        </div>
        <div className="wb-field">
          <label className="wb-label">提交按钮文字</label>
          <input className="wb-input" value={d.submitBtnText} onChange={(e) => patch({ submitBtnText: e.target.value })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">需求摘要开头引导语</label>
          <input className="wb-input" value={d.summaryIntro} onChange={(e) => patch({ summaryIntro: e.target.value })} />
        </div>

        {d.submitMode === 'mailto' && (
          <div className="wb-row-2">
            <div className="wb-field">
              <label className="wb-label">接收咨询的邮箱</label>
              <input className="wb-input" value={d.recipientEmail} onChange={(e) => patch({ recipientEmail: e.target.value })} />
            </div>
            <div className="wb-field">
              <label className="wb-label">预填邮件主题</label>
              <input className="wb-input" value={d.emailSubject} onChange={(e) => patch({ emailSubject: e.target.value })} />
            </div>
          </div>
        )}

        {d.submitMode === 'webhook' && (
          <div style={{ background: '#F8FAFC', padding: 10, borderRadius: 8, border: '1px solid var(--wb-border)' }}>
            <div style={{ fontSize: 12, color: '#B45309', marginBottom: 8 }}>
              注意：第三方表单接口（如 Formspree / 自建表单接口）需要访客联网，可能涉及第三方服务费用和浏览器 CORS 跨域限制。如未填写地址，前台会如实提示未配置，绝不假装提交成功。
            </div>
            <div className="wb-field">
              <label className="wb-label">第三方请求地址 (https://...)</label>
              <input className="wb-input" value={d.webhookUrl} placeholder="https://formspree.io/f/your-id" onChange={(e) => patch({ webhookUrl: e.target.value })} />
            </div>
            <div className="wb-field">
              <label className="wb-label">字段映射（选填，每行 原key=目标key 或 JSON）</label>
              <textarea className="wb-textarea" value={d.webhookFieldMapping} placeholder="name=customer_name&#10;phone=mobile" onChange={(e) => patch({ webhookFieldMapping: e.target.value })} />
            </div>
            <div className="wb-field">
              <label className="wb-label">提交成功提示</label>
              <input className="wb-input" value={d.webhookSuccessMessage} onChange={(e) => patch({ webhookSuccessMessage: e.target.value })} />
            </div>
          </div>
        )}
      </div>

      <div className="wb-group">
        <div className="wb-group-title">
          <span>自定义表单字段 ({d.fields.length})</span>
          <button
            type="button"
            className="wb-btn wb-btn-sm wb-btn-soft"
            onClick={() =>
              patch({
                fields: [...d.fields, { id: uid('fld'), key: `field_${d.fields.length + 1}`, label: '自定义字段', type: 'text', placeholder: '请输入', required: false, options: [] }],
              })
            }
          >
            <Plus size={12} /> 添加字段
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
          {quickPresets.map((qp) => (
            <button
              key={qp.key}
              type="button"
              className="wb-btn wb-btn-sm"
              onClick={() =>
                patch({
                  fields: [...d.fields, { id: uid('fld'), key: qp.key, label: qp.label, type: qp.type, placeholder: `请输入${qp.label}`, required: false, options: [] }],
                })
              }
            >
              + {qp.label}
            </button>
          ))}
        </div>

        {d.fields.map((f, idx) => (
          <div key={f.id} className="wb-item-card">
            <div className="wb-item-head">
              <strong style={{ fontSize: 12 }}>{f.label} ({f.type})</strong>
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => patch({ fields: swap(d.fields, idx, -1) })}><ArrowUp size={12} /></button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => patch({ fields: swap(d.fields, idx, 1) })}><ArrowDown size={12} /></button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon" onClick={() => patch({ fields: d.fields.filter((_, i) => i !== idx) })}><Trash2 size={12} /></button>
              </div>
            </div>
            <div className="wb-row-2">
              <input className="wb-input" value={f.label} placeholder="字段名称" onChange={(e) => { const n = [...d.fields]; n[idx] = { ...f, label: e.target.value }; patch({ fields: n }); }} />
              <select className="wb-select" value={f.type} onChange={(e) => { const n = [...d.fields]; n[idx] = { ...f, type: e.target.value as InquiryFieldType }; patch({ fields: n }); }}>
                <option value="text">单行文本</option>
                <option value="textarea">多行文本</option>
                <option value="number">数字</option>
                <option value="radio">单选</option>
                <option value="checkbox">多选</option>
                <option value="select">下拉选择</option>
                <option value="date">日期</option>
              </select>
            </div>
            <div className="wb-row-2" style={{ marginTop: 6 }}>
              <input className="wb-input" value={f.placeholder} placeholder="提示占位文案" onChange={(e) => { const n = [...d.fields]; n[idx] = { ...f, placeholder: e.target.value }; patch({ fields: n }); }} />
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                <input type="checkbox" checked={f.required} onChange={(e) => { const n = [...d.fields]; n[idx] = { ...f, required: e.target.checked }; patch({ fields: n }); }} />
                设为必填项
              </label>
            </div>
            {(f.type === 'radio' || f.type === 'checkbox' || f.type === 'select') && (
              <div className="wb-field" style={{ marginTop: 6 }}>
                <label className="wb-label">选项列表（用英文逗号或换行分隔）</label>
                <input
                  className="wb-input"
                  value={(f.options || []).join(', ')}
                  onChange={(e) => {
                    const opts = e.target.value.split(/[,\n，]/).map((s) => s.trim()).filter(Boolean);
                    const n = [...d.fields];
                    n[idx] = { ...f, options: opts };
                    patch({ fields: n });
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
};

export const CustomTextEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'customText' }>>> = ({
  module,
  onChange,
  assets,
  projectId,
  onAssetAdded,
  compressionMode,
}) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  const insertTag = (tag: 'strong' | 'em') => {
    patch({ bodyHtml: `${d.bodyHtml}<${tag}>重点文字</${tag}>` });
  };

  return (
    <div className="wb-group">
      <div className="wb-group-title">自定义图文内容（安全过滤脚本）</div>
      <div className="wb-field">
        <label className="wb-label">内容主标题</label>
        <input className="wb-input" value={d.heading} onChange={(e) => patch({ heading: e.target.value })} />
      </div>
      <div className="wb-row-3">
        <div className="wb-field">
          <label className="wb-label">对齐方式</label>
          <select className="wb-select" value={d.align} onChange={(e) => patch({ align: e.target.value as typeof d.align })}>
            <option value="left">左对齐</option>
            <option value="center">居中</option>
            <option value="right">右对齐</option>
          </select>
        </div>
        <div className="wb-field">
          <label className="wb-label">字号 (px)</label>
          <input type="number" min={12} max={28} className="wb-input" value={d.fontSize} onChange={(e) => patch({ fontSize: Number(e.target.value) })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">文字颜色</label>
          <input className="wb-input" value={d.textColor} placeholder="默认跟随主题" onChange={(e) => patch({ textColor: e.target.value })} />
        </div>
      </div>
      <div className="wb-field">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <label className="wb-label" style={{ marginBottom: 0 }}>正文内容（允许加粗/斜体/安全链接）</label>
          <div style={{ display: 'flex', gap: 4 }}>
            <button type="button" className="wb-btn wb-btn-sm" onClick={() => insertTag('strong')}><Bold size={12} /> 加粗</button>
            <button type="button" className="wb-btn wb-btn-sm" onClick={() => insertTag('em')}><Italic size={12} /> 斜体</button>
          </div>
        </div>
        <textarea className="wb-textarea" style={{ minHeight: 100 }} value={d.bodyHtml} onChange={(e) => patch({ bodyHtml: e.target.value })} />
      </div>
      <div className="wb-field">
        <label className="wb-label">要点列表（每行一条）</label>
        <textarea className="wb-textarea" value={(d.bulletItems || []).join('\n')} onChange={(e) => patch({ bulletItems: e.target.value.split('\n') })} />
      </div>
      <ImageField label="插图（选填）" value={d.imageUrl} onChange={(url) => patch({ imageUrl: url })} assets={assets} projectId={projectId} onAssetAdded={onAssetAdded} compressionMode={compressionMode} compact />
      <div className="wb-row-2">
        <div className="wb-field">
          <label className="wb-label">按钮/超链接文字</label>
          <input className="wb-input" value={d.linkText} onChange={(e) => patch({ linkText: e.target.value })} />
        </div>
        <div className="wb-field">
          <label className="wb-label">链接地址（仅允许 # / https / mailto / tel）</label>
          <input className="wb-input" value={d.linkUrl} onChange={(e) => patch({ linkUrl: e.target.value })} />
        </div>
      </div>
    </div>
  );
};

export const FooterEditor: React.FC<SubEditorProps<Extract<SiteModule, { type: 'footer' }>>> = ({ module, onChange }) => {
  const d = module.data;
  const patch = (p: Partial<typeof d>) => onChange({ ...module, data: { ...d, ...p } });

  return (
    <div className="wb-group">
      <div className="wb-group-title">底部页脚配置</div>
      <div className="wb-field">
        <label className="wb-label">品牌名称</label>
        <input className="wb-input" value={d.brandName} onChange={(e) => patch({ brandName: e.target.value })} />
      </div>
      <div className="wb-field">
        <label className="wb-label">版权信息</label>
        <input className="wb-input" value={d.copyright} onChange={(e) => patch({ copyright: e.target.value })} />
      </div>
      <div className="wb-field">
        <label className="wb-label">联系方式摘要</label>
        <input className="wb-input" value={d.contactSummary} onChange={(e) => patch({ contactSummary: e.target.value })} />
      </div>
      <div className="wb-field">
        <label className="wb-label">自定义说明</label>
        <input className="wb-input" value={d.customNote} onChange={(e) => patch({ customNote: e.target.value })} />
      </div>
      <div className="wb-field">
        <label className="wb-label">备案信息（选填，留空不显示）</label>
        <input className="wb-input" value={d.icpNumber} onChange={(e) => patch({ icpNumber: e.target.value })} />
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
        <input type="checkbox" checked={d.showBackToTop} onChange={(e) => patch({ showBackToTop: e.target.checked })} />
        显示「返回顶部」按钮
      </label>
    </div>
  );
};
