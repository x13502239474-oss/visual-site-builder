import type {
  SiteModule,
  SiteProject,
} from '../types/site';
import {
  escapeAttr,
  escapeHtml,
  safeJsonForScript,
  sanitizeCssColor,
  sanitizeRichText,
  sanitizeUrl,
} from '../utils/security';
import { buildSiteCss } from './siteStyles';
import { buildSiteScript } from './siteScript';

export interface RenderOptions {
  mode: 'preview' | 'export';
  selectedModuleId?: string | null;
  minify?: boolean;
  keepComments?: boolean;
}

const ICON_GLYPHS: Record<string, string> = {
  compass: '◎',
  layers: '❖',
  shield: '✦',
  award: '★',
  building: '▣',
  users: '◈',
  map: '⌖',
  message: '✉',
  file: '▤',
  truck: '▸',
  spark: '✧',
};

function iconGlyph(name: string): string {
  return ICON_GLYPHS[name] || '◆';
}

function buildSectionStyle(mod: SiteModule): string {
  const ov = mod.styleOverride;
  if (!ov) return '';
  const parts: string[] = [];
  if (ov.backgroundColor) parts.push(`background-color:${sanitizeCssColor(ov.backgroundColor, '')}`);
  if (ov.textColor) parts.push(`color:${sanitizeCssColor(ov.textColor, '')}`);
  if (typeof ov.paddingY === 'number' && ov.paddingY >= 0) {
    parts.push(`padding-top:${ov.paddingY}px;padding-bottom:${ov.paddingY}px`);
  }
  return parts.length ? ` style="${parts.join(';')}"` : '';
}

function wrapModule(mod: SiteModule, inner: string, opts: RenderOptions): string {
  const isPreview = opts.mode === 'preview';
  const anchor = mod.anchorId ? ` id="${escapeAttr(mod.anchorId)}"` : '';
  const previewAttrs = isPreview
    ? ` data-vsb-mod="${escapeAttr(mod.id)}"${opts.selectedModuleId === mod.id ? ' class="vsb-selected"' : ''}`
    : '';
  const pill = isPreview
    ? `<button type="button" class="vsb-edit-pill" data-vsb-pill="${escapeAttr(mod.id)}">编辑：${escapeHtml(mod.title)}</button>`
    : '';
  const comment = !isPreview && opts.keepComments ? `<!-- Module: ${escapeHtml(mod.type)} (${escapeHtml(mod.title)}) -->\n` : '';
  return `${comment}<div${anchor}${previewAttrs}>${pill}${inner}</div>`;
}

function renderSectionHeader(title: string, subtitle?: string, centered = false): string {
  if (!title && !subtitle) return '';
  return `<div class="s-section-head${centered ? ' is-center' : ''}">
    ${title ? `<h2 class="s-section-title">${escapeHtml(title)}</h2>` : ''}
    ${subtitle ? `<p class="s-section-sub">${escapeHtml(subtitle)}</p>` : ''}
  </div>`;
}

function renderLinkButton(text: string, href: string, cls: string): string {
  if (!text.trim()) return '';
  const safeHref = sanitizeUrl(href, false) || '#contact';
  const ext = safeHref.startsWith('http://') || safeHref.startsWith('https://')
    ? ' target="_blank" rel="noopener noreferrer"'
    : '';
  return `<a class="s-btn ${cls}" href="${escapeAttr(safeHref)}"${ext}>${escapeHtml(text)}</a>`;
}

function renderNavbar(mod: Extract<SiteModule, { type: 'navbar' }>): string {
  const d = mod.data;
  const bg = sanitizeCssColor(d.bgColor, '#FFFFFF');
  const logo = sanitizeUrl(d.logoUrl, true);
  const linksHtml = (d.links || [])
    .filter((l) => l.label.trim())
    .map((l) => {
      const href = sanitizeUrl(l.target, false) || '#';
      const ext = href.startsWith('http://') || href.startsWith('https://') ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${escapeAttr(href)}"${ext}>${escapeHtml(l.label)}</a>`;
    })
    .join('');

  const darkNav = /^#(0|1|2)/i.test(bg);
  const navTextColor = darkNav ? '#F8FAFC' : 'var(--site-heading)';

  return `<header class="s-nav${d.sticky ? ' is-sticky' : ''}" style="background:${bg};color:${navTextColor}">
    <div class="s-container s-nav-inner">
      <a class="s-brand" href="#top" style="color:${navTextColor}">
        ${logo ? `<img class="s-brand-logo" src="${escapeAttr(logo)}" alt="${escapeAttr(d.brandName)}" />` : ''}
        <span>
          <span class="s-brand-name">${escapeHtml(d.brandName)}</span>
          ${d.brandEnName ? `<span class="s-brand-en">${escapeHtml(d.brandEnName)}</span>` : ''}
        </span>
      </a>
      <nav class="s-nav-links" aria-label="主导航">${linksHtml}</nav>
      <div style="display:flex;align-items:center;gap:10px;">
        ${d.ctaText ? `<span class="s-nav-cta">${renderLinkButton(d.ctaText, d.ctaTarget, 's-btn-primary s-btn-sm')}</span>` : ''}
        <button type="button" class="s-nav-toggle" data-nav-toggle aria-label="展开菜单">☰</button>
      </div>
    </div>
    <div class="s-nav-drawer" style="background:${bg};color:${navTextColor}">
      ${linksHtml}
      ${d.ctaText ? renderLinkButton(d.ctaText, d.ctaTarget, 's-btn-primary s-btn-sm') : ''}
    </div>
  </header>`;
}

