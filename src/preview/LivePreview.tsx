import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Monitor, Tablet, Smartphone, Maximize2, ZoomIn, ZoomOut, RotateCcw, MousePointerClick } from 'lucide-react';
import type { PreviewDevice, SiteProject } from '../types/site';
import { renderSiteHtml } from '../renderer/renderSite';

interface LivePreviewProps {
  project: SiteProject;
  device: PreviewDevice;
  onDeviceChange: (d: PreviewDevice) => void;
  selectedModuleId: string | null;
  onSelectModule: (moduleId: string) => void;
  onOpenFullscreen: () => void;
}

const DEVICE_WIDTHS: Record<PreviewDevice, number | '100%'> = {
  desktop: '100%',
  tablet: 768,
  mobile: 390,
};

export const LivePreview: React.FC<LivePreviewProps> = ({
  project,
  device,
  onDeviceChange,
  selectedModuleId,
  onSelectModule,
  onOpenFullscreen,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [zoom, setZoom] = useState(100);

  const html = useMemo(
    () =>
      renderSiteHtml(project, {
        mode: 'preview',
        selectedModuleId,
      }),
    [project, selectedModuleId]
  );

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data && typeof e.data === 'object' && e.data.type === 'vsb-select-module' && e.data.moduleId) {
        onSelectModule(String(e.data.moduleId));
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onSelectModule]);

  useEffect(() => {
    if (!selectedModuleId || !iframeRef.current?.contentWindow) return;
    iframeRef.current.contentWindow.postMessage(
      { type: 'vsb-highlight-module', moduleId: selectedModuleId, scroll: false },
      '*'
    );
  }, [selectedModuleId]);

  const width = DEVICE_WIDTHS[device];
  const scale = zoom / 100;

  return (
    <section className="wb-preview-pane" aria-label="实时预览区">
      <div className="wb-preview-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MousePointerClick size={14} color="#2563EB" />
          <span>点击预览中的模块可自动定位编辑</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="wb-segmented">
            <button
              type="button"
              className={`wb-seg-btn${device === 'desktop' ? ' is-active' : ''}`}
              onClick={() => onDeviceChange('desktop')}
              title="电脑端预览"
            >
              <Monitor size={14} />
              <span className="wb-desktop-only">电脑</span>
            </button>
            <button
              type="button"
              className={`wb-seg-btn${device === 'tablet' ? ' is-active' : ''}`}
              onClick={() => onDeviceChange('tablet')}
              title="平板预览"
            >
              <Tablet size={14} />
              <span className="wb-desktop-only">平板</span>
            </button>
            <button
              type="button"
              className={`wb-seg-btn${device === 'mobile' ? ' is-active' : ''}`}
              onClick={() => onDeviceChange('mobile')}
              title="手机端预览"
            >
              <Smartphone size={14} />
              <span className="wb-desktop-only">手机</span>
            </button>
          </div>

          <div className="wb-desktop-only" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className="wb-btn wb-btn-sm wb-btn-icon"
              onClick={() => setZoom((z) => Math.max(50, z - 10))}
              title="缩小预览"
            >
              <ZoomOut size={13} />
            </button>
            <span style={{ minWidth: 38, textAlign: 'center', fontWeight: 600 }}>{zoom}%</span>
            <button
              type="button"
              className="wb-btn wb-btn-sm wb-btn-icon"
              onClick={() => setZoom((z) => Math.min(125, z + 10))}
              title="放大预览"
            >
              <ZoomIn size={13} />
            </button>
            {zoom !== 100 && (
              <button
                type="button"
                className="wb-btn wb-btn-sm wb-btn-icon"
                onClick={() => setZoom(100)}
                title="重置缩放"
              >
                <RotateCcw size={13} />
              </button>
            )}
          </div>

          <button type="button" className="wb-btn wb-btn-sm" onClick={onOpenFullscreen} title="全屏预览">
            <Maximize2 size={13} />
            <span>全屏</span>
          </button>
        </div>
      </div>

      <div className="wb-preview-stage">
        <div
          className={`wb-preview-frame-wrap device-${device}`}
          style={{
            width: typeof width === 'number' ? `${width}px` : '100%',
            height: device === 'desktop' ? '100%' : device === 'tablet' ? '92%' : '88%',
            minHeight: 540,
            transform: scale !== 1 ? `scale(${scale})` : undefined,
          }}
        >
          <iframe
            ref={iframeRef}
            title="网站实时预览"
            className="wb-preview-iframe"
            allow="clipboard-write"
            sandbox="allow-scripts allow-forms allow-popups allow-modals"
            srcDoc={html}
          />
        </div>
      </div>
    </section>
  );
};
