# Visual Site Builder PWA — Agent Guidelines

## Single Verification Command
Run `bash scripts/check.sh` before reporting work done.

## Non-Obvious Project Constraints
- **GitHub Pages subpath safety**: `vite.config.ts` defaults to `base: process.env.VITE_BASE || './'`. Never hardcode root-absolute `/assets/` or `/icons/` paths in HTML, SW, or manifest; always use relative `./` paths and client-side state navigation so subpath refreshes never 404.
- **Unified preview & export renderer**: `src/renderer/renderSite.ts` powers both live iframe preview and standalone HTML export. Preview-only `postMessage` bridge code and `vsb-` edit pills must be stripped cleanly when `mode === 'export'`.
- **Zero external runtime dependencies in exported HTML**: Exported standalone HTML must inline CSS, JS, and Base64/Data URL images, must not register a Service Worker, must not reference `blob:` or local filesystem paths, and must work offline under `file://`.
- **Local-only storage & honest forms**: Projects and compressed images are stored exclusively in browser IndexedDB. External webhook inquiry mode must never fake successful submission when unconfigured or offline.