function renderHero(mod: Extract<SiteModule, { type: 'hero' }>): string {
  const d = mod.data;
  const bgImg = sanitizeUrl(d.bgImage, true);
  const bgCol = sanitizeCssColor(d.bgColor, '#0F172A');
  const op = Math.max(0, Math.min(0.85, Number(d.overlayOpacity) ?? 0.45));
  const alignCls = d.textAlign === 'center' ? ' align-center' : d.textAlign === 'right' ? ' align-right' : '';
  const imgPos = d.imagePosition === 'top' ? 'top' : d.imagePosition === 'bottom' ? 'bottom' : 'center';

  if (d.layout === 'split-right') {
    return `<section class="s-hero s-hero-split"${buildSectionStyle(mod)}>
      <div class="s-container s-hero-split-grid">
        <div class="s-hero-content${alignCls}">
          ${d.eyebrow ? `<div class="s-badge">${escapeHtml(d.eyebrow)}</div>` : ''}
          <h1 class="s-hero-title">${escapeHtml(d.headline)}</h1>
          <p class="s-hero-sub">${escapeHtml(d.subheadline)}</p>
          ${d.slogan ? `<p class="s-hero-slogan">${escapeHtml(d.slogan)}</p>` : ''}
          <div class="s-hero-actions">
            ${renderLinkButton(d.primaryBtnText, d.primaryBtnAction, 's-btn-primary')}
            ${renderLinkButton(d.secondaryBtnText, d.secondaryBtnAction, 's-btn-outline')}
          </div>
        </div>
        <div class="s-hero-split-media">
          ${bgImg ? `<img src="${escapeAttr(bgImg)}" alt="${escapeAttr(d.headline)}" style="object-position:${imgPos}" />` : ''}
        </div>
      </div>
    </section>`;
  }

  if (d.layout === 'carousel' && d.slides && d.slides.length > 0) {
    const slidesHtml = d.slides
      .map((s, i) => {
        const sImg = sanitizeUrl(s.imageUrl || d.bgImage, true);
        return `<div class="s-hero-slide${i === 0 ? ' is-active' : ''}" style="background-color:${bgCol};${sImg ? `background-image:url('${escapeAttr(sImg)}');` : ''}background-position:${imgPos}">
          <div class="s-hero-overlay" style="background:rgba(2,6,23,${op})"></div>
          <div class="s-container">
            <div class="s-hero-content${alignCls}">
              ${d.eyebrow ? `<div class="s-badge" style="background:rgba(255,255,255,0.16);color:#fff">${escapeHtml(d.eyebrow)}</div>` : ''}
              <h1 class="s-hero-title">${escapeHtml(s.title || d.headline)}</h1>
              <p class="s-hero-sub">${escapeHtml(s.subtitle || d.subheadline)}</p>
              ${d.slogan ? `<p class="s-hero-slogan">${escapeHtml(d.slogan)}</p>` : ''}
              <div class="s-hero-actions">
                ${renderLinkButton(d.primaryBtnText, d.primaryBtnAction, 's-btn-primary')}
                ${renderLinkButton(d.secondaryBtnText, d.secondaryBtnAction, 's-btn-ghost-light')}
              </div>
            </div>
          </div>
        </div>`;
      })
      .join('');

    const dots = d.slides
      .map((_, i) => `<button type="button" class="s-carousel-dot${i === 0 ? ' is-active' : ''}" aria-label="切换到第${i + 1}张"></button>`)
      .join('');

    return `<section class="s-hero s-hero-carousel" data-hero-carousel>
      ${slidesHtml}
      ${d.slides.length > 1 ? `<button type="button" class="s-carousel-arrow s-carousel-prev" aria-label="上一张">‹</button><button type="button" class="s-carousel-arrow s-carousel-next" aria-label="下一张">›</button><div class="s-carousel-dots">${dots}</div>` : ''}
    </section>`;
  }

  const isCenter = d.layout === 'centered' || d.textAlign === 'center';
  const isFull = d.layout === 'fullscreen';
  return `<section class="s-hero s-hero-cover${isFull ? ' is-fullscreen' : ''}" style="background-color:${bgCol};${bgImg ? `background-image:url('${escapeAttr(bgImg)}');` : ''}background-position:${imgPos}">
    <div class="s-hero-overlay" style="background:rgba(2,6,23,${op})"></div>
    <div class="s-container">
      <div class="s-hero-content${isCenter ? ' align-center' : alignCls}">
        ${d.eyebrow ? `<div class="s-badge" style="background:rgba(255,255,255,0.16);color:#fff">${escapeHtml(d.eyebrow)}</div>` : ''}
        <h1 class="s-hero-title">${escapeHtml(d.headline)}</h1>
        <p class="s-hero-sub">${escapeHtml(d.subheadline)}</p>
        ${d.slogan ? `<p class="s-hero-slogan">${escapeHtml(d.slogan)}</p>` : ''}
        <div class="s-hero-actions">
          ${renderLinkButton(d.primaryBtnText, d.primaryBtnAction, 's-btn-primary')}
          ${renderLinkButton(d.secondaryBtnText, d.secondaryBtnAction, 's-btn-ghost-light')}
        </div>
      </div>
    </div>
  </section>`;
}

