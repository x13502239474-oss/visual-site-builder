export const SCHEMA_VERSION = 1;

export type ModuleType =
  | 'navbar'
  | 'hero'
  | 'about'
  | 'services'
  | 'advantages'
  | 'products'
  | 'gallery'
  | 'cases'
  | 'process'
  | 'testimonials'
  | 'faq'
  | 'quote'
  | 'contact'
  | 'inquiry'
  | 'customText'
  | 'footer';

export type PreviewDevice = 'desktop' | 'tablet' | 'mobile';
export type SaveStatus = 'saved' | 'saving' | 'error' | 'unsaved';
export type CompressionMode = 'hd' | 'balanced' | 'compact';

export interface ModuleStyleOverride {
  backgroundColor?: string;
  textColor?: string;
  paddingY?: number;
  containerMaxWidth?: number;
}

export interface SiteModuleBase<T extends ModuleType = ModuleType, D = Record<string, unknown>> {
  id: string;
  type: T;
  title: string;
  subtitle?: string;
  visible: boolean;
  anchorId: string;
  styleOverride?: ModuleStyleOverride;
  data: D;
}

/* 6.1 品牌导航 */
export interface NavLinkItem {
  id: string;
  label: string;
  target: string; // e.g. #products or https://...
}
export interface NavbarData {
  brandName: string;
  brandEnName: string;
  logoUrl: string;
  links: NavLinkItem[];
  ctaText: string;
  ctaTarget: string;
  sticky: boolean;
  bgColor: string;
}

/* 6.2 首屏 Banner */
export type HeroLayout = 'bg-cover' | 'split-right' | 'centered' | 'fullscreen' | 'carousel';
export interface HeroSlide {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
}
export interface HeroData {
  layout: HeroLayout;
  eyebrow: string;
  headline: string;
  subheadline: string;
  slogan: string;
  bgImage: string;
  bgColor: string;
  overlayOpacity: number; // 0 - 0.85
  primaryBtnText: string;
  primaryBtnAction: string;
  secondaryBtnText: string;
  secondaryBtnAction: string;
  textAlign: 'left' | 'center' | 'right';
  imagePosition: 'center' | 'top' | 'bottom';
  slides: HeroSlide[];
}

/* 6.3 个人或企业简介 */
export interface AboutData {
  name: string;
  roleOrTagline: string;
  imageUrl: string;
  summary: string;
  foundedYear: string;
  city: string;
  industry: string;
  paragraphs: string[];
  richNotes: string;
  highlights: string[];
}

/* 6.4 核心业务 */
export type ServicesLayout = 'grid-3' | 'grid-4' | 'list' | 'horizontal' | 'icon-grid';
export interface ServiceItem {
  id: string;
  name: string;
  imageUrl: string;
  icon: string;
  description: string;
  advantage: string;
  scope: string;
  ctaText: string;
  ctaTarget: string;
}
export interface ServicesData {
  layout: ServicesLayout;
  items: ServiceItem[];
}

/* 6.5 核心优势 */
export interface AdvantageItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  imageUrl: string;
  metricValue: string;
  metricUnit: string;
}
export interface AdvantagesData {
  note: string;
  items: AdvantageItem[];
}

/* 6.6 产品展示 */
export type ProductsLayout = 'grid' | 'list';
export interface ProductItem {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  summary: string;
  specs: string;
  material: string;
  parameters: string;
  priceText: string;
  showPrice: boolean;
  sellingPoints: string[];
  ctaText: string;
}
export interface ProductsData {
  layout: ProductsLayout;
  enableCategoryFilter: boolean;
  enableSearch: boolean;
  inquiryTarget: string;
  items: ProductItem[];
}

/* 6.7 图片图库 */
export type GalleryLayout = 'masonry' | 'grid-9' | 'carousel' | 'horizontal';
export interface GalleryItem {
  id: string;
  imageUrl: string;
  title: string;
  caption: string;
}
export interface GalleryData {
  layout: GalleryLayout;
  items: GalleryItem[];
}

/* 6.8 案例展示 */
export interface CaseItem {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  background: string;
  description: string;
  result: string;
  date: string;
}
export interface CasesData {
  items: CaseItem[];
}

/* 6.9 服务流程 */
export type ProcessLayout = 'timeline' | 'horizontal' | 'vertical' | 'icon-steps';
export interface ProcessStep {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  icon: string;
}
export interface ProcessData {
  layout: ProcessLayout;
  steps: ProcessStep[];
}

/* 6.10 客户评价 */
export interface TestimonialItem {
  id: string;
  clientName: string;
  clientRole: string;
  avatarUrl: string;
  content: string;
  date: string;
  rating: number;
  photoUrl: string;
  isDemoData: boolean;
}
export interface TestimonialsData {
  demoNotice: string;
  items: TestimonialItem[];
}

/* 6.11 常见问题 */
export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}
export interface FaqData {
  items: FaqItem[];
}

