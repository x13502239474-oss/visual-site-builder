/**
 * High-craft procedural SVG visual assets encoded as offline Data URLs.
 * Zero external requests, crisp at retina scale, lightweight inside standalone exported HTML.
 */

function toSvgDataUrl(svg: string): string {
  const compact = svg.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(compact)}`;
}

export function createSceneSvg(opts: {
  palette: [string, string, string];
  motif:
    | 'windows'
    | 'cabinet'
    | 'factory'
    | 'corporate'
    | 'vcard'
    | 'product'
    | 'interior'
    | 'photo'
    | 'luxury'
    | 'tech'
    | 'event'
    | 'franchise';
  label?: string;
  sublabel?: string;
  width?: number;
  height?: number;
}): string {
  const [c1, c2, accent] = opts.palette;
  const w = opts.width || 1200;
  const h = opts.height || 720;
  const title = opts.label || '';
  const sub = opts.sublabel || '';

  let shapes = '';
  switch (opts.motif) {
    case 'windows':
      shapes = `
        <rect x="110" y="90" width="440" height="540" rx="10" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="8"/>
        <line x1="330" y1="90" x2="330" y2="630" stroke="rgba(255,255,255,0.42)" stroke-width="6"/>
        <line x1="110" y1="320" x2="550" y2="320" stroke="rgba(255,255,255,0.32)" stroke-width="5"/>
        <rect x="130" y="110" width="180" height="190" fill="rgba(255,255,255,0.12)"/>
        <rect x="350" y="110" width="180" height="190" fill="rgba(255,255,255,0.08)"/>
        <rect x="130" y="340" width="180" height="270" fill="rgba(255,255,255,0.09)"/>
        <rect x="350" y="340" width="180" height="270" fill="rgba(255,255,255,0.15)"/>
        <polygon points="620,630 820,210 1090,630" fill="${accent}" opacity="0.22"/>
        <rect x="650" y="150" width="410" height="440" rx="14" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
        <path d="M690 520 L790 360 L870 430 L960 270 L1030 520 Z" fill="rgba(255,255,255,0.18)"/>
      `;
      break;
    case 'cabinet':
      shapes = `
        <rect x="90" y="110" width="1020" height="480" rx="16" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.24)" stroke-width="2"/>
        <rect x="130" y="150" width="210" height="400" rx="8" fill="rgba(255,255,255,0.16)"/>
        <rect x="360" y="150" width="210" height="400" rx="8" fill="rgba(255,255,255,0.11)"/>
        <rect x="590" y="150" width="260" height="185" rx="8" fill="${accent}" opacity="0.32"/>
        <rect x="590" y="355" width="260" height="195" rx="8" fill="rgba(255,255,255,0.14)"/>
        <rect x="870" y="150" width="200" height="400" rx="8" fill="rgba(255,255,255,0.18)"/>
        <line x1="315" y1="310" x2="315" y2="390" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
        <line x1="385" y1="310" x2="385" y2="390" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      `;
      break;
    case 'factory':
      shapes = `
        <path d="M80 560 L80 280 L280 200 L280 280 L480 200 L480 280 L680 200 L680 560 Z" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.34)" stroke-width="3"/>
        <circle cx="910" cy="330" r="145" fill="none" stroke="${accent}" stroke-width="18" stroke-dasharray="28 16" opacity="0.6"/>
        <circle cx="910" cy="330" r="78" fill="rgba(255,255,255,0.14)" stroke="#fff" stroke-width="4"/>
        <rect x="140" y="340" width="110" height="150" rx="6" fill="rgba(255,255,255,0.18)"/>
        <rect x="300" y="340" width="110" height="150" rx="6" fill="rgba(255,255,255,0.18)"/>
        <rect x="460" y="340" width="110" height="150" rx="6" fill="rgba(255,255,255,0.18)"/>
      `;
      break;
    case 'vcard':
      shapes = `
        <circle cx="920" cy="240" r="220" fill="${accent}" opacity="0.22"/>
        <circle cx="240" cy="540" r="180" fill="rgba(255,255,255,0.08)"/>
        <rect x="130" y="140" width="460" height="290" rx="22" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
        <circle cx="235" cy="245" r="52" fill="rgba(255,255,255,0.32)"/>
        <rect x="315" y="210" width="210" height="20" rx="10" fill="rgba(255,255,255,0.55)"/>
        <rect x="315" y="248" width="145" height="14" rx="7" fill="rgba(255,255,255,0.35)"/>
        <rect x="180" y="335" width="350" height="14" rx="7" fill="rgba(255,255,255,0.22)"/>
        <rect x="180" y="365" width="260" height="14" rx="7" fill="rgba(255,255,255,0.18)"/>
      `;
      break;
    case 'interior':
      shapes = `
        <rect x="110" y="90" width="980" height="540" rx="14" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
        <line x1="110" y1="440" x2="1090" y2="440" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
        <path d="M220 440 L220 260 A180 180 0 0 1 580 260 L580 440 Z" fill="rgba(255,255,255,0.14)"/>
        <rect x="650" y="180" width="340" height="260" rx="10" fill="${accent}" opacity="0.25"/>
        <circle cx="400" cy="240" r="46" fill="rgba(255,255,255,0.24)"/>
        <rect x="260" y="485" width="680" height="80" rx="12" fill="rgba(255,255,255,0.12)"/>
      `;
      break;
    case 'photo':
      shapes = `
        <circle cx="600" cy="360" r="220" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="3"/>
        <circle cx="600" cy="360" r="150" fill="rgba(255,255,255,0.08)" stroke="${accent}" stroke-width="5"/>
        <circle cx="600" cy="360" r="68" fill="rgba(255,255,255,0.18)"/>
        <path d="M120 150 L210 150 M120 150 L120 240 M1080 150 L990 150 M1080 150 L1080 240 M120 570 L210 570 M120 570 L120 480 M1080 570 L990 570 M1080 570 L1080 480" stroke="rgba(255,255,255,0.45)" stroke-width="4" stroke-linecap="round"/>
      `;
      break;
    case 'luxury':
      shapes = `
        <polygon points="600,95 960,360 600,625 240,360" fill="none" stroke="${accent}" stroke-width="3" opacity="0.72"/>
        <polygon points="600,155 880,360 600,565 320,360" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
        <circle cx="600" cy="360" r="84" fill="${accent}" opacity="0.22"/>
      `;
      break;
    case 'tech':
      shapes = `
        <g stroke="rgba(255,255,255,0.22)" stroke-width="2" fill="none">
          <path d="M80 180 H1120 M80 320 H1120 M80 460 H1120 M280 80 V640 M560 80 V640 M840 80 V640"/>
        </g>
        <circle cx="560" cy="320" r="140" fill="${accent}" opacity="0.28"/>
        <circle cx="840" cy="460" r="95" fill="rgba(255,255,255,0.14)"/>
        <path d="M280 460 L560 320 L840 180 L1040 280" stroke="#fff" stroke-width="4" fill="none" opacity="0.72"/>
        <circle cx="280" cy="460" r="10" fill="#fff"/>
        <circle cx="560" cy="320" r="12" fill="${accent}"/>
        <circle cx="840" cy="180" r="10" fill="#fff"/>
      `;
      break;
    case 'event':
      shapes = `
        <circle cx="220" cy="200" r="240" fill="${accent}" opacity="0.28"/>
        <circle cx="980" cy="520" r="260" fill="rgba(255,255,255,0.12)"/>
        <rect x="160" y="180" width="880" height="360" rx="28" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.32)" stroke-width="2"/>
        <polygon points="555,295 665,360 555,425" fill="#fff" opacity="0.78"/>
      `;
      break;
    case 'franchise':
      shapes = `
        <rect x="140" y="160" width="920" height="410" rx="20" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
        <path d="M180 470 L360 390 L520 420 L740 280 L1000 220" stroke="${accent}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="360" cy="390" r="12" fill="#fff"/>
        <circle cx="520" cy="420" r="12" fill="#fff"/>
        <circle cx="740" cy="280" r="14" fill="${accent}"/>
        <circle cx="1000" cy="220" r="16" fill="#fff"/>
      `;
      break;
    case 'product':
      shapes = `
        <rect x="260" y="130" width="680" height="460" rx="28" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.34)" stroke-width="2"/>
        <circle cx="600" cy="330" r="135" fill="${accent}" opacity="0.3"/>
        <rect x="470" y="245" width="260" height="170" rx="18" fill="rgba(255,255,255,0.24)" stroke="#fff" stroke-width="3"/>
        <rect x="420" y="465" width="360" height="22" rx="11" fill="rgba(255,255,255,0.32)"/>
      `;
      break;
    default: // corporate
      shapes = `
        <rect x="120" y="140" width="240" height="480" rx="10" fill="rgba(255,255,255,0.12)"/>
        <rect x="395" y="95" width="260" height="525" rx="10" fill="rgba(255,255,255,0.18)"/>
        <rect x="690" y="200" width="380" height="420" rx="10" fill="${accent}" opacity="0.24"/>
        <line x1="120" y1="620" x2="1080" y2="620" stroke="rgba(255,255,255,0.45)" stroke-width="4"/>
      `;
  }

  const textBlock =
    title || sub
      ? `
      <rect x="64" y="${h - 140}" width="560" height="88" rx="14" fill="rgba(15,23,42,0.48)"/>
      <text x="92" y="${h - 98}" fill="#ffffff" font-family="system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif" font-size="28" font-weight="700">${escapeSvg(title)}</text>
      <text x="92" y="${h - 68}" fill="rgba(255,255,255,0.82)" font-family="system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif" font-size="16">${escapeSvg(sub)}</text>
    `
      : '';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#bg)"/>
      ${shapes}
      ${textBlock}
    </svg>
  `;
  return toSvgDataUrl(svg);
}