function renderAbout(mod: Extract<SiteModule, { type: 'about' }>): string {
  const d = mod.data;
  const img = sanitizeUrl(d.imageUrl, true);
  const chips = [
    d.foundedYear ? `成立/从业：${d.foundedYear}` : '',
    d.city ? `所在城市：${d.city}` : '',
    d.industry ? `所属行业：${d.industry}` : '',
  ]
    .filter(Boolean)
    .map((c) => `<span class="s-chip">${escapeHtml(c)}</span>`)
    .join('');

  const paras = (d.paragraphs || [])
    .filter((p) => p.trim())
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('');

  const hl = (d.highlights || [])
    .filter((h) => h.trim())
    .map((h) => `<li><span class="s-check-dot">✓</span><span>${escapeHtml(h)}</span></li>`)
    .join('');

  return `<section class="s-section"${buildSectionStyle(mod)}>
    <div class="s-container">
      ${renderSectionHeader(mod.title, mod.subtitle)}
      <div class="s-about-grid">
        <div class="s-about-img">${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(d.name)}" />` : ''}</div>
        <div>
          ${d.roleOrTagline ? `<div class="s-badge">${escapeHtml(d.roleOrTagline)}</div>` : ''}
          <h3 style="font-size:24px;">${escapeHtml(d.name)}</h3>
          <div class="s-meta-chips">${chips}</div>
          <p style="font-size:16px;color:var(--site-heading);font-weight:500;">${escapeHtml(d.summary)}</p>
          ${paras}
          ${d.richNotes ? `<div class="s-notice">${sanitizeRichText(d.richNotes)}</div>` : ''}
          ${hl ? `<ul class="s-check-list">${hl}</ul>` : ''}
        </div>
      </div>
    </div>
  </section>`;
}

function renderServices(mod: Extract<SiteModule, { type: 'services' }>): string {
  const d = mod.data;
  const items = d.items || [];

  if (d.layout === 'list') {
    const rows = items
      .map((it) => {
        const img = sanitizeUrl(it.imageUrl, true);
        return `<article class="s-card s-srv-list-item">
          <div class="s-srv-img" style="height:100%">${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(it.name)}" />` : ''}</div>
          <div class="s-card-pad">
            <h3>${escapeHtml(it.name)}</h3>
            <p>${escapeHtml(it.description)}</p>
            ${it.advantage ? `<p style="font-size:13px;"><strong>核心优势：</strong>${escapeHtml(it.advantage)}</p>` : ''}
            ${it.scope ? `<p style="font-size:13px;"><strong>服务范围：</strong>${escapeHtml(it.scope)}</p>` : ''}
            ${renderLinkButton(it.ctaText, it.ctaTarget, 's-btn-outline s-btn-sm')}
          </div>
        </article>`;
      })
      .join('');
    return `<section class="s-section"${buildSectionStyle(mod)}><div class="s-container">${renderSectionHeader(mod.title, mod.subtitle)}<div style="display:grid;gap:20px;">${rows}</div></div></section>`;
  }

  const wrapCls =
    d.layout === 'grid-4'
      ? 's-grid-4'
      : d.layout === 'horizontal'
      ? 's-hscroll'
      : 's-grid-3';

  const cards = items
    .map((it) => {
      const img = sanitizeUrl(it.imageUrl, true);
      const showIconOnly = d.layout === 'icon-grid';
      return `<article class="s-card">
        ${!showIconOnly && img ? `<div class="s-srv-img"><img src="${escapeAttr(img)}" alt="${escapeAttr(it.name)}" /></div>` : ''}
        <div class="s-card-pad">
          ${showIconOnly ? `<div class="s-icon-box">${iconGlyph(it.icon)}</div>` : ''}
          <h3>${escapeHtml(it.name)}</h3>
          <p style="font-size:14px;">${escapeHtml(it.description)}</p>
          ${it.advantage ? `<p style="font-size:13px;color:var(--site-primary);margin-bottom:6px;">✦ ${escapeHtml(it.advantage)}</p>` : ''}
          ${it.scope ? `<p style="font-size:12px;opacity:0.8;margin-bottom:14px;">范围：${escapeHtml(it.scope)}</p>` : ''}
          ${renderLinkButton(it.ctaText, it.ctaTarget, 's-btn-outline s-btn-sm')}
        </div>
      </article>`;
    })
    .join('');

  return `<section class="s-section"${buildSectionStyle(mod)}><div class="s-container">${renderSectionHeader(mod.title, mod.subtitle)}<div class="${wrapCls}">${cards}</div></div></section>`;
}

function renderAdvantages(mod: Extract<SiteModule, { type: 'advantages' }>): string {
  const d = mod.data;
  const cols = (d.items || []).length === 3 ? 's-grid-3' : 's-grid-4';
  const cards = (d.items || [])
    .map((it) => {
      const img = sanitizeUrl(it.imageUrl, true);
      return `<div class="s-card s-card-pad">
        ${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(it.title)}" style="width:48px;height:48px;object-fit:cover;border-radius:10px;margin-bottom:12px;" />` : `<div class="s-icon-box">${iconGlyph(it.icon)}</div>`}
        <div class="s-stat-val">${escapeHtml(it.metricValue)}<span class="s-stat-unit">${escapeHtml(it.metricUnit)}</span></div>
        <h3 style="margin-top:10px;font-size:16px;">${escapeHtml(it.title)}</h3>
        <p style="font-size:13px;margin:0;">${escapeHtml(it.description)}</p>
      </div>`;
    })
    .join('');

  return `<section class="s-section"${buildSectionStyle(mod)}>
    <div class="s-container">
      ${renderSectionHeader(mod.title, mod.subtitle)}
      ${d.note ? `<div class="s-notice">ℹ ${escapeHtml(d.note)}</div>` : ''}
      <div class="${cols}">${cards}</div>
    </div>
  </section>`;
}

function renderProducts(mod: Extract<SiteModule, { type: 'products' }>): string {
  const d = mod.data;
  const items = d.items || [];
  const cats = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));

  const toolbar =
    d.enableCategoryFilter || d.enableSearch
      ? `<div class="s-prod-toolbar">
          <div class="s-cat-tabs">
            ${
              d.enableCategoryFilter
                ? `<button type="button" class="s-cat-btn is-active" data-cat-filter="ALL">全部 (${items.length})</button>` +
                  cats.map((c) => `<button type="button" class="s-cat-btn" data-cat-filter="${escapeAttr(c)}">${escapeHtml(c)}</button>`).join('')
                : ''
            }
          </div>
          ${d.enableSearch ? `<input type="search" class="s-search-input" data-product-search-input placeholder="搜索产品名称、规格或材质…" aria-label="搜索产品" />` : ''}
        </div>`
      : '';

  const isList = d.layout === 'list';
  const cards = items
    .map((p) => {
      const img = sanitizeUrl(p.imageUrl, true);
      const searchStr = `${p.name} ${p.category} ${p.summary} ${p.specs} ${p.material} ${p.parameters}`;
      return `<article class="s-card s-prod-card${isList ? ' s-prod-list-row' : ''}" data-product-id="${escapeAttr(p.id)}" data-product-cat="${escapeAttr(p.category)}" data-product-search="${escapeAttr(searchStr)}">
        <div class="s-prod-thumb">
          ${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(p.name)}" />` : ''}
          ${p.category ? `<span class="s-prod-cat-tag">${escapeHtml(p.category)}</span>` : ''}
        </div>
        <div class="s-card-pad" style="display:flex;flex-direction:column;flex:1;">
          <h3 style="font-size:18px;">${escapeHtml(p.name)}</h3>
          ${p.showPrice && p.priceText ? `<div class="s-prod-price">${escapeHtml(p.priceText)}</div>` : ''}
          <p style="font-size:14px;flex:1;">${escapeHtml(p.summary)}</p>
          ${p.specs ? `<div style="font-size:12px;opacity:0.8;margin-bottom:10px;">规格：${escapeHtml(p.specs)}</div>` : ''}
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto;">
            <span class="s-btn s-btn-primary s-btn-sm">${escapeHtml(p.ctaText || '查看详情与询价')}</span>
            <span style="font-size:12px;opacity:0.7;">点击查看详情 →</span>
          </div>
        </div>
      </article>`;
    })
    .join('');

  return `<section class="s-section"${buildSectionStyle(mod)}>
    <div class="s-container" data-products-root="${escapeAttr(mod.id)}">
      ${renderSectionHeader(mod.title, mod.subtitle)}
      ${toolbar}
      <div class="${isList ? '' : 's-grid-3'}" style="${isList ? 'display:grid;gap:18px;' : ''}">${cards}</div>
      <div data-products-empty style="display:none;text-align:center;padding:36px;opacity:0.7;">未找到匹配的产品，请更换筛选分类或关键词。</div>
    </div>
  </section>`;
}

function renderGallery(mod: Extract<SiteModule, { type: 'gallery' }>): string {
  const d = mod.data;
  const items = d.items || [];
  let inner = '';

  if (d.layout === 'masonry') {
    inner = `<div class="s-masonry">${items
      .map((g) => {
        const img = sanitizeUrl(g.imageUrl, true);
        return `<figure class="s-masonry-item s-gallery-tile" style="margin:0 0 18px;" data-gallery-item data-src="${escapeAttr(img)}" data-title="${escapeAttr(g.title)}" data-caption="${escapeAttr(g.caption)}">
          ${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(g.title)}" />` : ''}
          ${g.title || g.caption ? `<figcaption class="s-gallery-cap"><strong>${escapeHtml(g.title)}</strong><span>${escapeHtml(g.caption)}</span></figcaption>` : ''}
        </figure>`;
      })
      .join('')}</div>`;
  } else if (d.layout === 'horizontal' || d.layout === 'carousel') {
    inner = `<div class="s-hscroll">${items
      .map((g) => {
        const img = sanitizeUrl(g.imageUrl, true);
        return `<figure class="s-gallery-tile" style="margin:0;${d.layout === 'carousel' ? 'flex:0 0 min(78vw,680px);' : ''}" data-gallery-item data-src="${escapeAttr(img)}" data-title="${escapeAttr(g.title)}" data-caption="${escapeAttr(g.caption)}">
          ${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(g.title)}" style="aspect-ratio:16/10;" />` : ''}
          ${g.title || g.caption ? `<figcaption class="s-gallery-cap"><strong>${escapeHtml(g.title)}</strong><span>${escapeHtml(g.caption)}</span></figcaption>` : ''}
        </figure>`;
      })
      .join('')}</div>`;
  } else {
    inner = `<div class="s-grid-3 s-gallery-9">${items
      .map((g) => {
        const img = sanitizeUrl(g.imageUrl, true);
        return `<figure class="s-gallery-tile" style="margin:0;" data-gallery-item data-src="${escapeAttr(img)}" data-title="${escapeAttr(g.title)}" data-caption="${escapeAttr(g.caption)}">
          ${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(g.title)}" />` : ''}
          ${g.title || g.caption ? `<figcaption class="s-gallery-cap"><strong>${escapeHtml(g.title)}</strong><span>${escapeHtml(g.caption)}</span></figcaption>` : ''}
        </figure>`;
      })
      .join('')}</div>`;
  }

  return `<section class="s-section"${buildSectionStyle(mod)}>
    <div class="s-container" data-gallery-root="${escapeAttr(mod.id)}">
      ${renderSectionHeader(mod.title, mod.subtitle)}
      ${inner}
    </div>
  </section>`;
}

