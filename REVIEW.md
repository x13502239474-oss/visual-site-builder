# Code Review Guidelines

## Blocking / Fatal Defect Criteria
1. **Exported HTML breaks offline**: Any external `<script src>`, `<link rel="stylesheet">`, `blob:` image, `serviceWorker` registration, or editor preview bridge leaked into `mode: 'export'` output.
2. **XSS / Protocol injection**: Unescaped user text injected into HTML or unsafe `javascript:`/`data:text/html` links permitted in `src/utils/security.ts` or `src/renderer/renderSite.ts`.
3. **Fake form submission**: Inquiry module pretending submission succeeded when webhook URL is missing or network fails.
4. **Unit mismatch in quote calculator**: Mixing `mm`, `cm`, and `m` without converting to meters before computing `㎡`.
5. **Subpath 404**: Root-absolute paths (`/assets/...`, `/sw.js`) breaking GitHub Pages subdirectory hosting.

## Review Rules
- Cite exact `file:line` evidence for every finding.
- Skip style checks already covered by `bash scripts/check.sh` (`tsc`, `vitest`, acceptance smoke tests).
- Limit non-blocking style nits to at most 5 items.
