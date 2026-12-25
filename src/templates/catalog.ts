import type {
  IndustryPreset,
  SiteModule,
  SiteProject,
  TemplateDefinition,
} from '../types/site';
import { SCHEMA_VERSION } from '../types/site';
import { VISUALS } from '../assets/svgVisuals';
import { getPresetTheme } from '../themes/presets';
import { createModuleByType } from '../modules/registry';
import { deepClone, uid } from '../utils/id';

function buildMod<T extends SiteModule['type']>(
  type: T,
  patch: Partial<Extract<SiteModule, { type: T }>> & {
    dataPatch?: Partial<Extract<SiteModule, { type: T }>['data']>;
  }
): Extract<SiteModule, { type: T }> {
  const base = createModuleByType(type) as Extract<SiteModule, { type: T }>;
  const { dataPatch, ...rest } = patch;
  return {
    ...base,
    ...rest,
    data: {
      ...base.data,
      ...(dataPatch || {}),
    },
  } as Extract<SiteModule, { type: T }>;
}

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'business-corp',
    name: '商务企业模板',
    category: '企业官网',
    tagline: '蓝白商务格局 · 全屏头图 + 三列业务 + 案例与询价',
    description: '适合咨询公司、B2B 企业、工程与综合服务商展示品牌实力与核心业务。',
    layoutSignature: '大图首屏 + 三列业务 + 数据优势 + 案例成果 + 横向流程',
    thumbnail: VISUALS.corporateHero,
    themeId: 'business-blue',
    industryPreset: 'local-service',
    createModules: () => [
      buildMod('navbar', {
        dataPatch: {
          brandName: '领航商务科技（示例）',
          brandEnName: 'NAVIGATOR CORP',
          links: [
            { id: uid('n'), label: '企业简介', target: '#about' },
            { id: uid('n'), label: '核心业务', target: '#services' },
            { id: uid('n'), label: '项目案例', target: '#cases' },
            { id: uid('n'), label: '联系合作', target: '#contact' },
          ],
          ctaText: '获取企业方案',
          ctaTarget: '#inquiry',
        },
      }),
      buildMod('hero', {
        dataPatch: {
          layout: 'bg-cover',
          eyebrow: '企业级一站式服务商（虚构示例）',
          headline: '以严谨交付，助力企业增长与品牌升级',
          subheadline: '深耕企业综合服务领域，覆盖方案咨询、项目实施与长期运营支持，帮助客户降本增效。',
          slogan: '透明报价 · 专人跟进 · 标准化验收',
          bgImage: VISUALS.corporateHero,
          primaryBtnText: '预约专属顾问',
          primaryBtnAction: '#inquiry',
          secondaryBtnText: '浏览成功案例',
          secondaryBtnAction: '#cases',
        },
      }),
      buildMod('advantages', {
        title: '核心实力一览',
        subtitle: '示例数据，请按企业真实情况修改',
      }),
      buildMod('about', {
        title: '关于企业',
        dataPatch: {
          name: '领航商务服务有限公司（虚构示例）',
          roleOrTagline: '专注企业全周期服务交付',
          imageUrl: VISUALS.corporateHero,
        },
      }),
      buildMod('services', {
        title: '核心业务板块',
        dataPatch: { layout: 'grid-3' },
      }),
      buildMod('cases', { title: '代表交付案例' }),
      buildMod('process', { title: '标准合作流程', dataPatch: { layout: 'horizontal' } }),
      buildMod('faq', { title: '合作常见问题' }),
      buildMod('contact', { title: '商务对接方式' }),
      buildMod('inquiry', { title: '在线提交商务需求' }),
      buildMod('footer', { dataPatch: { brandName: '领航商务科技（示例）' } }),
    ],
  },

  {
    id: 'personal-vcard',
    name: '个人电子名片模板',
    category: '个人品牌',
    tagline: '左文右图人物首屏 · 高频微信复制 + 履历与作品快览',
    description: '专为销售顾问、创业者、自由职业者与企业高管打造的手机优先电子名片。',
    layoutSignature: '人物左文右图 + 图标服务 + 精选九宫格 + 快捷微信名片',
    thumbnail: VISUALS.vcardHero,
    themeId: 'deep-ocean',
    industryPreset: 'personal-card',
    createModules: () => [
      buildMod('navbar', {
        dataPatch: {
          brandName: '陈明轩 · 顾问名片',
          brandEnName: 'PERSONAL CARD',
          links: [
            { id: uid('n'), label: '个人简介', target: '#about' },
            { id: uid('n'), label: '提供服务', target: '#services' },
            { id: uid('n'), label: '精选瞬间', target: '#gallery' },
            { id: uid('n'), label: '加我微信', target: '#contact' },
          ],
          ctaText: '一键加微信',
          ctaTarget: '#contact',
        },
      }),
      buildMod('hero', {
        dataPatch: {
          layout: 'split-right',
          eyebrow: '个人电子名片 · 虚构演示人物',
          headline: '你好，我是陈明轩',
          subheadline: '商业顾问 / 项目交付合伙人 · 专注协助实体企业做好品牌呈现与客户转化。',
          slogan: '常驻粤港澳大湾区 · 欢迎随时微信沟通合作',
          bgImage: VISUALS.avatarExec,
          bgColor: '#0F172A',
          overlayOpacity: 0.12,
          primaryBtnText: '立即添加微信',
          primaryBtnAction: '#contact',
          secondaryBtnText: '给我留言',
          secondaryBtnAction: '#inquiry',
        },
      }),
      buildMod('about', {
        title: '个人履历与擅长方向',
        dataPatch: {
          name: '陈明轩（虚构示例）',
          roleOrTagline: '资深商业项目顾问 · 10年实体与数字化对接经验',
          imageUrl: VISUALS.avatarExec,
          foundedYear: '从业 10 年（示例）',
          city: '深圳 / 佛山（示例）',
          industry: '企业咨询与渠道增长',
          summary: '擅长将复杂的业务优势提炼为清晰易懂的客户展示方案，帮助合作方提升初次成交信任度。',
          highlights: ['高效沟通，24小时内响应', '支持线下拜访与线上视频会议', '可提供完整案例与资料包'],
        },
      }),
      buildMod('services', {
        title: '我能为您提供的帮助',
        dataPatch: { layout: 'icon-grid' },
      }),
      buildMod('gallery', {
        title: '工作实景与分享瞬间',
        dataPatch: { layout: 'grid-9' },
      }),
      buildMod('contact', {
        title: '一键保存我的联系方式',
        subtitle: '点击即可复制微信号、查看二维码或直接拨打电话',
        dataPatch: {
          contactPerson: '陈明轩（示例）',
          wechatId: 'ChenMX_Demo2026',
          phone: '138-0000-1001',
          email: 'chen@example-card.test',
          businessHours: '每天 09:30 - 21:30',
        },
      }),
      buildMod('inquiry', { title: '快速发送合作意向' }),
      buildMod('footer', { dataPatch: { brandName: '陈明轩 · 个人电子名片（示例）' } }),
    ],
  },

  {
    id: 'factory-mfg',
    name: '工厂制造模板',
    category: '制造与建材',
    tagline: '工业灰稳重气质 · 产能数据 + 列表产品 + 时间线品控',
    description: '面向源头生产工厂、五金机电、OEM/ODM 代工企业，突出产能、设备与出厂直供优势。',
    layoutSignature: '全屏工厂首屏 + 产能指标 + 列表产品库 + 时间线工艺 + 横滑车间图',
    thumbnail: VISUALS.factoryHero,
    themeId: 'industrial-gray',
    industryPreset: 'building-materials',
    createModules: () => [
      buildMod('navbar', {
        dataPatch: {
          brandName: '华工精密智造厂（示例）',
          brandEnName: 'HUAGONG MANUFACTURING',
          links: [
            { id: uid('n'), label: '工厂实力', target: '#advantages' },
            { id: uid('n'), label: '供应产品', target: '#products' },
            { id: uid('n'), label: '生产流程', target: '#process' },
            { id: uid('n'), label: '车间实拍', target: '#gallery' },
            { id: uid('n'), label: '采购询价', target: '#inquiry' },
          ],
          ctaText: '获取出厂报价',
          ctaTarget: '#inquiry',
        },
      }),
      buildMod('hero', {
        dataPatch: {
          layout: 'fullscreen',
          eyebrow: '源头生产工厂 · 支持来图来样定制（虚构示例）',
          headline: '自有数控产线，稳定供货更省采购成本',
          subheadline: '专注工业级零部件与建材型材加工，支持 OEM/ODM 批量生产与严格出厂检测。',
          slogan: '免费寄样核质 · 交期可视化追踪 · 支持专票对公结算',
          bgImage: VISUALS.factoryHero,
          overlayOpacity: 0.52,
          primaryBtnText: '申请寄样 / 询价',
          primaryBtnAction: '#inquiry',
          secondaryBtnText: '查看产品目录',
          secondaryBtnAction: '#products',
        },
      }),
      buildMod('advantages', { title: '工厂核心产能指标（示例）' }),
      buildMod('products', {
        title: '主营供应产品目录',
        dataPatch: { layout: 'list' },
      }),
      buildMod('process', {
        title: '从打样到大货的生产品控',
        dataPatch: { layout: 'timeline' },
      }),
      buildMod('gallery', {
        title: '生产车间与质检现场',
        dataPatch: { layout: 'horizontal' },
      }),
      buildMod('cases', { title: '合作工程与批采案例' }),
      buildMod('contact', { title: '工厂业务直线联系' }),
      buildMod('inquiry', { title: '提交采购清单获取出厂价' }),
      buildMod('footer', { dataPatch: { brandName: '华工精密智造厂（示例）' } }),
    ],
  },

  {
    id: 'windows-doors',
    name: '门窗建材模板',
    category: '制造与建材',
    tagline: '轮播首屏 + 系统门窗产品库 + 在线面积报价测算器',
    description: '专为佛山断桥铝门窗、阳光房、幕墙与门窗工厂打造，自带毫米/米面积报价计算器。',
    layoutSignature: '多图轮播首屏 + 分类产品网格 + 门窗报价测算 + 安装流程 + FAQ',
    thumbnail: VISUALS.windowsHero,
    themeId: 'business-blue',
    industryPreset: 'windows-factory',
    createModules: () => [
      buildMod('navbar', {
        dataPatch: {
          brandName: '粤盾系统门窗（示例）',
          brandEnName: 'YUEDUN WINDOWS',
          links: [
            { id: uid('n'), label: '系统门窗', target: '#products' },
            { id: uid('n'), label: '在线算价', target: '#quote' },
            { id: uid('n'), label: '工程案例', target: '#cases' },
            { id: uid('n'), label: '预约量尺', target: '#contact' },
          ],
          ctaText: '在线测算报价',
          ctaTarget: '#quote',
        },
      }),
      buildMod('hero', {
        dataPatch: {
          layout: 'carousel',
          eyebrow: '佛山系统门窗源头厂（虚构演示）',
          headline: '静享舒适人居，高隔音系统断桥门窗定制',
          subheadline: '多腔体断桥结构 + 汽车级密封胶条 + 双层中空钢化玻璃，家装与别墅工程直供。',
          slogan: '免费方案规划 · 线上透明测算 · 全国物流木架直发',
          bgImage: VISUALS.windowsHero,
          slides: [
            { id: uid('s'), imageUrl: VISUALS.windowsHero, title: '118 系列系统断桥平开窗', subtitle: '三道密封降噪 · 防台风高抗压结构' },
            { id: uid('s'), imageUrl: VISUALS.windowsProd2, title: '极窄全景静音推拉门', subtitle: '16mm 极简视野 · 顺滑承重防摆滑轮' },
            { id: uid('s'), imageUrl: VISUALS.windowsProd3, title: '隔热防漏全铝阳光房', subtitle: '模块化结构搭建 · 别墅露台庭院优选' },
          ],
          primaryBtnText: '立即测算预算',
          primaryBtnAction: '#quote',
          secondaryBtnText: '查看门窗款式',
          secondaryBtnAction: '#products',
        },
      }),
      buildMod('products', {
        title: '核心门窗产品系列',
        dataPatch: {
          layout: 'grid',
          items: [
            {
              id: uid('p'),
              name: '118 断桥系统平开窗（示例）',
              category: '系统平开窗',
              imageUrl: VISUALS.windowsProd1,
              summary: '标配多点锁闭五金与中空双钢化玻璃，适用于临街卧室与高层阳台封窗。',
              specs: '窗框深度 118mm / 壁厚 1.8mm',
              material: '6063-T5 原生断桥铝 + PA66 隔热条',
              parameters: '隔音：约38dB（示例） | 玻璃：5+20A+5中空钢化 | 纱网：304金刚网',
              priceText: '¥ 880 / ㎡（参考价）',
              showPrice: true,
              sellingPoints: ['三道汽车级发泡胶条密封', '隐藏式排水槽防雨水倒灌', '内外平框简洁大方'],
              ctaText: '询价此款门窗',
            },
            {
              id: uid('p'),
              name: '16mm 极窄全景推拉门（示例）',
              category: '极窄推拉门',
              imageUrl: VISUALS.windowsProd2,
              summary: '超高通透视野设计，适合客厅阳台隔断、厨房推拉门及阳光房入口。',
              specs: '可视面 16mm / 壁厚 2.0mm',
              material: '高强度钛镁铝合金型材',
              parameters: '轨道：可选高低轨/极简铜条轨 | 承重：单扇最高180kg（示例）',
              priceText: '¥ 1,180 / ㎡（参考价）',
              showPrice: true,
              sellingPoints: ['静音阻尼缓冲防夹手', '防风防摆上滑轮系统', '多种氟碳金属漆色可选'],
              ctaText: '获取阳台方案',
            },
            {
              id: uid('p'),
              name: '装配式断桥阳光房（示例）',
              category: '阳光房系列',
              imageUrl: VISUALS.windowsProd3,
              summary: '重型铝梁稳固抗风雪，可选电动天窗与遮阳蜂巢帘系统。',
              specs: '按现场跨度定制受力立柱',
              material: '重型断桥铝主梁 + 夹胶中空顶玻',
              parameters: '防水：多道结构胶+导水槽 | 选配：电动天窗/智能遮阳',
              priceText: '¥ 1,380 / ㎡（参考价）',
              showPrice: true,
              sellingPoints: ['工厂预切编号，现场拼装快捷', '夹胶安全玻璃抗冲击', '隔热防闷热通风设计'],
              ctaText: '咨询阳光房报价',
            },
          ],
        },
      }),
      buildMod('quote', {
        title: '门窗面积与参考报价测算',
        subtitle: '支持输入毫米（mm）/ 厘米（cm）/ 米（m）自动换算平方米并计算参考明细',
      }),
      buildMod('advantages', { title: '源头门窗工厂实力（示例）' }),
      buildMod('process', { title: '门窗定制 5 步交付', dataPatch: { layout: 'horizontal' } }),
      buildMod('cases', { title: '实景封窗与别墅案例' }),
      buildMod('faq', { title: '门窗选购常见问题' }),
      buildMod('contact', { title: '免费获取门窗配置方案' }),
      buildMod('inquiry', { title: '提交门窗洞口尺寸询价' }),
      buildMod('footer', { dataPatch: { brandName: '粤盾系统门窗（示例）' } }),
    ],
  },

  {
    id: 'whole-house',
    name: '全屋定制模板',
    category: '制造与建材',
    tagline: '暖木品牌配色 · 左文右图 + 瀑布流空间实景 + 投影算价',
    description: '适用于全屋定制家具工厂、衣柜橱柜展厅、整木护墙板与板式定制品牌。',
    layoutSignature: '左文右图首屏 + 瀑布流空间图库 + 产品网格 + 投影报价测算 + 纵向流程',
    thumbnail: VISUALS.cabinetHero,
    themeId: 'warm-brand',
    industryPreset: 'whole-house',
    createModules: () => [
      buildMod('navbar', {
        dataPatch: {
          brandName: '木语全屋定制（示例）',
          brandEnName: 'MUYU BESPOKE',
          links: [
            { id: uid('n'), label: '空间灵感', target: '#gallery' },
            { id: uid('n'), label: '定制系列', target: '#products' },
            { id: uid('n'), label: '在线估价', target: '#quote' },
            { id: uid('n'), label: '预约量房', target: '#contact' },
          ],
          ctaText: '预约免费量房',
          ctaTarget: '#inquiry',
        },
      }),
      buildMod('hero', {
        dataPatch: {
          layout: 'split-right',
          eyebrow: 'ENF 环保板材 · 源头智造工厂直供（虚构示例）',
          headline: '让每一平米空间，都贴合你的生活习惯',
          subheadline: '衣柜、橱柜、餐边柜、护墙板一体化同色定制，从 3D 效果图到落地安装专人负责。',
          slogan: '工厂透明投影算价 · 严选环保基材 · 售后质保安心',
          bgImage: VISUALS.cabinetHero,
          bgColor: '#292524',
          overlayOpacity: 0.15,
          primaryBtnText: '在线估算投影价',
          primaryBtnAction: '#quote',
          secondaryBtnText: '欣赏空间案例',
          secondaryBtnAction: '#gallery',
        },
      }),
      buildMod('gallery', {
        title: '全屋空间灵感瀑布流',
        dataPatch: { layout: 'masonry' },
      }),
      buildMod('products', {
        title: '核心空间定制系列',
        dataPatch: {
          layout: 'grid',
          items: [
            {
              id: uid('p'),
              name: '意式极简玻璃衣帽间（示例）',
              category: '卧室衣柜',
              imageUrl: VISUALS.cabinetProd1,
              summary: '窄边铝框长虹/茶玻门搭配嵌入式感应灯带，收纳清晰有质感。',
              specs: '按墙面尺寸通顶一门到顶定制',
              material: 'ENF 级实木多层板 / 欧松板可选',
              parameters: '封边：PUR 激光级封边 | 五金：阻尼缓冲铰链',
              priceText: '¥ 980 / ㎡（投影参考价）',
              showPrice: true,
              sellingPoints: ['一门到顶抗变形拉直器', '多种木纹肤感花色同色配套', '内部挂衣叠放区按需规划'],
              ctaText: '咨询衣柜方案',
            },
            {
              id: uid('p'),
              name: '整体橱柜与中岛系统（示例）',
              category: '厨房橱柜',
              imageUrl: VISUALS.cabinetProd2,
              summary: '防潮稳固地柜结构搭配耐磨岩板台面，兼顾中式爆炒与社交岛台体验。',
              specs: '按厨房动线 L/U 型非标定制',
              material: '防水多层板柜体 + 高密岩板台面',
              parameters: '拉篮：调味/碗碟阻尼拉篮 | 吊柜：隐藏式洗墙灯带',
              priceText: '¥ 1,580 / 延米（参考价）',
              showPrice: true,
              sellingPoints: ['台盆区防水铝箔保护', '人体工学高低台面设计', '嵌入式电器精准预留尺寸'],
              ctaText: '获取厨房报价',
            },
          ],
        },
      }),
      buildMod('quote', {
        title: '全屋柜体投影参考报价测算',
        dataPatch: {
          defaultUnit: 'm',
          defaultLength: 3.2,
          defaultWidth: 2.6,
          defaultQuantity: 1,
        },
      }),
      buildMod('process', { title: '全屋定制落地步骤', dataPatch: { layout: 'vertical' } }),
      buildMod('testimonials', { title: '业主真实好评（演示）' }),
      buildMod('contact', { title: '预约展厅看样 / 上门量房' }),
      buildMod('inquiry', { title: '提交户型信息获取方案' }),
      buildMod('footer', { dataPatch: { brandName: '木语全屋定制（示例）' } }),
    ],
  },

  {
    id: 'product-showcase',
    name: '产品展示模板',
    category: '产品与招商',
    tagline: '居中轻快首屏 · 产品搜索筛选置顶 + 轮播细节图库',
    description: '适合电商选品册、外贸样品站、批发商与单品类品牌快速展示产品并收集询价。',
    layoutSignature: '居中简洁首屏 + 搜索筛选产品墙 + 轮播细节图库 + FAQ + 询价',
    thumbnail: VISUALS.productHero,
    themeId: 'business-blue',
    industryPreset: 'furniture-sales',
    createModules: () => [
      buildMod('navbar', {
        dataPatch: {
          brandName: '优品目录馆（示例）',
          brandEnName: 'SELECT CATALOG',
          links: [
            { id: uid('n'), label: '全部产品', target: '#products' },
            { id: uid('n'), label: '产品细节', target: '#gallery' },
            { id: uid('n'), label: '采购答疑', target: '#faq' },
            { id: uid('n'), label: '在线询价', target: '#inquiry' },
          ],
          ctaText: '批量询价',
          ctaTarget: '#inquiry',
        },
      }),
      buildMod('hero', {
        dataPatch: {
          layout: 'centered',
          eyebrow: '2026 新款电子产品画册（虚构示例）',
          headline: '精选高口碑产品矩阵，支持小单起订与定制',
          subheadline: '在线按分类检索规格与参数，点击产品卡片可放大细节并一键带入询价单。',
          slogan: '离线单文件画册 · 微信直接分享给采购客户',
          bgImage: VISUALS.productHero,
          textAlign: 'center',
          primaryBtnText: '浏览全部产品',
          primaryBtnAction: '#products',
          secondaryBtnText: '获取批发价目表',
          secondaryBtnAction: '#inquiry',
        },
      }),
      buildMod('products', {
        title: '全部产品与规格目录',
        dataPatch: { layout: 'grid', enableCategoryFilter: true, enableSearch: true },
      }),
      buildMod('advantages', { title: '供货与品质保障' }),
      buildMod('gallery', { title: '高清实物与细节轮播', dataPatch: { layout: 'carousel' } }),
      buildMod('faq', { title: '起订量与发货说明' }),
      buildMod('inquiry', { title: '提交选品采购询价' }),
      buildMod('contact', { title: '联系客服拿样' }),
      buildMod('footer', { dataPatch: { brandName: '优品目录馆（示例）' } }),
    ],
  },

  {
    id: 'designer-portfolio',
    name: '设计师作品集模板',
    category: '作品集',
    tagline: '极简黑白编辑感 · 留白居中首屏 + 案例精讲 + 瀑布流作品',
    description: '面向室内设计师、品牌平面设计师、独立建筑师与创意工作室的极简高级作品集。',
    layoutSignature: '极简留白首屏 + 深度项目案例 + 瀑布流画廊 + 个人理念 + 纵向流程',
    thumbnail: VISUALS.interiorHero,
    themeId: 'minimal-bw',
    industryPreset: 'interior-design',
    createModules: () => [
      buildMod('navbar', {
        dataPatch: {
          brandName: '林语空间设计',
          brandEnName: 'LINYU STUDIO',
          links: [
            { id: uid('n'), label: '精选案例', target: '#cases' },
            { id: uid('n'), label: '作品画廊', target: '#gallery' },
            { id: uid('n'), label: '设计理念', target: '#about' },
            { id: uid('n'), label: '预约设计', target: '#contact' },
          ],
          ctaText: '预约设计咨询',
          ctaTarget: '#inquiry',
        },
      }),
      buildMod('hero', {
        dataPatch: {
          layout: 'centered',
          eyebrow: 'INTERIOR & SPATIAL DESIGN · 虚构演示',
          headline: '以克制比例与自然光线，重塑静谧生活场域',
          subheadline: '林语空间设计事务所 · 专注私宅全案、精品展厅与商业空间设计落地。',
          slogan: '每年仅承接 12 席全案委托，确保全程亲力落地',
          bgImage: VISUALS.interiorHero,
          textAlign: 'center',
          overlayOpacity: 0.56,
          primaryBtnText: '查看代表作品',
          primaryBtnAction: '#cases',
          secondaryBtnText: '预约初步沟通',
          secondaryBtnAction: '#inquiry',
        },
      }),
      buildMod('cases', { title: '代表全案作品' }),
      buildMod('gallery', { title: '空间细节画廊', dataPatch: { layout: 'masonry' } }),
      buildMod('about', {
        title: '主理人与设计理念',
        dataPatch: {
          name: '林语（虚构主理人）',
          roleOrTagline: '独立空间设计师 · 住宅与商业空间全案策划',
          imageUrl: VISUALS.avatarDesigner,
          foundedYear: '2019年创立',
          city: '上海 / 杭州（示例）',
          industry: '室内与空间设计',
        },
      }),
      buildMod('process', { title: '全案设计服务阶段', dataPatch: { layout: 'vertical' } }),
      buildMod('contact', { title: '预约空间设计沟通' }),
      buildMod('inquiry', { title: '填写项目基本资料' }),
      buildMod('footer', { dataPatch: { brandName: '林语空间设计（示例）' } }),
    ],
  },

  {
    id: 'photographer-portfolio',
    name: '摄影师作品集模板',
    category: '作品集',
    tagline: '沉浸暗调画廊风 · 全屏视觉开场 + 瀑布流大图 + 横向套餐',
    description: '专为商业摄影师、空间建筑摄影、人像写真与视觉工作室打造的视觉主导型站点。',
    layoutSignature: '沉浸全屏首屏 + 瀑布流高清影集 + 横向拍摄服务 + 档期预约',
    thumbnail: VISUALS.photoHero,
    themeId: 'luxury-black-gold',
    industryPreset: 'photography',
    createModules: () => [
      buildMod('navbar', {
        dataPatch: {
          brandName: '拾光影像志（示例）',
          brandEnName: 'SHIGUANG VISUAL',
          bgColor: '#0B0F17',
          links: [
            { id: uid('n'), label: '精选影集', target: '#gallery' },
            { id: uid('n'), label: '拍摄服务', target: '#services' },
            { id: uid('n'), label: '摄影师简介', target: '#about' },
            { id: uid('n'), label: '预约档期', target: '#contact' },
          ],
          ctaText: '查询档期',
          ctaTarget: '#inquiry',
        },
      }),
      buildMod('hero', {
        dataPatch: {
          layout: 'fullscreen',
          eyebrow: 'COMMERCIAL & ARCHITECTURAL PHOTOGRAPHY',
          headline: '捕捉建筑质感与人物情绪的真实瞬间',
          subheadline: '提供商业空间拍摄、品牌产品静物、个人形象大片定制，全流程后期精修交付。',
          slogan: '点击任意画廊作品即可全屏沉浸预览',
          bgImage: VISUALS.photoHero,
          overlayOpacity: 0.48,
          primaryBtnText: '浏览作品画廊',
          primaryBtnAction: '#gallery',
          secondaryBtnText: '预约拍摄档期',
          secondaryBtnAction: '#inquiry',
        },
      }),
      buildMod('gallery', { title: '精选视觉作品集', dataPatch: { layout: 'masonry' } }),
      buildMod('services', { title: '拍摄服务与合作套餐', dataPatch: { layout: 'horizontal' } }),
      buildMod('about', {
        title: '关于摄影工作室',
        dataPatch: { name: '拾光商业视觉（示例）', imageUrl: VISUALS.photoHero },
      }),
      buildMod('faq', { title: '拍摄流程与版权说明' }),
      buildMod('contact', { title: '档期咨询与联系' }),
      buildMod('inquiry', { title: '预约拍摄档期' }),
      buildMod('footer', { dataPatch: { brandName: '拾光影像志（示例）' } }),
    ],
  },

  {
    id: 'luxury-brand',
    name: '高端品牌模板',
    category: '企业官网',
    tagline: '黑金尊享美学 · 全屏旗舰首屏 + 品牌宣言 + 列表臻品',
    description: '适用于高定珠宝、奢华建材、高端会所、精品酒庄与高客单价旗舰品牌。',
    layoutSignature: '黑金全屏旗舰首屏 + 品牌宣言专栏 + 臻品列表 + 尊享私享预约',
    thumbnail: VISUALS.luxuryHero,
    themeId: 'luxury-black-gold',
    industryPreset: 'foreign-trade',
    createModules: () => [
      buildMod('navbar', {
        dataPatch: {
          brandName: 'AURELIA 臻选（示例）',
          brandEnName: 'AURELIA ATELIER',
          bgColor: '#0B0F17',
          links: [
            { id: uid('n'), label: '品牌宣言', target: '#custom-text' },
            { id: uid('n'), label: '臻选系列', target: '#products' },
            { id: uid('n'), label: '典藏案例', target: '#cases' },
            { id: uid('n'), label: '私享预约', target: '#contact' },
          ],
          ctaText: '私享顾问预约',
          ctaTarget: '#contact',
        },
      }),
      buildMod('hero', {
        dataPatch: {
          layout: 'fullscreen',
          eyebrow: 'CRAFTED FOR TIMELESS DISTINCTION',
          headline: '以时间雕琢器物，致敬克制而持久的奢华',
          subheadline: '甄选稀有材质与手工精饰细节，专为挑剔品味的藏家与高端空间而生。',
          slogan: '预约制一对一私享品鉴体验',
          bgImage: VISUALS.luxuryHero,
          textAlign: 'center',
          overlayOpacity: 0.5,
          primaryBtnText: '探索臻选系列',
          primaryBtnAction: '#products',
          secondaryBtnText: '预约私享鉴赏',
          secondaryBtnAction: '#contact',
        },
      }),
      buildMod('customText', {
        title: '品牌美学宣言',
        dataPatch: {
          heading: '少即是多，唯有质感历久弥新',
          align: 'center',
        },
      }),
      buildMod('products', { title: '典藏系列臻品', dataPatch: { layout: 'list' } }),
      buildMod('cases', { title: '私宅与会所典藏实景' }),
      buildMod('contact', { title: '尊享私人顾问对接' }),
      buildMod('footer', { dataPatch: { brandName: 'AURELIA 臻选（示例）' } }),
    ],
  },

  {
    id: 'tech-company',
    name: '科技企业模板',
    category: '企业官网',
    tagline: '科技蓝紫现代风 · 左文右图 + 四列能力矩阵 + 图标落地步骤',
    description: '适合软件 SaaS、自动化设备、数字系统集成商与科技初创团队展示产品能力。',
    layoutSignature: '科技左文右图 + 四列能力矩阵 + 指标数据 + 图标实施路径 + FAQ',
    thumbnail: VISUALS.techHero,
    themeId: 'tech-indigo',
    industryPreset: 'creator-media',
    createModules: () => [
      buildMod('navbar', {
        dataPatch: {
          brandName: '云脉数科（示例）',
          brandEnName: 'CLOUDPULSE TECH',
          links: [
            { id: uid('n'), label: '核心能力', target: '#services' },
            { id: uid('n'), label: '关键指标', target: '#advantages' },
            { id: uid('n'), label: '落地路径', target: '#process' },
            { id: uid('n'), label: '预约演示', target: '#inquiry' },
          ],
          ctaText: '申请产品演示',
          ctaTarget: '#inquiry',
        },
      }),
      buildMod('hero', {
        dataPatch: {
          layout: 'split-right',
          eyebrow: 'ENTERPRISE DIGITAL ENGINE · 虚构示例',
          headline: '轻量架构驱动业务自动化，一周完成上线部署',
          subheadline: '为成长型企业提供稳定可靠的数字化工具、数据看板与私有化交付支持。',
          slogan: '零冗余依赖 · 高可用架构 · 全流程技术陪跑',
          bgImage: VISUALS.techHero,
          bgColor: '#0B1120',
          overlayOpacity: 0.16,
          primaryBtnText: '申请免费演示',
          primaryBtnAction: '#inquiry',
          secondaryBtnText: '查看核心能力',
          secondaryBtnAction: '#services',
        },
      }),
      buildMod('services', { title: '四大核心技术能力', dataPatch: { layout: 'grid-4' } }),
      buildMod('advantages', { title: '系统交付表现（示例）' }),
      buildMod('process', { title: '敏捷上线实施路径', dataPatch: { layout: 'icon-steps' } }),
      buildMod('faq', { title: '部署与安全常见问题' }),
      buildMod('inquiry', { title: '预约 1 对 1 解决方案演示' }),
      buildMod('contact', { title: '技术顾问联系方式' }),
      buildMod('footer', { dataPatch: { brandName: '云脉数科（示例）' } }),
    ],
  },

  {
    id: 'event-promo',
    name: '活动宣传模板',
    category: '活动推广',
    tagline: '活力橙蓝撞色 · 居中聚焦首屏 + 时间线议程 + 立即报名表单',
    description: '适用于新品发布会、线下沙龙、行业峰会、课程招生与限时促销活动页。',
    layoutSignature: '居中活动聚焦 + 亮点数字 + 时间线议程 + 报名登记表 + FAQ',
    thumbnail: VISUALS.eventHero,
    themeId: 'creative-orange',
    industryPreset: 'event-promo',
    createModules: () => [
      buildMod('navbar', {
        dataPatch: {
          brandName: '2026 智造增长峰会（示例）',
          brandEnName: 'GROWTH SUMMIT',
          links: [
            { id: uid('n'), label: '活动亮点', target: '#custom-text' },
            { id: uid('n'), label: '大会议程', target: '#process' },
            { id: uid('n'), label: '参会须知', target: '#faq' },
            { id: uid('n'), label: '立即报名', target: '#inquiry' },
          ],
          ctaText: '立即锁定席位',
          ctaTarget: '#inquiry',
        },
      }),
      buildMod('hero', {
        dataPatch: {
          layout: 'centered',
          eyebrow: '2026年11月20日 · 广州会展中心（虚构示例）',
          headline: '2026 实体品牌增长与数字获客实战峰会',
          subheadline: '汇聚 15+ 一线操盘手与工厂品牌创始人，拆解高转化获客链路与真实落地方法论。',
          slogan: '限额 300 席 · 提前登记免费领取峰会实战资料包',
          bgImage: VISUALS.eventHero,
          textAlign: 'center',
          overlayOpacity: 0.52,
          primaryBtnText: '立即报名参会',
          primaryBtnAction: '#inquiry',
          secondaryBtnText: '查看完整议程',
          secondaryBtnAction: '#process',
        },
      }),
      buildMod('advantages', { title: '本届峰会核心看点（示例）' }),
      buildMod('customText', {
        title: '为什么值得亲临现场？',
        dataPatch: {
          heading: '拒绝空谈理论，全程展示可复用的增长工具与实战案例',
          bulletItems: ['上午场：实体品牌内容获客与高客单转化拆解', '下午场：私域承接、报价体系与客户复购闭环', '晚间沙龙：同行业主资源链接与一对一诊断'],
        },
      }),
      buildMod('process', { title: '大会全天议程时间线', dataPatch: { layout: 'timeline' } }),
      buildMod('inquiry', {
        title: '在线填写参会报名信息',
        dataPatch: { submitBtnText: '生成报名信息并复制给会务组' },
      }),
      buildMod('faq', { title: '参会交通与签到答疑' }),
      buildMod('contact', { title: '会务组对接方式' }),
      buildMod('footer', { dataPatch: { brandName: '2026 智造增长峰会组委会（示例）' } }),
    ],
  },

  {
    id: 'franchise-join',
    name: '招商加盟模板',
    category: '产品与招商',
    tagline: '自然绿增长视觉 · 四维扶持体系 + 加盟步骤 + 区域意向登记',
    description: '面向连锁品牌招商、城市合伙人招募、源头厂商招区域代理商。',
    layoutSignature: '招商大图首屏 + 规模数据 + 四列扶持政策 + 加盟流程 + 意向登记',
    thumbnail: VISUALS.franchiseHero,
    themeId: 'nature-green',
    industryPreset: 'education-training',
    createModules: () => [
      buildMod('navbar', {
        dataPatch: {
          brandName: '青禾连锁招商（示例）',
          brandEnName: 'QINGHE PARTNER',
          links: [
            { id: uid('n'), label: '品牌优势', target: '#advantages' },
            { id: uid('n'), label: '四大扶持', target: '#services' },
            { id: uid('n'), label: '加盟流程', target: '#process' },
            { id: uid('n'), label: '申请代理', target: '#inquiry' },
          ],
          ctaText: '获取招商手册',
          ctaTarget: '#inquiry',
        },
      }),
      buildMod('hero', {
        dataPatch: {
          layout: 'bg-cover',
          eyebrow: '全国空白区域合伙人火热招募中（虚构示例）',
          headline: '整店输出 · 源头供应链直供，轻松开启区域事业',
          subheadline: '标准化选址、培训、物料与营销陪跑体系，严格执行区域保护机制，与伙伴共赢增长。',
          slogan: '欢迎预约总部实地考察 · 透明测算单店投入模型',
          bgImage: VISUALS.franchiseHero,
          overlayOpacity: 0.5,
          primaryBtnText: '领取招商政策资料',
          primaryBtnAction: '#inquiry',
          secondaryBtnText: '查看总部扶持',
          secondaryBtnAction: '#services',
        },
      }),
      buildMod('advantages', { title: '品牌规模与供应链底盘（示例）' }),
      buildMod('services', { title: '总部四大全周期扶持', dataPatch: { layout: 'grid-4' } }),
      buildMod('customText', {
        title: '合作条件与区域保护说明',
        dataPatch: {
          heading: '清晰透明的合作机制，长期共赢不赚快钱',
          bulletItems: ['严格区县独家保护，杜绝内部恶性竞争', '总部直供核心产品，保障合理利润空间', '开业督导驻店支持 + 持续营销素材更新'],
        },
      }),
      buildMod('process', { title: '城市合伙人签约流程', dataPatch: { layout: 'horizontal' } }),
      buildMod('testimonials', { title: '合作门店伙伴分享（演示）' }),
      buildMod('inquiry', { title: '查询意向城市空白名额' }),
      buildMod('contact', { title: '招商总监直线对接' }),
      buildMod('footer', { dataPatch: { brandName: '青禾品牌招商中心（示例）' } }),
    ],
  },
];

