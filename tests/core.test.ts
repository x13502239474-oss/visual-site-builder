import { describe, expect, it } from 'vitest';
import { TEMPLATES, applyTemplateToProject, createProjectFromTemplate } from '../src/templates/catalog';
import { createDemoProjects } from '../src/templates/demos';
import { PRESET_THEMES } from '../src/themes/presets';
import { calculateQuote } from '../src/utils/quoteMath';
import { escapeHtml, sanitizeRichText, sanitizeUrl } from '../src/utils/security';
import { buildStandaloneExport, runExportPreflight } from '../src/exporter/exportHtml';
import { validateBackupBundle } from '../src/storage/db';
import { SCHEMA_VERSION } from '../src/types/site';

describe('Templates, Themes & Demo Projects', () => {
  it('provides at least 12 templates with genuinely distinct layout structures', () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(12);
    const signatures = new Set(TEMPLATES.map((t) => t.layoutSignature));
    expect(signatures.size).toBe(TEMPLATES.length);

    const heroLayouts = new Set(
      TEMPLATES.map((t) => {
        const mods = t.createModules();
        const hero = mods.find((m) => m.type === 'hero');
        return hero && hero.type === 'hero' ? hero.data.layout : '';
      })
    );
    expect(heroLayouts.size).toBeGreaterThanOrEqual(4);
  });

  it('provides 9 preset themes and 6 fictional demo projects', () => {
    expect(PRESET_THEMES.length).toBeGreaterThanOrEqual(9);
    const demos = createDemoProjects();
    expect(demos.length).toBeGreaterThanOrEqual(6);
    expect(demos.every((d) => d.isDemo)).toBe(true);
  });

  it('preserves brand name and contact info during smart template switch', () => {
    const project = createProjectFromTemplate('windows-doors', '测试门窗厂');
    const nav = project.modules.find((m) => m.type === 'navbar');
    const contact = project.modules.find((m) => m.type === 'contact');
    if (nav && nav.type === 'navbar') nav.data.brandName = '自定义门窗品牌';
    if (contact && contact.type === 'contact') {
      contact.data.wechatId = 'MyCustomWX_999';
      contact.data.phone = '139-1111-2222';
    }

    const switched = applyTemplateToProject(project, 'business-corp', false);
    expect(switched.templateId).toBe('business-corp');
    const nextNav = switched.modules.find((m) => m.type === 'navbar');
    const nextContact = switched.modules.find((m) => m.type === 'contact');
    expect(nextNav && nextNav.type === 'navbar' ? nextNav.data.brandName : '').toBe('自定义门窗品牌');
    expect(nextContact && nextContact.type === 'contact' ? nextContact.data.wechatId : '').toBe('MyCustomWX_999');
    expect(nextContact && nextContact.type === 'contact' ? nextContact.data.phone : '').toBe('139-1111-2222');
  });
});

describe('Security Sanitization & XSS Protection', () => {
  it('escapes HTML and blocks dangerous URL protocols', () => {
    expect(escapeHtml('<script>alert(1)</script>')).not.toContain('<script>');
    expect(sanitizeUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeUrl('  JaVaScRiPt:alert(1)')).toBe('');
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>', true)).toBe('');
    expect(sanitizeUrl('https://example.com')).toBe('https://example.com');
    expect(sanitizeUrl('#contact')).toBe('#contact');
    expect(sanitizeUrl('mailto:test@example.com')).toBe('mailto:test@example.com');
  });

  it('sanitizes controlled rich text while keeping safe formatting', () => {
    const dirty = '<p><strong>安全加粗</strong><script>evil()</script><img src=x onerror=alert(1)><a href="javascript:bad()">bad</a></p>';
    const clean = sanitizeRichText(dirty);
    expect(clean).toContain('<strong>安全加粗</strong>');
    expect(clean).not.toContain('<script>');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('javascript:');
  });
});