function escapeSvg(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function createAvatarSvg(initials: string, bg1 = '#2563EB', bg2 = '#0EA5E9'): string {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
      <defs>
        <linearGradient id="av" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="240" height="240" rx="48" fill="url(#av)"/>
      <circle cx="120" cy="96" r="38" fill="rgba(255,255,255,0.22)"/>
      <path d="M56 205 C56 164 84 146 120 146 C156 146 184 164 184 205" fill="rgba(255,255,255,0.2)"/>
      <text x="120" y="138" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,'PingFang SC','Microsoft YaHei',sans-serif" font-size="54" font-weight="700">${escapeSvg(initials)}</text>
    </svg>
  `;
  return toSvgDataUrl(svg);
}

export function createDemoQrSvg(label = '示例微信二维码（请替换）'): string {
  const blocks = [
    [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [1, 2], [5, 2], [1, 3], [3, 3], [5, 3], [1, 4], [5, 4], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5],
    [13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [13, 2], [17, 2], [13, 3], [15, 3], [17, 3], [13, 4], [17, 4], [13, 5], [14, 5], [15, 5], [16, 5], [17, 5],
    [1, 13], [2, 13], [3, 13], [4, 13], [5, 13], [1, 14], [5, 14], [1, 15], [3, 15], [5, 15], [1, 16], [5, 16], [1, 17], [2, 17], [3, 17], [4, 17], [5, 17],
    [8, 2], [9, 3], [10, 2], [8, 5], [10, 5], [7, 7], [9, 7], [11, 7], [8, 9], [10, 9], [12, 9], [7, 11], [9, 11], [11, 11], [14, 8], [16, 9], [14, 11], [16, 12], [10, 14], [12, 15], [15, 15], [16, 16], [9, 17], [13, 17],
  ];
  const rects = blocks
    .map(([x, y]) => `<rect x="${22 + x * 12}" y="${16 + y * 12}" width="10" height="10" rx="2" fill="#0F172A"/>`)
    .join('');

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 300" width="260" height="300">
      <rect width="260" height="300" rx="18" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
      ${rects}
      <rect x="96" y="102" width="68" height="44" rx="10" fill="#2563EB"/>
      <text x="130" y="129" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,'PingFang SC',sans-serif" font-size="14" font-weight="700">微信示例</text>
      <text x="130" y="274" text-anchor="middle" fill="#475569" font-family="system-ui,'PingFang SC',sans-serif" font-size="13">${escapeSvg(label)}</text>
    </svg>
  `;
  return toSvgDataUrl(svg);
}

export const VISUALS = {
  corporateHero: createSceneSvg({ palette: ['#0F172A', '#1D4ED8', '#38BDF8'], motif: 'corporate', label: '现代商务企业形象', sublabel: '示意场景图 · 可在素材库替换为企业实景' }),
  vcardHero: createSceneSvg({ palette: ['#1E3A8A', '#2563EB', '#60A5FA'], motif: 'vcard', label: '个人电子名片', sublabel: '一键保存微信与联系方式' }),
  factoryHero: createSceneSvg({ palette: ['#1E293B', '#334155', '#38BDF8'], motif: 'factory', label: '自动化智造生产基地', sublabel: '示意场景图 · 支持替换车间实拍' }),
  windowsHero: createSceneSvg({ palette: ['#0F172A', '#1E40AF', '#38BDF8'], motif: 'windows', label: '系统断桥铝门窗定制', sublabel: '隔音降噪 · 抗风压 · 工程家装直供' }),
  windowsProd1: createSceneSvg({ palette: ['#1E3A8A', '#0284C7', '#7DD3FC'], motif: 'windows', label: '118 断桥平开窗', sublabel: '三道密封 · 双层中空钢化玻璃', width: 800, height: 560 }),
  windowsProd2: createSceneSvg({ palette: ['#0F172A', '#334155', '#38BDF8'], motif: 'windows', label: '极窄全景推拉门', sublabel: '16mm 极窄边框 · 静音滑轮系统', width: 800, height: 560 }),
  windowsProd3: createSceneSvg({ palette: ['#172554', '#1D4ED8', '#93C5FD'], motif: 'windows', label: '断桥隔热阳光房', sublabel: '高强度铝型材 · 遮阳防漏水结构', width: 800, height: 560 }),
  cabinetHero: createSceneSvg({ palette: ['#292524', '#57534E', '#C2855A'], motif: 'cabinet', label: '全屋空间一体化定制', sublabel: 'ENF 环保板材 · 源头工厂直出' }),
  cabinetProd1: createSceneSvg({ palette: ['#44403C', '#78716C', '#D6B38C'], motif: 'cabinet', label: '意式极简衣帽间', sublabel: '金属玻璃门 + 感应灯带', width: 800, height: 560 }),
  cabinetProd2: createSceneSvg({ palette: ['#292524', '#44403C', '#A8A29E'], motif: 'cabinet', label: '整体橱柜中岛系统', sublabel: '岩板台面 · 防潮实木多层板', width: 800, height: 560 }),
  productHero: createSceneSvg({ palette: ['#0F172A', '#2563EB', '#06B6D4'], motif: 'product', label: '新品矩阵与在线询价', sublabel: '高清产品展示 · 快速提交采购意向' }),
  interiorHero: createSceneSvg({ palette: ['#18181B', '#3F3F46', '#A1A1AA'], motif: 'interior', label: '空间美学与人居设计', sublabel: '住宅 · 商业空间 · 软装陈设全案' }),
  photoHero: createSceneSvg({ palette: ['#09090B', '#27272A', '#60A5FA'], motif: 'photo', label: '光影叙事摄影作品集', sublabel: '建筑空间 · 商业产品 · 人像定制' }),
  luxuryHero: createSceneSvg({ palette: ['#0B0F19', '#1E293B', '#C5A059'], motif: 'luxury', label: '臻选品牌旗舰形象', sublabel: '克制留白 · 高级质感体验' }),
  techHero: createSceneSvg({ palette: ['#0B1120', '#312E81', '#6366F1'], motif: 'tech', label: '新一代数字化解决方案', sublabel: '稳定架构 · 高效交付 · 企业级服务' }),
  eventHero: createSceneSvg({ palette: ['#1E1B4B', '#2563EB', '#F97316'], motif: 'event', label: '2026 行业峰会暨新品发布会', sublabel: '限时开放席位预约与嘉宾报名' }),
  franchiseHero: createSceneSvg({ palette: ['#064E3B', '#047857', '#34D399'], motif: 'franchise', label: '全国城市合伙人招商计划', sublabel: '整店输出 · 供应链直供 · 区域保护' }),
  avatarDesigner: createAvatarSvg('林', '#18181B', '#3B82F6'),
  avatarExec: createAvatarSvg('陈', '#1E3A8A', '#0284C7'),
  avatarClient1: createAvatarSvg('周', '#0F766E', '#14B8A6'),
  avatarClient2: createAvatarSvg('李', '#1D4ED8', '#60A5FA'),
  demoQr: createDemoQrSvg('示例微信二维码（请替换为真实二维码）'),
};