export const INDUSTRY_PRESETS: IndustryPreset[] = [
  {
    id: 'personal-card',
    name: '个人名片',
    category: '个人品牌',
    templateId: 'personal-vcard',
    themeId: 'deep-ocean',
    defaultBrand: '张明 · 业务顾问',
    defaultTagline: '专注为客户提供高性价比方案与靠谱交付',
    defaultSummary: '多年行业实战经验，支持微信快速沟通与资料发送，欢迎随时联系交流合作。',
    defaultServices: ['1对1方案咨询', '专属资源对接', '全程项目跟进'],
    enableQuoteCalculator: false,
  },
  {
    id: 'windows-factory',
    name: '门窗工厂',
    category: '制造与建材',
    templateId: 'windows-doors',
    themeId: 'business-blue',
    defaultBrand: '佛山粤盾系统门窗（示例）',
    defaultTagline: '隔音防台风 · 断桥铝系统门窗源头厂直供',
    defaultSummary: '自有现代化门窗加工基地，主营断桥平开窗、极窄推拉门与阳光房，支持全国发货。',
    defaultServices: ['系统断桥平开窗', '极窄全景推拉门', '别墅隔热阳光房'],
    enableQuoteCalculator: true,
  },
  {
    id: 'whole-house',
    name: '全屋定制',
    category: '制造与建材',
    templateId: 'whole-house',
    themeId: 'warm-brand',
    defaultBrand: '木语全屋定制工厂（示例）',
    defaultTagline: 'ENF 环保板材 · 衣柜橱柜一体化量尺定制',
    defaultSummary: '源头板式与实木定制工厂，提供免费出图、透明投影报价及专业安装售后。',
    defaultServices: ['卧室一门到顶衣柜', '整体橱柜中岛定制', '客餐厅护墙满墙柜'],
    enableQuoteCalculator: true,
  },
  {
    id: 'building-materials',
    name: '建筑材料',
    category: '制造与建材',
    templateId: 'factory-mfg',
    themeId: 'industrial-gray',
    defaultBrand: '磐石新型建材供应（示例）',
    defaultTagline: '工程直采 · 国标认证环保建材源头直发',
    defaultSummary: '常备常规型号现货，承接工装与家装批量采购，提供完整检测报告与物流保障。',
    defaultServices: ['工程大宗集采供应', '非标规格来图加工', '全国专线物流直达'],
    enableQuoteCalculator: true,
  },
  {
    id: 'furniture-sales',
    name: '家具销售',
    category: '产品与招商',
    templateId: 'product-showcase',
    themeId: 'warm-brand',
    defaultBrand: '简筑家居美学馆（示例）',
    defaultTagline: '实木与意式极简成品家具 · 源头展厅直选',
    defaultSummary: '严选优质真皮、科技布与北美白蜡木原料，支持颜色尺寸微调与全国送装。',
    defaultServices: ['客厅沙发茶几套系', '餐厅实木餐桌椅', '民宿酒店批量配货'],
    enableQuoteCalculator: false,
  },
  {
    id: 'interior-design',
    name: '室内设计',
    category: '作品集',
    templateId: 'designer-portfolio',
    themeId: 'minimal-bw',
    defaultBrand: '林语室内设计事务所（示例）',
    defaultTagline: '私宅全案与商业空间设计 · 1:1 实景还原落地',
    defaultSummary: '专注现代极简、侘寂与中古风空间策划，涵盖平面优化、施工图深化与软装全案。',
    defaultServices: ['私宅全案空间设计', '商业展厅店铺设计', '旧房翻新与软装搭配'],
    enableQuoteCalculator: false,
  },
  {
    id: 'photography',
    name: '摄影服务',
    category: '作品集',
    templateId: 'photographer-portfolio',
    themeId: 'luxury-black-gold',
    defaultBrand: '拾光商业摄影工作室（示例）',
    defaultTagline: '建筑空间 · 产品静物 · 品牌形象大片拍摄',
    defaultSummary: '专业影棚与外拍灯光团队，为企业、设计师及电商品牌提供高质感商业视觉素材。',
    defaultServices: ['空间与样板间摄影', '产品精修白底/场景图', '个人与团队形象照'],
    enableQuoteCalculator: false,
  },
  {
    id: 'education-training',
    name: '教育培训',
    category: '产品与招商',
    templateId: 'franchise-join',
    themeId: 'business-blue',
    defaultBrand: '启智职业技能研习社（示例）',
    defaultTagline: '实战导向小班教学 · 助你掌握核心实用技能',
    defaultSummary: '聚焦实战案例教学与课后答疑辅导，支持试听体验与定制化企业内训。',
    defaultServices: ['线上/线下实战训练营', '1对1作品辅导点评', '企业团队定制内训'],
    enableQuoteCalculator: false,
  },
  {
    id: 'creator-media',
    name: '自媒体博主',
    category: '个人品牌',
    templateId: 'personal-vcard',
    themeId: 'tech-indigo',
    defaultBrand: '阿川的数码与效率实验室（示例）',
    defaultTagline: '全网内容创作者 · 商业合作与品牌测评主页',
    defaultSummary: '专注工具测评、效率方法与好物分享，欢迎品牌方洽谈内容共创、团购与顾问合作。',
    defaultServices: ['深度图文/视频评测', '品牌联名专题共创', '内容增长顾问咨询'],
    enableQuoteCalculator: false,
  },
  {
    id: 'event-promo',
    name: '活动宣传',
    category: '活动推广',
    templateId: 'event-promo',
    themeId: 'creative-orange',
    defaultBrand: '2026 行业创新开放日（示例）',
    defaultTagline: '限时预约席位 · 与行业大咖面对面交流',
    defaultSummary: '涵盖主题分享、产品体验与资源对接环节，填写报名表即可快速锁定入场资格。',
    defaultServices: ['主旨干货主题分享', '现场新品沉浸体验', '优质同行资源社交'],
    enableQuoteCalculator: false,
  },
  {
    id: 'local-service',
    name: '本地生活服务',
    category: '企业官网',
    templateId: 'business-corp',
    themeId: 'nature-green',
    defaultBrand: '安居本地品质服务（示例）',
    defaultTagline: '同城快速上门 · 收费透明 · 售后有保障',
    defaultSummary: '服务本地家庭与商铺客户，明码标价无隐性套路，微信预约即可安排专业技师上门。',
    defaultServices: ['家庭深度保洁养护', '家电清洗与检修维护', '企业商铺周期包年服务'],
    enableQuoteCalculator: false,
  },
  {
    id: 'foreign-trade',
    name: '外贸企业',
    category: '企业官网',
    templateId: 'luxury-brand',
    themeId: 'deep-ocean',
    defaultBrand: 'NOVA EXPORT CO., LTD（示例）',
    defaultTagline: 'OEM / ODM Direct Manufacturer · Worldwide Shipping',
    defaultSummary: 'Factory-direct export supplier offering flexible MOQ, strict QC inspection, and fast sample turnaround.',
    defaultServices: ['OEM / ODM Private Label', 'Strict Quality Inspection', 'Global Sea & Air Logistics'],
    enableQuoteCalculator: false,
  },
];