function renderCases(mod: Extract<SiteModule, { type: 'cases' }>): string {
  const cards = (mod.data.items || [])
    .map((c) => {
      const img = sanitizeUrl(c.imageUrl, true);
      return `<article class="s-card" style="cursor:pointer;" data-case-mod="${escapeAttr(mod.id)}" data-case-card="${escapeAttr(c.id)}">
        <div class="s-srv-img">${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(c.name)}" />` : ''}</div>
        <div class="s-card-pad">
          <div style="display:flex;justify-content:space-between;font-size:12px;opacity:0.75;margin-bottom:8px;">
            <span>${escapeHtml(c.category)}</span><span>${escapeHtml(c.date)}</span>
          </div>
          <h3>${escapeHtml(c.name)}</h3>
          <p style="font-size:14px;">${escapeHtml(c.description)}</p>
          ${c.result ? `<p style="font-size:13px;color:var(--site-primary);margin-bottom:0;"><strong>交付成果：</strong>${escapeHtml(c.result)}</p>` : ''}
        </div>
      </article>`;
    })
    .join('');

  return `<section class="s-section"${buildSectionStyle(mod)}>
    <div class="s-container">
      ${renderSectionHeader(mod.title, mod.subtitle)}
      <div class="s-grid-2">${cards}</div>
    </div>
  </section>`;
}

function renderProcess(mod: Extract<SiteModule, { type: 'process' }>): string {
  const d = mod.data;
  const steps = d.steps || [];
  let content = '';

  if (d.layout === 'timeline' || d.layout === 'vertical') {
    content = `<div class="s-timeline">${steps
      .map(
        (s) => `<div class="s-timeline-item s-card s-card-pad">
          <span class="s-timeline-dot"></span>
          <div style="font-size:12px;font-weight:700;color:var(--site-primary);margin-bottom:4px;">STEP ${escapeHtml(s.stepNumber)}</div>
          <h3 style="font-size:17px;">${escapeHtml(s.title)}</h3>
          <p style="margin:0;font-size:14px;">${escapeHtml(s.description)}</p>
        </div>`
      )
      .join('')}</div>`;
  } else {
    content = `<div class="s-steps-horiz">${steps
      .map(
        (s) => `<div class="s-card s-card-pad">
          ${d.layout === 'icon-steps' ? `<div class="s-icon-box">${iconGlyph(s.icon)}</div>` : `<div class="s-step-num">${escapeHtml(s.stepNumber)}</div>`}
          <h3 style="font-size:16px;">${escapeHtml(s.title)}</h3>
          <p style="margin:0;font-size:13px;">${escapeHtml(s.description)}</p>
        </div>`
      )
      .join('')}</div>`;
  }

  return `<section class="s-section"${buildSectionStyle(mod)}><div class="s-container">${renderSectionHeader(mod.title, mod.subtitle)}${content}</div></section>`;
}

function renderTestimonials(mod: Extract<SiteModule, { type: 'testimonials' }>): string {
  const d = mod.data;
  const cards = (d.items || [])
    .map((t) => {
      const av = sanitizeUrl(t.avatarUrl, true);
      const stars = '★'.repeat(Math.max(1, Math.min(5, Math.round(t.rating || 5))));
      return `<article class="s-card s-card-pad">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
          ${av ? `<img src="${escapeAttr(av)}" alt="${escapeAttr(t.clientName)}" style="width:44px;height:44px;border-radius:999px;object-fit:cover;" />` : ''}
          <div>
            <strong style="color:var(--site-heading);display:block;">${escapeHtml(t.clientName)}</strong>
            <span style="font-size:12px;opacity:0.75;">${escapeHtml(t.clientRole)} · ${escapeHtml(t.date)}</span>
          </div>
          <span style="margin-left:auto;color:#F59E0B;letter-spacing:2px;font-size:14px;">${stars}</span>
        </div>
        <p style="margin:0;font-size:14px;">“${escapeHtml(t.content)}”</p>
      </article>`;
    })
    .join('');

  return `<section class="s-section"${buildSectionStyle(mod)}>
    <div class="s-container">
      ${renderSectionHeader(mod.title, mod.subtitle)}
      ${d.demoNotice ? `<div class="s-notice">ℹ ${escapeHtml(d.demoNotice)}</div>` : ''}
      <div class="s-grid-2">${cards}</div>
    </div>
  </section>`;
}

function renderFaq(mod: Extract<SiteModule, { type: 'faq' }>): string {
  const rows = (mod.data.items || [])
    .map(
      (f, idx) => `<div class="s-faq-item${idx === 0 ? ' is-open' : ''}">
        <button type="button" class="s-faq-q" data-faq-btn>
          <span>${escapeHtml(f.question)}</span>
          <span class="s-faq-icon">+</span>
        </button>
        <div class="s-faq-a">${escapeHtml(f.answer)}</div>
      </div>`
    )
    .join('');

  return `<section class="s-section"${buildSectionStyle(mod)}>
    <div class="s-container">
      ${renderSectionHeader(mod.title, mod.subtitle, true)}
      <div class="s-faq-list">${rows}</div>
    </div>
  </section>`;
}

function renderQuote(mod: Extract<SiteModule, { type: 'quote' }>): string {
  const d = mod.data;
  const options = (d.presets || [])
    .map((p, i) => `<option value="${i}">${escapeHtml(p.name)}${d.showPrice ? `（${escapeHtml(d.currencySymbol || '¥')}${p.unitPrice}/㎡）` : ''}</option>`)
    .join('');

  return `<section class="s-section"${buildSectionStyle(mod)}>
    <div class="s-container" data-quote-root="${escapeAttr(mod.id)}">
      ${renderSectionHeader(mod.title, mod.subtitle)}
      <div class="s-quote-grid">
        <div class="s-card s-card-pad">
          <h3 style="font-size:17px;margin-bottom:14px;">输入规格参数</h3>
          <div class="s-field">
            <label>选择产品 / 工艺项目</label>
            <select class="s-select" data-q-preset>${options}</select>
          </div>
          <div class="s-form-grid">
            <div class="s-field">
              <label>长度</label>
              <input class="s-input" type="number" min="0" step="any" value="${escapeAttr(d.defaultLength)}" data-q-len />
            </div>
            <div class="s-field">
              <label>宽度 / 高度</label>
              <input class="s-input" type="number" min="0" step="any" value="${escapeAttr(d.defaultWidth)}" data-q-wid />
            </div>
            <div class="s-field">
              <label>尺寸单位（自动换算为米）</label>
              <select class="s-select" data-q-unit>
                <option value="mm"${d.defaultUnit === 'mm' ? ' selected' : ''}>毫米（mm）</option>
                <option value="cm"${d.defaultUnit === 'cm' ? ' selected' : ''}>厘米（cm）</option>
                <option value="m"${d.defaultUnit === 'm' ? ' selected' : ''}>米（m）</option>
              </select>
            </div>
            <div class="s-field">
              <label>数量（件 / 樘 / 组）</label>
              <input class="s-input" type="number" min="1" step="1" value="${escapeAttr(d.defaultQuantity)}" data-q-qty />
            </div>
          </div>
          <div style="font-size:12px;opacity:0.8;margin-top:6px;" data-q-formula></div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
            <button type="button" class="s-btn s-btn-primary s-btn-sm" data-q-copy>复制报价结果</button>
            <button type="button" class="s-btn s-btn-outline s-btn-sm" data-q-to-inquiry>生成咨询摘要并填入询价</button>
            <button type="button" class="s-btn s-btn-outline s-btn-sm" data-q-reset>重置</button>
          </div>
        </div>
        <div class="s-card s-card-pad">
          <h3 style="font-size:17px;margin-bottom:10px;">${d.showPrice ? '参考费用明细' : '面积与需求测算'}</h3>
          <div class="s-quote-row"><span>测算面积</span><strong data-q-area>—</strong></div>
          ${d.showPrice ? `<div data-q-breakdown></div><div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:14px;"><strong>参考预估总价</strong><span class="s-quote-total" data-q-total>—</span></div>` : '<p style="font-size:14px;margin-top:12px;">当前已隐藏单价展示，请点击「生成咨询摘要」发给商家核价。</p>'}
          <div class="s-disclaimer">⚠ ${escapeHtml(d.disclaimer || '以上为参考测算价格，最终报价以商家确认为准。')}</div>
        </div>
      </div>
    </div>
  </section>`;
}

function renderContact(mod: Extract<SiteModule, { type: 'contact' }>): string {
  const d = mod.data;
  const qr = sanitizeUrl(d.wechatQrUrl, true);
  const mapUrl = sanitizeUrl(d.mapUrl, false);
  const webUrl = sanitizeUrl(d.website, false);

  return `<section class="s-section"${buildSectionStyle(mod)}>
    <div class="s-container">
      ${renderSectionHeader(mod.title, mod.subtitle)}
      <div class="s-contact-grid">
        <div class="s-card s-card-pad">
          ${d.contactPerson ? `<div class="s-contact-item"><div><div style="font-size:12px;opacity:0.7;">联系人</div><strong>${escapeHtml(d.contactPerson)}</strong></div>${d.businessHours ? `<span class="s-chip">${escapeHtml(d.businessHours)}</span>` : ''}</div>` : ''}
          ${d.wechatId ? `<div class="s-contact-item"><div><div style="font-size:12px;opacity:0.7;">微信号</div><strong>${escapeHtml(d.wechatId)}</strong></div><button type="button" class="s-btn s-btn-primary s-btn-sm" data-copy-text="${escapeAttr(d.wechatId)}" data-copy-label="微信号">一键复制微信号</button></div>` : ''}
          ${d.phone ? `<div class="s-contact-item"><div><div style="font-size:12px;opacity:0.7;">联系电话</div><strong>${escapeHtml(d.phone)}</strong></div><div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="s-btn s-btn-outline s-btn-sm" data-copy-text="${escapeAttr(d.phone)}" data-copy-label="电话号码">复制号码</button><a class="s-btn s-btn-primary s-btn-sm" href="tel:${escapeAttr(d.phone.replace(/\s+/g, ''))}">拨打电话</a></div></div>` : ''}
          ${d.email ? `<div class="s-contact-item"><div><div style="font-size:12px;opacity:0.7;">电子邮箱</div><strong>${escapeHtml(d.email)}</strong></div><a class="s-btn s-btn-outline s-btn-sm" href="mailto:${escapeAttr(d.email)}">发送邮件（需邮件客户端）</a></div>` : ''}
          ${d.address ? `<div class="s-contact-item"><div><div style="font-size:12px;opacity:0.7;">联系地址</div><strong>${escapeHtml(d.address)}</strong></div><div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="s-btn s-btn-outline s-btn-sm" data-copy-text="${escapeAttr(d.address)}" data-copy-label="公司地址">复制地址</button>${mapUrl ? `<a class="s-btn s-btn-outline s-btn-sm" href="${escapeAttr(mapUrl)}" target="_blank" rel="noopener noreferrer">地图导航（需联网）</a>` : ''}</div></div>` : ''}
          ${webUrl ? `<div class="s-contact-item" style="border-bottom:none;"><div><div style="font-size:12px;opacity:0.7;">官网地址</div><a href="${escapeAttr(webUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(webUrl)}</a></div></div>` : ''}
          ${d.note ? `<p style="font-size:12px;opacity:0.75;margin:14px 0 0;">${escapeHtml(d.note)}</p>` : ''}
        </div>
        <div class="s-card s-card-pad s-contact-qr">
          ${qr ? `<img src="${escapeAttr(qr)}" alt="微信二维码" data-qr-src="${escapeAttr(qr)}" data-qr-title="${escapeAttr(d.contactPerson || '微信二维码')}" />` : '<div style="padding:36px;opacity:0.6;">暂未上传微信二维码</div>'}
          <strong>微信扫码直接咨询</strong>
          <span style="font-size:12px;opacity:0.75;">点击二维码可放大查看</span>
          ${qr ? `<button type="button" class="s-btn s-btn-outline s-btn-sm" data-qr-src="${escapeAttr(qr)}" data-qr-title="微信二维码">放大查看二维码</button>` : ''}
        </div>
      </div>
    </div>
  </section>`;
}

function renderInquiry(mod: Extract<SiteModule, { type: 'inquiry' }>): string {
  const d = mod.data;
  const modeTip =
    d.submitMode === 'summary'
      ? '模式 A（纯本地离线可用）：填写后将自动生成规范需求摘要并复制，方便直接发微信。'
      : d.submitMode === 'mailto'
      ? '模式 B（邮件咨询 · 需联网及邮件客户端）：将预填邮件主题与正文并唤起邮箱应用。'
      : '模式 C（外部第三方接口 · 需联网）：提交到商家配置的第三方表单服务，可能受服务商费用与跨域策略限制。';

  const fieldsHtml = (d.fields || [])
    .map((f) => {
      const req = f.required ? ' <span style="color:#EF4444;">*</span>' : '';
      const keyAttr = ` data-field-key="${escapeAttr(f.key)}"`;
      let ctrl = '';
      if (f.type === 'textarea') {
        ctrl = `<textarea class="s-textarea" name="f_${escapeAttr(f.id)}" placeholder="${escapeAttr(f.placeholder)}"${keyAttr}></textarea>`;
      } else if (f.type === 'select') {
        ctrl = `<select class="s-select" name="f_${escapeAttr(f.id)}"${keyAttr}><option value="">${escapeHtml(f.placeholder || '请选择')}</option>${(f.options || []).map((o) => `<option value="${escapeAttr(o)}">${escapeHtml(o)}</option>`).join('')}</select>`;
      } else if (f.type === 'radio' || f.type === 'checkbox') {
        ctrl = `<div style="display:flex;flex-wrap:wrap;gap:12px;padding:4px 0;">${(f.options || [])
          .map(
            (o) => `<label style="display:inline-flex;align-items:center;gap:6px;font-weight:400;cursor:pointer;"><input type="${f.type}" name="f_${escapeAttr(f.id)}" value="${escapeAttr(o)}" />${escapeHtml(o)}</label>`
          )
          .join('')}</div>`;
      } else {
        const inputType = f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text';
        ctrl = `<input class="s-input" type="${inputType}" name="f_${escapeAttr(f.id)}" placeholder="${escapeAttr(f.placeholder)}"${keyAttr} />`;
      }
      return `<div class="s-field"><label>${escapeHtml(f.label)}${req}</label>${ctrl}</div>`;
    })
    .join('');

  return `<section class="s-section"${buildSectionStyle(mod)}>
    <div class="s-container" style="max-width:820px;">
      ${renderSectionHeader(mod.title, mod.subtitle, true)}
      <div class="s-card s-card-pad">
        <div class="s-notice">ℹ ${escapeHtml(modeTip)}</div>
        <form data-inquiry-form="${escapeAttr(mod.id)}" novalidate>
          ${fieldsHtml}
          <button type="submit" class="s-btn s-btn-primary" style="width:100%;margin-top:8px;">${escapeHtml(d.submitBtnText || '提交需求')}</button>
        </form>
        <div class="s-result-box" data-inquiry-result style="display:none;"></div>
      </div>
    </div>
  </section>`;
}

function renderCustomText(mod: Extract<SiteModule, { type: 'customText' }>): string {
  const d = mod.data;
  const img = sanitizeUrl(d.imageUrl, true);
  const link = sanitizeUrl(d.linkUrl, false);
  const colorStyle = d.textColor ? `color:${sanitizeCssColor(d.textColor, '')};` : '';
  const sizeStyle = d.fontSize ? `font-size:${Math.max(12, Math.min(32, d.fontSize))}px;` : '';
  const bullets = (d.bulletItems || [])
    .filter((b) => b.trim())
    .map((b) => `<li><span class="s-check-dot">•</span><span>${escapeHtml(b)}</span></li>`)
    .join('');

  return `<section class="s-section"${buildSectionStyle(mod)}>
    <div class="s-container" style="max-width:860px;text-align:${d.align || 'left'};">
      ${renderSectionHeader(mod.title, mod.subtitle, d.align === 'center')}
      <div class="s-card s-card-pad" style="${colorStyle}${sizeStyle}">
        ${d.heading ? `<h3 style="font-size:22px;margin-bottom:14px;">${escapeHtml(d.heading)}</h3>` : ''}
        ${img ? `<img src="${escapeAttr(img)}" alt="${escapeAttr(d.heading || mod.title)}" style="border-radius:12px;margin:0 auto 18px;max-height:420px;object-fit:cover;" />` : ''}
        <div>${sanitizeRichText(d.bodyHtml)}</div>
        ${bullets ? `<ul class="s-check-list" style="text-align:left;max-width:640px;${d.align === 'center' ? 'margin:16px auto 0;' : ''}">${bullets}</ul>` : ''}
        ${d.linkText && link ? `<div style="margin-top:20px;">${renderLinkButton(d.linkText, link, 's-btn-primary')}</div>` : ''}
      </div>
    </div>
  </section>`;
}

function renderFooter(mod: Extract<SiteModule, { type: 'footer' }>): string {
  const d = mod.data;
  return `<footer class="s-footer"${buildSectionStyle(mod)}>
    <div class="s-container s-footer-inner">
      <div>
        <strong style="color:var(--site-heading);font-size:15px;">${escapeHtml(d.brandName)}</strong>
        ${d.contactSummary ? `<div style="margin-top:6px;">${escapeHtml(d.contactSummary)}</div>` : ''}
        ${d.customNote ? `<div style="margin-top:4px;opacity:0.78;">${escapeHtml(d.customNote)}</div>` : ''}
        <div style="margin-top:8px;opacity:0.7;">
          ${escapeHtml(d.copyright)}${d.icpNumber ? ` ｜ ${escapeHtml(d.icpNumber)}` : ''}
        </div>
      </div>
      ${d.showBackToTop ? `<button type="button" class="s-btn s-btn-outline s-btn-sm" data-back-to-top>↑ 返回顶部</button>` : ''}
    </div>
  </footer>`;
}

export function renderSiteHtml(project: SiteProject, opts: RenderOptions): string {
  const isPreview = opts.mode === 'preview';
  const showFooter = project.exportSettings?.showFooter !== false;
  const visibleModules = project.modules.filter((m) => m.visible && (m.type !== 'footer' || showFooter));

  const siteDataPayload: {
    products: Record<string, unknown>;
    cases: Record<string, unknown>;
    quotes: Record<string, unknown>;
    inquiries: Record<string, unknown>;
  } = {
    products: {},
    cases: {},
    quotes: {},
    inquiries: {},
  };

  const sectionsHtml = visibleModules
    .map((mod) => {
      let inner = '';
      switch (mod.type) {
        case 'navbar':
          inner = renderNavbar(mod);
          break;
        case 'hero':
          inner = renderHero(mod);
          break;
        case 'about':
          inner = renderAbout(mod);
          break;
        case 'services':
          inner = renderServices(mod);
          break;
        case 'advantages':
          inner = renderAdvantages(mod);
          break;
        case 'products':
          siteDataPayload.products[mod.id] = mod.data.items || [];
          inner = renderProducts(mod);
          break;
        case 'gallery':
          inner = renderGallery(mod);
          break;
        case 'cases':
          siteDataPayload.cases[mod.id] = mod.data.items || [];
          inner = renderCases(mod);
          break;
        case 'process':
          inner = renderProcess(mod);
          break;
        case 'testimonials':
          inner = renderTestimonials(mod);
          break;
        case 'faq':
          inner = renderFaq(mod);
          break;
        case 'quote':
          siteDataPayload.quotes[mod.id] = mod.data;
          inner = renderQuote(mod);
          break;
        case 'contact':
          inner = renderContact(mod);
          break;
        case 'inquiry':
          siteDataPayload.inquiries[mod.id] = mod.data;
          inner = renderInquiry(mod);
          break;
        case 'customText':
          inner = renderCustomText(mod);
          break;
        case 'footer':
          inner = renderFooter(mod);
          break;
      }
      return wrapModule(mod, inner, opts);
    })
    .join('\n');

  const es = project.exportSettings;
  const title = es?.siteTitle || project.name || '我的网站';
  const desc = es?.siteDescription || project.description || '';
  const keywords = es?.siteKeywords || '';
  const shareTitle = es?.shareTitle || title;
  const shareDesc = es?.shareDescription || desc;

  let css = buildSiteCss(project.theme, isPreview);
  let js = buildSiteScript(isPreview);

  if (opts.minify && !isPreview) {
    css = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,])\s*/g, '$1').trim();
    js = js.replace(/^\s*\/\/.*$/gm, '').replace(/\n{2,}/g, '\n').trim();
  }

  const headerComment =
    !isPreview && opts.keepComments
      ? `<!-- Generated by Visual Site Builder PWA (Standalone Offline HTML · Zero External Dependencies) -->\n`
      : '';

  return `${headerComment}<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>${escapeHtml(title)}</title>
${desc ? `<meta name="description" content="${escapeAttr(desc)}" />` : ''}
${keywords ? `<meta name="keywords" content="${escapeAttr(keywords)}" />` : ''}
<meta property="og:title" content="${escapeAttr(shareTitle)}" />
${shareDesc ? `<meta property="og:description" content="${escapeAttr(shareDesc)}" />` : ''}
<style>${css}</style>
</head>
<body>
${sectionsHtml}

<div id="vsb-modal" class="s-modal-backdrop" role="dialog" aria-modal="true">
  <div class="s-modal">
    <button type="button" class="s-modal-close" aria-label="关闭弹窗">×</button>
    <div id="vsb-modal-body"></div>
  </div>
</div>

<div id="vsb-lightbox" class="s-modal-backdrop" role="dialog" aria-modal="true" style="flex-direction:column;gap:14px;">
  <button type="button" id="vsb-lb-close" style="position:fixed;top:18px;right:18px;width:40px;height:40px;border-radius:999px;border:1px solid rgba(255,255,255,0.35);background:rgba(15,23,42,0.7);color:#fff;font-size:20px;cursor:pointer;">×</button>
  <button type="button" id="vsb-lb-prev" class="s-carousel-arrow s-carousel-prev" aria-label="上一张">‹</button>
  <img id="vsb-lb-img" class="s-lightbox-img" alt="预览大图" />
  <button type="button" id="vsb-lb-next" class="s-carousel-arrow s-carousel-next" aria-label="下一张">›</button>
  <div id="vsb-lb-cap" style="color:#fff;font-size:14px;text-align:center;max-width:85vw;"></div>
</div>

<div id="vsb-toast" class="s-toast" role="status" aria-live="polite"></div>

<script>window.__VSB_SITE_DATA__=${safeJsonForScript(siteDataPayload)};</script>
<script>${js}</script>
</body>
</html>`;
}
