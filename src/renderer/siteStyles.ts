import type { ShadowStrength, ThemeConfig } from '../types/site';
import { sanitizeCssColor } from '../utils/security';

function shadowCss(strength: ShadowStrength): string {
  switch (strength) {
    case 'none':
      return 'none';
    case 'medium':
      return '0 10px 28px -6px rgba(15, 23, 42, 0.12), 0 4px 10px -4px rgba(15, 23, 42, 0.06)';
    case 'strong':
      return '0 20px 44px -10px rgba(2, 6, 23, 0.28), 0 8px 18px -6px rgba(2, 6, 23, 0.14)';
    case 'soft':
    default:
      return '0 4px 18px -2px rgba(15, 23, 42, 0.07), 0 2px 6px -1px rgba(15, 23, 42, 0.04)';
  }
}

function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6 && clean.length !== 3) return false;
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.45;
}

export function buildSiteCss(theme: ThemeConfig, isPreview: boolean): string {
  const primary = sanitizeCssColor(theme.primaryColor, '#2563EB');
  const secondary = sanitizeCssColor(theme.secondaryColor, '#0F172A');
  const accent = sanitizeCssColor(theme.accentColor, '#0EA5E9');
  const pageBg = sanitizeCssColor(theme.pageBg, '#F8FAFC');
  const sectionBg = sanitizeCssColor(theme.sectionBg, '#FFFFFF');
  const heading = sanitizeCssColor(theme.headingColor, '#0F172A');
  const body = sanitizeCssColor(theme.bodyColor, '#475569');
  const btnBg = sanitizeCssColor(theme.buttonColor, primary);
  const btnText = sanitizeCssColor(theme.buttonTextColor, '#FFFFFF');
  const darkPage = isDarkHex(pageBg);
  const borderCol = darkPage ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.09)';
  const subtleBg = darkPage ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.035)';
  const inputBg = darkPage ? 'rgba(255,255,255,0.07)' : '#FFFFFF';
  const shadow = shadowCss(theme.shadowStrength);
  const btnRadius = Math.max(0, Math.min(40, Number(theme.buttonRadius) || 10));
  const cardRadius = Math.max(0, Math.min(36, Number(theme.cardRadius) || 14));
  const spacing = Math.max(32, Math.min(130, Number(theme.sectionSpacing) || 72));
  const maxWidth = Math.max(880, Math.min(1440, Number(theme.maxWidth) || 1180));
  const bodySize = Math.max(13, Math.min(20, Number(theme.bodySize) || 15));
  const hScale = Math.max(0.8, Math.min(1.4, Number(theme.headingScale) || 1));

  return `
:root {
  --site-primary: ${primary};
  --site-secondary: ${secondary};
  --site-accent: ${accent};
  --site-page-bg: ${pageBg};
  --site-section-bg: ${sectionBg};
  --site-heading: ${heading};
  --site-body: ${body};
  --site-btn-bg: ${btnBg};
  --site-btn-text: ${btnText};
  --site-border: ${borderCol};
  --site-subtle: ${subtleBg};
  --site-input-bg: ${inputBg};
  --site-shadow: ${shadow};
  --site-btn-radius: ${btnRadius}px;
  --site-card-radius: ${cardRadius}px;
  --site-spacing: ${spacing}px;
  --site-max-w: ${maxWidth}px;
  --site-font: ${theme.fontFamily};
  --site-body-size: ${bodySize}px;
  --site-h-scale: ${hScale};
}
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  font-family: var(--site-font);
  font-size: var(--site-body-size);
  line-height: 1.68;
  color: var(--site-body);
  background: var(--site-page-bg);
  overflow-x: hidden;
  word-break: break-word;
}
img { max-width: 100%; height: auto; display: block; }
a { color: var(--site-primary); text-decoration: none; }
a:hover { opacity: 0.88; }
h1, h2, h3, h4 { color: var(--site-heading); margin: 0 0 0.5em; line-height: 1.25; font-weight: 700; letter-spacing: -0.015em; }
.s-container { width: 100%; max-width: var(--site-max-w); margin: 0 auto; padding: 0 20px; }
.s-section { padding: var(--site-spacing) 0; position: relative; }
.s-section-head { margin-bottom: 34px; max-width: 720px; }
.s-section-head.is-center { margin-left: auto; margin-right: auto; text-align: center; }
.s-section-title { font-size: calc(28px * var(--site-h-scale)); margin-bottom: 10px; }
.s-section-sub { font-size: 15px; opacity: 0.85; margin: 0; }
.s-badge {
  display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px;
  border-radius: 999px; font-size: 12px; font-weight: 600;
  background: color-mix(in srgb, var(--site-primary) 13%, transparent);
  color: var(--site-primary); margin-bottom: 12px;
}
.s-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  padding: 11px 22px; border-radius: var(--site-btn-radius);
  font-size: 15px; font-weight: 600; cursor: pointer; border: 1px solid transparent;
  transition: transform 0.16s ease, box-shadow 0.16s ease, opacity 0.16s ease;
  text-decoration: none; line-height: 1.3; font-family: inherit;
}
.s-btn:active { transform: translateY(1px); }
.s-btn-primary { background: var(--site-btn-bg); color: var(--site-btn-text); box-shadow: 0 4px 14px color-mix(in srgb, var(--site-btn-bg) 28%, transparent); }
.s-btn-primary:hover { opacity: 0.94; transform: translateY(-1px); }
.s-btn-outline { background: transparent; color: var(--site-heading); border-color: var(--site-border); }
.s-btn-outline:hover { border-color: var(--site-primary); color: var(--site-primary); }
.s-btn-ghost-light { background: rgba(255,255,255,0.14); color: #fff; border-color: rgba(255,255,255,0.34); backdrop-filter: blur(8px); }
.s-btn-ghost-light:hover { background: rgba(255,255,255,0.22); }
.s-btn-sm { padding: 8px 14px; font-size: 13px; }
.s-card {
  background: var(--site-section-bg); border: 1px solid var(--site-border);
  border-radius: var(--site-card-radius); box-shadow: var(--site-shadow);
  overflow: hidden; transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.s-card-pad { padding: 22px; }
.s-notice {
  padding: 10px 14px; border-radius: 10px; font-size: 13px;
  background: var(--site-subtle); border: 1px dashed var(--site-border);
  margin-bottom: 20px; display: flex; align-items: center; gap: 8px;
}

/* Navbar */
.s-nav { width: 100%; border-bottom: 1px solid var(--site-border); z-index: 40; backdrop-filter: blur(12px); }
.s-nav.is-sticky { position: sticky; top: 0; }
.s-nav-inner { display: flex; align-items: center; justify-content: space-between; min-height: 66px; gap: 16px; }
.s-brand { display: flex; align-items: center; gap: 10px; color: var(--site-heading); font-weight: 700; min-width: 0; }
.s-brand-logo { height: 34px; width: auto; max-width: 120px; object-fit: contain; border-radius: 6px; }
.s-brand-name { font-size: 17px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.s-brand-en { font-size: 11px; opacity: 0.65; letter-spacing: 0.08em; display: block; line-height: 1.1; }
.s-nav-links { display: flex; align-items: center; gap: 22px; }
.s-nav-links a { font-size: 14px; font-weight: 500; color: inherit; opacity: 0.85; white-space: nowrap; }
.s-nav-links a:hover { opacity: 1; color: var(--site-primary); }
.s-nav-toggle { display: none; background: transparent; border: 1px solid var(--site-border); color: inherit; border-radius: 8px; padding: 7px 10px; cursor: pointer; font-size: 16px; }
.s-nav-drawer { display: none; padding: 12px 20px 18px; border-top: 1px solid var(--site-border); flex-direction: column; gap: 10px; }
.s-nav-drawer.is-open { display: flex; }

/* Hero */
.s-hero { position: relative; overflow: hidden; }
.s-hero-cover { min-height: 500px; display: flex; align-items: center; padding: 84px 0; color: #FFFFFF; background-size: cover; background-position: center; }
.s-hero-cover.is-fullscreen { min-height: min(86vh, 760px); }
.s-hero-overlay { position: absolute; inset: 0; pointer-events: none; }
.s-hero-content { position: relative; z-index: 2; max-width: 720px; }
.s-hero-content.align-center { margin: 0 auto; text-align: center; }
.s-hero-content.align-right { margin-left: auto; text-align: right; }
.s-hero-title { font-size: calc(40px * var(--site-h-scale)); line-height: 1.18; margin-bottom: 16px; }
.s-hero-cover .s-hero-title, .s-hero-cover .s-hero-sub, .s-hero-cover .s-hero-slogan,
.s-hero-carousel .s-hero-title, .s-hero-carousel .s-hero-sub, .s-hero-carousel .s-hero-slogan { color: #FFFFFF; }
.s-hero-sub { font-size: 17px; opacity: 0.92; margin: 0 0 12px; }
.s-hero-slogan { font-size: 13px; opacity: 0.78; margin: 0 0 26px; }
.s-hero-actions { display: flex; flex-wrap: wrap; gap: 12px; }
.s-hero-content.align-center .s-hero-actions { justify-content: center; }
.s-hero-content.align-right .s-hero-actions { justify-content: flex-end; }
.s-hero-split { padding: 64px 0; }
.s-hero-split-grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 40px; align-items: center; }
.s-hero-split-media { border-radius: calc(var(--site-card-radius) + 4px); overflow: hidden; box-shadow: var(--site-shadow); aspect-ratio: 4 / 3; background: var(--site-subtle); }
.s-hero-split-media img { width: 100%; height: 100%; object-fit: cover; }
.s-hero-carousel { position: relative; min-height: 520px; color: #FFFFFF; overflow: hidden; }
.s-hero-carousel .s-container { padding-left: 68px; padding-right: 68px; }
.s-hero-slide { position: absolute; inset: 0; opacity: 0; pointer-events: none; transition: opacity 0.45s ease; display: flex; align-items: center; padding: 80px 0; background-size: cover; background-position: center; }
.s-hero-slide.is-active { opacity: 1; pointer-events: auto; position: relative; min-height: 520px; }
.s-carousel-dots { position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); display: flex; gap: 8px; z-index: 5; }
.s-carousel-dot { width: 10px; height: 10px; border-radius: 999px; border: none; background: rgba(255,255,255,0.45); cursor: pointer; padding: 0; }
.s-carousel-dot.is-active { width: 26px; background: #FFFFFF; }
.s-carousel-arrow { position: absolute; top: 50%; transform: translateY(-50%); z-index: 5; width: 40px; height: 40px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.3); background: rgba(15,23,42,0.45); color: #fff; cursor: pointer; font-size: 18px; display: flex; align-items: center; justify-content: center; }
.s-carousel-prev { left: 16px; }
.s-carousel-next { right: 16px; }

/* About */
.s-about-grid { display: grid; grid-template-columns: 0.95fr 1.05fr; gap: 40px; align-items: center; }
.s-about-img { border-radius: var(--site-card-radius); overflow: hidden; box-shadow: var(--site-shadow); aspect-ratio: 4/3; background: var(--site-subtle); }
.s-about-img img { width: 100%; height: 100%; object-fit: cover; }
.s-meta-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 18px; }
.s-chip { padding: 5px 12px; border-radius: 999px; font-size: 12px; background: var(--site-subtle); border: 1px solid var(--site-border); }
.s-check-list { list-style: none; padding: 0; margin: 16px 0 0; display: grid; gap: 8px; }
.s-check-list li { display: flex; align-items: flex-start; gap: 8px; }
.s-check-dot { color: var(--site-primary); font-weight: 700; }

/* Grids */
.s-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; }
.s-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }
.s-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
.s-hscroll { display: flex; gap: 18px; overflow-x: auto; padding-bottom: 10px; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; }
.s-hscroll > * { flex: 0 0 310px; scroll-snap-align: start; }

/* Services */
.s-srv-img { aspect-ratio: 16/10; overflow: hidden; background: var(--site-subtle); }
.s-srv-img img { width: 100%; height: 100%; object-fit: cover; }
.s-srv-list-item { display: grid; grid-template-columns: 280px 1fr; gap: 24px; align-items: center; }
.s-icon-box { width: 46px; height: 46px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; background: color-mix(in srgb, var(--site-primary) 12%, transparent); color: var(--site-primary); font-weight: 700; font-size: 18px; margin-bottom: 14px; }

/* Advantages / Stats */
.s-stat-val { font-size: calc(34px * var(--site-h-scale)); font-weight: 800; color: var(--site-primary); line-height: 1.1; }
.s-stat-unit { font-size: 14px; font-weight: 600; margin-left: 4px; opacity: 0.8; }

/* Products */
.s-prod-toolbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px; margin-bottom: 24px; }
.s-cat-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
.s-cat-btn { padding: 7px 14px; border-radius: 999px; border: 1px solid var(--site-border); background: var(--site-section-bg); color: var(--site-body); cursor: pointer; font-size: 13px; font-weight: 500; font-family: inherit; }
.s-cat-btn.is-active { background: var(--site-primary); color: #FFFFFF; border-color: var(--site-primary); }
.s-search-input { padding: 9px 14px; border-radius: 10px; border: 1px solid var(--site-border); background: var(--site-input-bg); color: var(--site-heading); font-size: 14px; min-width: 220px; font-family: inherit; }
.s-prod-card { cursor: pointer; display: flex; flex-direction: column; }
.s-prod-card:hover { transform: translateY(-3px); }
.s-prod-thumb { aspect-ratio: 4/3; overflow: hidden; background: var(--site-subtle); position: relative; }
.s-prod-thumb img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.35s ease; }
.s-prod-card:hover .s-prod-thumb img { transform: scale(1.04); }
.s-prod-cat-tag { position: absolute; top: 12px; left: 12px; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; background: rgba(15,23,42,0.72); color: #fff; }
.s-prod-price { font-size: 17px; font-weight: 700; color: var(--site-primary); margin: 8px 0; }
.s-prod-list-row { display: grid; grid-template-columns: 260px 1fr; }

/* Gallery */
.s-masonry { column-count: 3; column-gap: 18px; }
.s-masonry-item { break-inside: avoid; margin-bottom: 18px; cursor: pointer; }
.s-gallery-tile { position: relative; cursor: pointer; overflow: hidden; border-radius: var(--site-card-radius); border: 1px solid var(--site-border); background: var(--site-section-bg); }
.s-gallery-tile img { width: 100%; height: 100%; object-fit: cover; display: block; }
.s-gallery-9 img { aspect-ratio: 1/1; }
.s-gallery-cap { padding: 10px 14px; font-size: 13px; }
.s-gallery-cap strong { display: block; color: var(--site-heading); font-size: 14px; }

/* Process */
.s-steps-horiz { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 16px; }
.s-step-num { width: 36px; height: 36px; border-radius: 999px; background: var(--site-primary); color: #fff; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px; font-size: 14px; }
.s-timeline { border-left: 2px solid color-mix(in srgb, var(--site-primary) 35%, transparent); margin-left: 16px; padding-left: 26px; display: grid; gap: 20px; }
.s-timeline-item { position: relative; }
.s-timeline-dot { position: absolute; left: -35px; top: 18px; width: 16px; height: 16px; border-radius: 999px; background: var(--site-primary); border: 3px solid var(--site-page-bg); }

/* FAQ */
.s-faq-list { display: grid; gap: 12px; max-width: 860px; margin: 0 auto; }
.s-faq-item { border: 1px solid var(--site-border); border-radius: var(--site-card-radius); background: var(--site-section-bg); overflow: hidden; }
.s-faq-q { width: 100%; text-align: left; background: transparent; border: none; padding: 18px 20px; font-size: 15px; font-weight: 600; color: var(--site-heading); cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 12px; font-family: inherit; }
.s-faq-a { display: none; padding: 0 20px 18px; font-size: 14px; border-top: 1px solid var(--site-border); padding-top: 14px; }
.s-faq-item.is-open .s-faq-a { display: block; }
.s-faq-icon { transition: transform 0.2s ease; font-size: 18px; color: var(--site-primary); }
.s-faq-item.is-open .s-faq-icon { transform: rotate(45deg); }

/* Quote Calculator */
.s-quote-grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 24px; align-items: start; }
.s-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.s-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.s-field label { font-size: 13px; font-weight: 600; color: var(--site-heading); }
.s-input, .s-select, .s-textarea {
  width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--site-border);
  background: var(--site-input-bg); color: var(--site-heading); font-size: 14px; font-family: inherit;
}
.s-textarea { min-height: 92px; resize: vertical; }
.s-quote-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed var(--site-border); font-size: 14px; }
.s-quote-total { font-size: 28px; font-weight: 800; color: var(--site-primary); }
.s-disclaimer { margin-top: 12px; padding: 10px 12px; border-radius: 8px; font-size: 12px; background: var(--site-subtle); color: var(--site-body); }

/* Contact */
.s-contact-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 24px; align-items: stretch; }
.s-contact-item { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--site-border); flex-wrap: wrap; }
.s-contact-qr { text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; }
.s-contact-qr img { width: 190px; height: 190px; object-fit: contain; border-radius: 12px; border: 1px solid var(--site-border); background: #fff; padding: 8px; cursor: pointer; }

/* Inquiry result box */
.s-result-box { margin-top: 16px; padding: 16px; border-radius: 12px; border: 1px solid var(--site-primary); background: color-mix(in srgb, var(--site-primary) 6%, var(--site-section-bg)); }
.s-result-pre { white-space: pre-wrap; font-family: inherit; font-size: 13px; margin: 10px 0; padding: 12px; border-radius: 8px; background: var(--site-section-bg); border: 1px solid var(--site-border); user-select: all; }

/* Modal & Lightbox & Toast */
.s-modal-backdrop { position: fixed; inset: 0; background: rgba(2, 6, 23, 0.72); z-index: 1000; display: none; align-items: center; justify-content: center; padding: 18px; backdrop-filter: blur(4px); }
.s-modal-backdrop.is-open { display: flex; }
.s-modal { background: var(--site-section-bg); color: var(--site-body); border-radius: 16px; max-width: 760px; width: 100%; max-height: 90vh; overflow-y: auto; border: 1px solid var(--site-border); box-shadow: 0 24px 60px rgba(0,0,0,0.35); position: relative; }
.s-modal-close { position: sticky; top: 12px; float: right; margin: 12px 12px 0 0; width: 34px; height: 34px; border-radius: 999px; border: 1px solid var(--site-border); background: var(--site-section-bg); color: var(--site-heading); cursor: pointer; font-size: 18px; z-index: 4; }
.s-lightbox-img { max-width: 92vw; max-height: 78vh; border-radius: 12px; object-fit: contain; }
.s-toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%) translateY(20px); background: #0F172A; color: #FFFFFF; padding: 10px 18px; border-radius: 999px; font-size: 13px; font-weight: 500; opacity: 0; pointer-events: none; transition: all 0.25s ease; z-index: 2000; box-shadow: 0 10px 28px rgba(0,0,0,0.28); max-width: 90vw; text-align: center; }
.s-toast.is-show { opacity: 1; transform: translateX(-50%) translateY(0); }

/* Footer */
.s-footer { padding: 44px 0; border-top: 1px solid var(--site-border); background: var(--site-section-bg); font-size: 13px; }
.s-footer-inner { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }

/* Responsive */
@media (max-width: 920px) {
  .s-hero-split-grid, .s-about-grid, .s-quote-grid, .s-contact-grid, .s-srv-list-item, .s-prod-list-row { grid-template-columns: 1fr; }
  .s-grid-3, .s-grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .s-masonry { column-count: 2; }
}
@media (max-width: 640px) {
  .s-section { padding: calc(var(--site-spacing) * 0.68) 0; }
  .s-nav-links, .s-nav-cta { display: none; }
  .s-nav-toggle { display: inline-flex; }
  .s-hero-title { font-size: calc(28px * var(--site-h-scale)); }
  .s-section-title { font-size: calc(23px * var(--site-h-scale)); }
  .s-grid-2, .s-grid-3, .s-grid-4, .s-form-grid { grid-template-columns: 1fr; }
  .s-masonry { column-count: 1; }
  .s-search-input { width: 100%; min-width: 0; }
  .s-hscroll > * { flex: 0 0 82vw; }
  .s-hero-carousel .s-container { padding-left: 20px; padding-right: 20px; padding-bottom: 36px; }
  .s-carousel-arrow { top: auto; bottom: 12px; transform: none; width: 34px; height: 34px; font-size: 16px; }
}
${
  isPreview
    ? `
/* Editor preview selection overlay (stripped on HTML export) */
[data-vsb-mod] { position: relative; transition: outline 0.14s ease; }
[data-vsb-mod]:hover { outline: 2px dashed rgba(37,99,235,0.55); outline-offset: -2px; }
[data-vsb-mod].vsb-selected { outline: 2px solid #2563EB; outline-offset: -2px; }
.vsb-edit-pill {
  position: absolute; top: 8px; right: 12px; z-index: 60;
  background: #2563EB; color: #FFFFFF; font-size: 11px; font-weight: 600;
  padding: 4px 10px; border-radius: 999px; cursor: pointer; opacity: 0;
  transition: opacity 0.15s ease; box-shadow: 0 4px 12px rgba(37,99,235,0.35);
  border: none; font-family: system-ui, sans-serif;
}
[data-vsb-mod]:hover .vsb-edit-pill, [data-vsb-mod].vsb-selected .vsb-edit-pill { opacity: 1; }
`
    : ''
}
`;
}
