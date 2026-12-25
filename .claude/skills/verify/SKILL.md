---
name: verify
description: Verify Visual Site Builder PWA build, offline HTML export, and key error/empty paths before delivery.
---

# Verification Procedure

1. Run `bash scripts/check.sh` and confirm exit code `0`.
2. Start local preview via `npm run preview -- --port 4173` and verify:
   - App loads cleanly at `http://localhost:4173/` with zero console errors.
   - Switching between the 6 preloaded demos, editing fields, switching themes, and toggling desktop/tablet/mobile preview updates the iframe immediately.
   - Reloading preserves edits via IndexedDB.
3. Standalone Offline HTML E2E check:
   - Export a project to an isolated folder outside `dist/` and open the standalone HTML with network offline (or `file://`).
   - Verify Base64/SVG images display, product detail modal & lightbox work, quote calculator converts `mm`/`cm`/`m` accurately, WeChat copy works (with fallback modal if clipboard is blocked), and unconfigured webhook form explicitly refuses to fake success.