export function getTemplateById(templateId: string): TemplateDefinition {
  return TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];
}

export function createProjectFromTemplate(
  templateId: string,
  customName?: string,
  isDemo = false
): SiteProject {
  const tpl = getTemplateById(templateId);
  const now = Date.now();
  const projectName = customName?.trim() || `${tpl.name}项目`;
  const theme = getPresetTheme(tpl.themeId);
  const modules = tpl.createModules();

  return {
    id: uid('proj'),
    schemaVersion: SCHEMA_VERSION,
    name: projectName,
    description: tpl.description,
    templateId: tpl.id,
    industryPreset: tpl.industryPreset,
    coverImage: tpl.thumbnail,
    isDemo,
    createdAt: now,
    updatedAt: now,
    theme,
    modules,
    exportSettings: {
      fileName: 'index.html',
      siteTitle: projectName,
      siteDescription: tpl.description,
      siteKeywords: `${tpl.category},产品展示,在线咨询`,
      shareTitle: projectName,
      shareDescription: tpl.tagline,
      brandName: projectName,
      showFooter: true,
      minifyCode: false,
      keepComments: true,
      imageQuality: 0.85,
    },
  };
}

/**
 * Smart template switch: preserves user's brand name, copy, images, products, cases, and contact info
 * while applying the target template's theme, layout variants, and structure unless resetContent is true.
 */