/* 11 客户询价与报价测算 */
export type LengthUnit = 'mm' | 'cm' | 'm';
export interface QuotePresetItem {
  id: string;
  name: string;
  unitPrice: number; // 元/㎡
  accessoryPrice: number;
  processingFee: number;
  installFee: number;
  wasteRate: number; // 百分比，如 5 表示 5%
  shippingFee: number;
  minCharge: number;
}
export interface QuoteData {
  showPrice: boolean;
  defaultUnit: LengthUnit;
  defaultLength: number;
  defaultWidth: number;
  defaultQuantity: number;
  currencySymbol: string;
  disclaimer: string;
  presets: QuotePresetItem[];
}

/* 6.12 联系方式 */
export interface ContactData {
  contactPerson: string;
  wechatId: string;
  wechatQrUrl: string;
  phone: string;
  email: string;
  address: string;
  mapUrl: string;
  website: string;
  businessHours: string;
  note: string;
}

/* 6.15 留言与询价 */
export type InquiryFieldType = 'text' | 'textarea' | 'number' | 'radio' | 'checkbox' | 'select' | 'date';
export type InquirySubmitMode = 'summary' | 'mailto' | 'webhook';
export interface InquiryField {
  id: string;
  key: string;
  label: string;
  type: InquiryFieldType;
  placeholder: string;
  required: boolean;
  options: string[];
}
export interface InquiryData {
  submitMode: InquirySubmitMode;
  submitBtnText: string;
  recipientEmail: string;
  emailSubject: string;
  webhookUrl: string;
  webhookMethod: 'POST' | 'PUT';
  webhookFieldMapping: string; // JSON string or key=target per line
  webhookSuccessMessage: string;
  summaryIntro: string;
  fields: InquiryField[];
}

/* 6.14 自定义文字 */
export interface CustomTextData {
  heading: string;
  bodyHtml: string;
  bulletItems: string[];
  align: 'left' | 'center' | 'right';
  fontSize: number;
  textColor: string;
  imageUrl: string;
  linkText: string;
  linkUrl: string;
}

/* 6.13 底部页脚 */
export interface FooterData {
  brandName: string;
  copyright: string;
  contactSummary: string;
  customNote: string;
  icpNumber: string;
  showBackToTop: boolean;
}

export type SiteModule =
  | SiteModuleBase<'navbar', NavbarData>
  | SiteModuleBase<'hero', HeroData>
  | SiteModuleBase<'about', AboutData>
  | SiteModuleBase<'services', ServicesData>
  | SiteModuleBase<'advantages', AdvantagesData>
  | SiteModuleBase<'products', ProductsData>
  | SiteModuleBase<'gallery', GalleryData>
  | SiteModuleBase<'cases', CasesData>
  | SiteModuleBase<'process', ProcessData>
  | SiteModuleBase<'testimonials', TestimonialsData>
  | SiteModuleBase<'faq', FaqData>
  | SiteModuleBase<'quote', QuoteData>
  | SiteModuleBase<'contact', ContactData>
  | SiteModuleBase<'inquiry', InquiryData>
  | SiteModuleBase<'customText', CustomTextData>
  | SiteModuleBase<'footer', FooterData>;

export type ShadowStrength = 'none' | 'soft' | 'medium' | 'strong';

export interface ThemeConfig {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  pageBg: string;
  sectionBg: string;
  headingColor: string;
  bodyColor: string;
  buttonColor: string;
  buttonTextColor: string;
  buttonRadius: number;
  cardRadius: number;
  shadowStrength: ShadowStrength;
  sectionSpacing: number;
  maxWidth: number;
  fontFamily: string;
  headingScale: number; // 0.85 - 1.3
  bodySize: number; // 14 - 18
  isCustom?: boolean;
}

export interface ExportSettings {
  fileName: string;
  siteTitle: string;
  siteDescription: string;
  siteKeywords: string;
  shareTitle: string;
  shareDescription: string;
  brandName: string;
  showFooter: boolean;
  minifyCode: boolean;
  keepComments: boolean;
  imageQuality: number; // 0.5 - 0.95
}

export interface AssetItem {
  id: string;
  projectId: string;
  name: string;
  dataUrl: string;
  mimeType: string;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  compressionRatio: number;
  mode: CompressionMode;
  createdAt: number;
  order: number;
}

export interface SiteProject {
  id: string;
  schemaVersion: number;
  name: string;
  description: string;
  templateId: string;
  industryPreset: string;
  coverImage: string;
  isDemo: boolean;
  createdAt: number;
  updatedAt: number;
  theme: ThemeConfig;
  modules: SiteModule[];
  exportSettings: ExportSettings;
}

export interface ProjectBackupBundle {
  format: 'visual-site-builder-backup';
  schemaVersion: number;
  exportedAt: string;
  projects: Array<{
    project: SiteProject;
    assets: AssetItem[];
  }>;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  category: '企业官网' | '个人品牌' | '制造与建材' | '产品与招商' | '作品集' | '活动推广';
  tagline: string;
  description: string;
  layoutSignature: string;
  thumbnail: string;
  themeId: string;
  industryPreset: string;
  createModules: () => SiteModule[];
}

export interface IndustryPreset {
  id: string;
  name: string;
  category: string;
  templateId: string;
  themeId: string;
  defaultBrand: string;
  defaultTagline: string;
  defaultSummary: string;
  defaultServices: string[];
  enableQuoteCalculator: boolean;
}

export interface PreflightIssue {
  level: 'error' | 'warning' | 'info';
  code: string;
  message: string;
  moduleId?: string;
}