describe('Quote Calculator Math (mm / cm / m)', () => {
  it('accurately converts mm, cm, and m to square meters and applies costs & minCharge', () => {
    const mmRes = calculateQuote({
      length: 2000,
      width: 1500,
      unit: 'mm',
      unitPrice: 1000,
      quantity: 2,
      accessoryPrice: 200,
      processingFee: 100,
      installFee: 300,
      wasteRate: 5,
      shippingFee: 150,
      minCharge: 1000,
    });
    expect(mmRes.lengthMeters).toBe(2);
    expect(mmRes.widthMeters).toBe(1.5);
    expect(mmRes.singleAreaSqm).toBe(3);
    expect(mmRes.totalAreaSqm).toBe(6);
    expect(mmRes.materialCost).toBe(6000);
    expect(mmRes.wasteCost).toBe(300);
    expect(mmRes.accessoryCost).toBe(400);
    expect(mmRes.finalTotal).toBe(7250);
    expect(mmRes.minChargeApplied).toBe(false);

    const cmRes = calculateQuote({
      length: 50,
      width: 50,
      unit: 'cm',
      unitPrice: 400,
      quantity: 1,
      accessoryPrice: 0,
      processingFee: 0,
      installFee: 0,
      wasteRate: 0,
      shippingFee: 0,
      minCharge: 1200,
    });
    expect(cmRes.singleAreaSqm).toBe(0.25);
    expect(cmRes.materialCost).toBe(100);
    expect(cmRes.minChargeApplied).toBe(true);
    expect(cmRes.finalTotal).toBe(1200);
  });
});

describe('Standalone Offline HTML Export & Backup Validation', () => {
  it('exports completely self-contained offline HTML with zero editor or external runtime deps', () => {
    const project = createProjectFromTemplate('windows-doors', '离线验收门窗站');
    const pkg = buildStandaloneExport(project);

    expect(pkg.fileName).toBe('index.html');
    expect(pkg.html).toContain('<!doctype html>');
    expect(pkg.html).toContain('<style>');
    expect(pkg.html).toContain('<script>');
    expect(pkg.html).toContain('data:image/svg+xml');
    expect(pkg.html).toContain('以上为参考测算价格，最终报价以商家确认为准。');
    expect(pkg.html).toContain('data-copy-text=');
    expect(pkg.html).toContain('未配置第三方表单接口（未提交）');

    // Must NOT contain editor preview bridge, external scripts, CDN CSS, SW registration, or blob URLs
    expect(pkg.html).not.toContain('vsb-select-module');
    expect(pkg.html).not.toContain('vsb-edit-pill');
    expect(pkg.html).not.toContain('serviceWorker');
    expect(pkg.html).not.toMatch(/<script[^>]+src=/i);
    expect(pkg.html).not.toMatch(/<link[^>]+rel=["']stylesheet["']/i);
    expect(pkg.html).not.toContain('blob:');
  });

  it('flags missing title and unconfigured webhook in preflight check', () => {
    const project = createProjectFromTemplate('business-corp', '质检测试');
    project.exportSettings.siteTitle = '';
    const inq = project.modules.find((m) => m.type === 'inquiry');
    if (inq && inq.type === 'inquiry') {
      inq.data.submitMode = 'webhook';
      inq.data.webhookUrl = '';
    }
    const check = runExportPreflight(project);
    expect(check.issues.some((i) => i.code === 'MISSING_TITLE')).toBe(true);
    expect(check.issues.some((i) => i.code === 'UNCONFIGURED_WEBHOOK')).toBe(true);
  });

  it('validates backup JSON format strictly', () => {
    expect(validateBackupBundle({}).valid).toBe(false);
    expect(validateBackupBundle({ format: 'other' }).valid).toBe(false);
    const project = createProjectFromTemplate('personal-vcard', '名片备份');
    const validBundle = {
      format: 'visual-site-builder-backup',
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      projects: [{ project, assets: [] }],
    };
    expect(validateBackupBundle(validBundle).valid).toBe(true);
  });
});
