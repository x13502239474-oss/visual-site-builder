/**
 * Strict XSS escaping, URL protocol validation, and controlled rich-text sanitization.
 * Used uniformly across editor preview and standalone HTML export.
 */

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
};

export function escapeHtml(input: unknown): string {
  if (input === null || input === undefined) return '';
  return String(input).replace(/[&<>"'`]/g, (ch) => HTML_ESCAPE_MAP[ch] || ch);
}

export function escapeAttr(input: unknown): string {
  return escapeHtml(input).replace(/\r?\n/g, ' ');
}

/**
 * Validates URLs and blocks dangerous protocols like javascript:, vbscript:, data:text/html.
 * Allows: #anchors, http:, https:, mailto:, tel:, and relative safe paths.
 */
export function sanitizeUrl(raw: string | undefined | null, allowDataImage = false): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Remove invisible control chars that attackers use to bypass protocol checks
  const cleaned = trimmed.replace(/[\u0000-\u001F\u007F\s]+/g, '');
  const lower = cleaned.toLowerCase();

  if (lower.startsWith('#')) {
    return trimmed.replace(/[<>"'`]/g, '');
  }

  if (allowDataImage && /^data:image\/(png|jpeg|jpg|webp|svg\+xml|gif);/i.test(lower)) {
    // Reject SVG data URLs containing <script or onerror/onload payloads
    if (lower.includes('svg+xml')) {
      try {
        const decoded = decodeURIComponent(trimmed);
        if (/<script|on\w+\s*=|javascript:/i.test(decoded)) {
          return '';
        }
      } catch {
        if (/script|javascript:/i.test(trimmed)) return '';
      }
    }
    return trimmed;
  }

  if (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:')
  ) {
    return trimmed;
  }

  // Explicitly block javascript:, vbscript:, data:, file:, etc.
  if (/^[a-z][a-z0-9+.-]*:/i.test(lower)) {
    return '';
  }

  // Relative path without protocol
  return trimmed.replace(/[<>"'`]/g, '');
}

export function isValidExternalOrAnchorUrl(raw: string): boolean {
  if (!raw.trim()) return true;
  return sanitizeUrl(raw, false) !== '';
}

export function sanitizeCssColor(color: string | undefined, fallback = '#2563EB'): string {
  if (!color) return fallback;
  const trimmed = color.trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)) {
    return trimmed;
  }
  if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(\s*,\s*(0|1|0?\.\d+))?\s*\)$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

/**
 * Controlled rich text sanitizer: only allows safe inline formatting tags
 * (b, strong, i, em, u, br, p, ul, ol, li, span, a) and safe inline styles.
 * Strips scripts, iframes, event handlers, and unsafe href protocols.
 */
export function sanitizeRichText(html: string): string {
  if (!html) return '';
  // Remove dangerous tags with contents first
  let cleaned = html
    .replace(/<(script|style|iframe|object|embed|svg|math|form|input|button|textarea)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|link|meta|base)[^>]*\/?>/gi, '');

  const allowedTags = new Set(['b', 'strong', 'i', 'em', 'u', 'br', 'p', 'ul', 'ol', 'li', 'span', 'a']);

  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (match, tagName: string, attrs: string) => {
    const tag = tagName.toLowerCase();
    if (!allowedTags.has(tag)) {
      return '';
    }
    if (match.startsWith('</')) {
      return `</${tag}>`;
    }
    if (tag === 'br') {
      return '<br />';
    }
    const safeAttrs: string[] = [];
    if (tag === 'a') {
      const hrefMatch = attrs.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const rawHref = hrefMatch ? (hrefMatch[1] || hrefMatch[2] || hrefMatch[3] || '') : '';
      const safeHref = sanitizeUrl(rawHref, false);
      if (safeHref) {
        safeAttrs.push(`href="${escapeAttr(safeHref)}"`);
        if (safeHref.startsWith('http://') || safeHref.startsWith('https://')) {
          safeAttrs.push('target="_blank" rel="noopener noreferrer"');
        }
      }
    }
    if (tag === 'span' || tag === 'p') {
      const styleMatch = attrs.match(/style\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const rawStyle = styleMatch ? (styleMatch[1] || styleMatch[2] || '') : '';
      const safeStyleParts: string[] = [];
      const colorMatch = rawStyle.match(/color\s*:\s*([^;]+)/i);
      if (colorMatch) {
        const c = sanitizeCssColor(colorMatch[1], '');
        if (c) safeStyleParts.push(`color:${c}`);
      }
      const sizeMatch = rawStyle.match(/font-size\s*:\s*(\d{1,2})px/i);
      if (sizeMatch) {
        const sz = Math.min(36, Math.max(12, Number(sizeMatch[1])));
        safeStyleParts.push(`font-size:${sz}px`);
      }
      const alignMatch = rawStyle.match(/text-align\s*:\s*(left|center|right)/i);
      if (alignMatch) {
        safeStyleParts.push(`text-align:${alignMatch[1].toLowerCase()}`);
      }
      if (safeStyleParts.length > 0) {
        safeAttrs.push(`style="${safeStyleParts.join(';')}"`);
      }
    }
    return safeAttrs.length > 0 ? `<${tag} ${safeAttrs.join(' ')}>` : `<${tag}>`;
  });

  return cleaned;
}

/**
 * Safely serialize JSON for embedding inside an HTML <script> tag without breaking </script>.
 */
export function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