export function applyTemplateToProject(
  current: SiteProject,
  targetTemplateId: string,
  resetContent = false
): SiteProject {
  const tpl = getTemplateById(targetTemplateId);
  const newTheme = getPresetTheme(tpl.themeId);
  const freshModules = tpl.createModules();

  if (resetContent) {
    return {
      ...deepClone(current),
      templateId: tpl.id,
      industryPreset: tpl.industryPreset,
      coverImage: tpl.thumbnail,
      theme: newTheme,
      modules: freshModules,
      updatedAt: Date.now(),
    };
  }

  const byType = new Map<SiteModule['type'], SiteModule>();
  for (const m of current.modules) {
    if (!byType.has(m.type)) {
      byType.set(m.type, m);
    }
  }

  const mergedModules = freshModules.map((fresh) => {
    const prev = byType.get(fresh.type);
    if (!prev) return fresh;

    const merged = deepClone(fresh);
    merged.visible = prev.visible;
    if (prev.title) merged.title = prev.title;
    if (prev.subtitle !== undefined) merged.subtitle = prev.subtitle;

    switch (merged.type) {
      case 'navbar': {
        const p = prev as Extract<SiteModule, { type: 'navbar' }>;
        merged.data.brandName = p.data.brandName || merged.data.brandName;
        merged.data.brandEnName = p.data.brandEnName || merged.data.brandEnName;
        merged.data.logoUrl = p.data.logoUrl || merged.data.logoUrl;
        merged.data.ctaText = p.data.ctaText || merged.data.ctaText;
        break;
      }
      case 'hero': {
        const p = prev as Extract<SiteModule, { type: 'hero' }>;
        // Keep new template's layout signature, preserve user's headlines & uploaded image
        merged.data.headline = p.data.headline || merged.data.headline;
        merged.data.subheadline = p.data.subheadline || merged.data.subheadline;
        merged.data.slogan = p.data.slogan || merged.data.slogan;
        merged.data.primaryBtnText = p.data.primaryBtnText || merged.data.primaryBtnText;
        merged.data.secondaryBtnText = p.data.secondaryBtnText || merged.data.secondaryBtnText;
        if (p.data.bgImage && !p.data.bgImage.startsWith('data:image/svg+xml')) {
          merged.data.bgImage = p.data.bgImage;
        }
        break;
      }
      case 'about': {
        const p = prev as Extract<SiteModule, { type: 'about' }>;
        merged.data = deepClone(p.data);
        break;
      }
      case 'services': {
        const p = prev as Extract<SiteModule, { type: 'services' }>;
        // Keep new layout, preserve user's service items
        merged.data.items = deepClone(p.data.items);
        break;
      }
      case 'products': {
        const p = prev as Extract<SiteModule, { type: 'products' }>;
        merged.data.items = deepClone(p.data.items);
        break;
      }
      case 'gallery': {
        const p = prev as Extract<SiteModule, { type: 'gallery' }>;
        merged.data.items = deepClone(p.data.items);
        break;
      }
      case 'cases': {
        const p = prev as Extract<SiteModule, { type: 'cases' }>;
        merged.data = deepClone(p.data);
        break;
      }
      case 'advantages': {
        const p = prev as Extract<SiteModule, { type: 'advantages' }>;
        merged.data = deepClone(p.data);
        break;
      }
      case 'contact': {
        const p = prev as Extract<SiteModule, { type: 'contact' }>;
        merged.data = deepClone(p.data);
        break;
      }
      case 'inquiry': {
        const p = prev as Extract<SiteModule, { type: 'inquiry' }>;
        merged.data = deepClone(p.data);
        break;
      }
      case 'quote': {
        const p = prev as Extract<SiteModule, { type: 'quote' }>;
        merged.data = deepClone(p.data);
        break;
      }
      case 'faq': {
        const p = prev as Extract<SiteModule, { type: 'faq' }>;
        merged.data = deepClone(p.data);
        break;
      }
      case 'footer': {
        const p = prev as Extract<SiteModule, { type: 'footer' }>;
        merged.data = deepClone(p.data);
        break;
      }
      default:
        break;
    }
    return merged;
  });

  // Keep any quote module if user already configured one even if new template didn't include it
  const hadQuote = byType.get('quote');
  if (hadQuote && !mergedModules.some((m) => m.type === 'quote')) {
    const contactIdx = mergedModules.findIndex((m) => m.type === 'contact');
    const insertIdx = contactIdx >= 0 ? contactIdx : mergedModules.length - 1;
    mergedModules.splice(insertIdx, 0, deepClone(hadQuote));
  }

  return {
    ...deepClone(current),
    templateId: tpl.id,
    industryPreset: tpl.industryPreset,
    coverImage: tpl.thumbnail,
    theme: newTheme,
    modules: mergedModules,
    updatedAt: Date.now(),
  };
}
