import type { PreflightIssue, SiteProject } from '../types/site';
import { renderSiteHtml } from '../renderer/renderSite';
import { isValidExternalOrAnchorUrl } from '../utils/security';
import { formatBytes } from '../utils/id';

export interface ExportPackageResult {
  html: string;
  fileName: string;
  byteSize: number;
  issues: PreflightIssue[];
}

export function runExportPreflight(project: SiteProject): { issues: PreflightIssue[]; estimatedBytes: number } {
  const issues: PreflightIssue[] = [];
  const es = project.exportSettings;

  if (!es.siteTitle.trim()) {
    issues.push({ level: 'error', code: 'MISSING_TITLE', message: '缺少网站标题（请在导出设置中填写网站标题）' });
  }

  const visibleMods = project.modules.filter((m) => m.visible);
  if (visibleMods.length === 0) {
    issues.push({ level: 'error', code: 'NO_VISIBLE_MODULES', message: '当前没有任何已显示的页面模块，导出将为空白页面' });
  }

  for (const mod of visibleMods) {
    if (mod.type === 'hero') {
      if (!mod.data.headline.trim()) {
        issues.push({ level: 'warning', code: 'EMPTY_HERO', message: `「${mod.title}」缺少主标题`, moduleId: mod.id });
      }
      if (!mod.data.bgImage) {
        issues.push({ level: 'warning', code: 'MISSING_IMAGE', message: `「${mod.title}」未配置背景/展示图片`, moduleId: mod.id });
      }
      if (mod.data.primaryBtnText && !mod.data.primaryBtnAction.trim()) {
        issues.push({ level: 'warning', code: 'UNCONFIGURED_BTN', message: `「${mod.title}」主按钮未设置跳转动作`, moduleId: mod.id });
      }
      if (!isValidExternalOrAnchorUrl(mod.data.primaryBtnAction) || !isValidExternalOrAnchorUrl(mod.data.secondaryBtnAction)) {
        issues.push({ level: 'error', code: 'INVALID_LINK', message: `「${mod.title}」包含不安全或无效的按钮链接协议`, moduleId: mod.id });
      }
    }

    if (mod.type === 'products') {
      if (!mod.data.items.length) {
        issues.push({ level: 'warning', code: 'EMPTY_MODULE', message: `「${mod.title}」当前为空，没有添加任何产品`, moduleId: mod.id });
      }
      const missingImg = mod.data.items.filter((p) => !p.imageUrl);
      if (missingImg.length > 0) {
        issues.push({ level: 'warning', code: 'MISSING_IMAGE', message: `「${mod.title}」有 ${missingImg.length} 个产品缺少配图`, moduleId: mod.id });
      }
    }

    if (mod.type === 'gallery' && mod.data.items.length === 0) {
      issues.push({ level: 'warning', code: 'EMPTY_MODULE', message: `「${mod.title}」图库为空`, moduleId: mod.id });
    }

    if (mod.type === 'services' && mod.data.items.length === 0) {
      issues.push({ level: 'warning', code: 'EMPTY_MODULE', message: `「${mod.title}」未添加任何核心业务项`, moduleId: mod.id });
    }

    if (mod.type === 'contact') {
      if (!mod.data.wechatId.trim() && !mod.data.phone.trim() && !mod.data.email.trim()) {
        issues.push({ level: 'warning', code: 'EMPTY_CONTACT', message: `「${mod.title}」未填写微信号、电话或邮箱`, moduleId: mod.id });
      }
      if (mod.data.mapUrl && !isValidExternalOrAnchorUrl(mod.data.mapUrl)) {
        issues.push({ level: 'error', code: 'INVALID_LINK', message: `「${mod.title}」地图链接协议无效`, moduleId: mod.id });
      }
    }

    if (mod.type === 'inquiry') {
      if (mod.data.fields.length === 0) {
        issues.push({ level: 'warning', code: 'EMPTY_FORM', message: `「${mod.title}」未配置任何表单字段`, moduleId: mod.id });
      }
      if (mod.data.submitMode === 'mailto' && !mod.data.recipientEmail.trim()) {
        issues.push({ level: 'warning', code: 'UNCONFIGURED_FORM', message: `「${mod.title}」选择邮件咨询模式但未填写接收邮箱`, moduleId: mod.id });
      }
      if (mod.data.submitMode === 'webhook' && !/^https?:\/\//i.test(mod.data.webhookUrl.trim())) {
        issues.push({
          level: 'warning',
          code: 'UNCONFIGURED_WEBHOOK',
          message: `「${mod.title}」选择外部表单接口模式但未配置有效的 https:// 接口地址（访问者提交时会如实提示未配置）`,
          moduleId: mod.id,
        });
      }
    }

    if (mod.type === 'customText' && mod.data.linkUrl && !isValidExternalOrAnchorUrl(mod.data.linkUrl)) {
      issues.push({ level: 'error', code: 'INVALID_LINK', message: `「${mod.title}」超链接协议不安全`, moduleId: mod.id });
    }
  }

  const html = renderSiteHtml(project, {
    mode: 'export',
    minify: es.minifyCode,
    keepComments: es.keepComments,
  });

  if (/blob:http|file:\/\/\/[a-z]:/i.test(html)) {
    issues.push({
      level: 'error',
      code: 'LOCAL_OR_BLOB_URL',
      message: '检测到临时的 blob: 或本地磁盘路径图片，请在素材库重新上传以确保离线可用',
    });
  }

  const estimatedBytes = new TextEncoder().encode(html).length;
  if (estimatedBytes > 4 * 1024 * 1024) {
    issues.push({
      level: 'warning',
      code: 'LARGE_HTML',
      message: `当前预计独立 HTML 体积较大（${formatBytes(estimatedBytes)}），建议在「图片素材」中选择「平衡模式」或「小体积优先」压缩后再导出`,
    });
  } else {
    issues.push({
      level: 'info',
      code: 'SIZE_OK',
      message: `预计独立 HTML 文件大小：${formatBytes(estimatedBytes)}（纯离线单文件，零外部依赖）`,
    });
  }

  return { issues, estimatedBytes };
}

export function buildStandaloneExport(project: SiteProject): ExportPackageResult {
  const es = project.exportSettings;
  const html = renderSiteHtml(project, {
    mode: 'export',
    minify: es.minifyCode,
    keepComments: es.keepComments,
  });
  const { issues } = runExportPreflight(project);
  const rawName = (es.fileName || 'index.html').trim().replace(/[<>:"/\\|?*]+/g, '-');
  const fileName = rawName.toLowerCase().endsWith('.html') ? rawName : `${rawName}.html`;
  const byteSize = new TextEncoder().encode(html).length;

  return {
    html,
    fileName,
    byteSize,
    issues,
  };
}
