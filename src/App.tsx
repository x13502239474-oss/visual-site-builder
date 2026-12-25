import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FolderKanban,
  LayoutTemplate,
  Layers,
  FileEdit,
  Palette,
  Image as ImageIcon,
  ClipboardList,
  Download,
  Undo2,
  Redo2,
  Plus,
  Settings,
  Monitor,
  Tablet,
  Smartphone,
  Maximize2,
  PanelLeftClose,
  PanelLeftOpen,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Zap,
  Eye,
  X,
  Save,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import type {
  AssetItem,
  CompressionMode,
  ExportSettings,
  ModuleType,
  PreviewDevice,
  SaveStatus,
  SiteModule,
  SiteProject,
  ThemeConfig,
} from './types/site';
import {
  clearAllLocalData,
  deleteAsset,
  deleteCustomTheme,
  deleteProject,
  duplicateProject,
  exportProjectBackup,
  getMeta,
  importProjectBackup,
  listAssets,
  listCustomThemes,
  listProjects,
  saveAsset,
  saveCustomTheme,
  saveProject,
  setMeta,
  validateBackupBundle,
} from './storage/db';
import { createDemoProjects } from './templates/demos';
import { applyTemplateToProject, createProjectFromTemplate, getTemplateById } from './templates/catalog';
import { createModuleByType } from './modules/registry';
import { buildStandaloneExport } from './exporter/exportHtml';
import { renderSiteHtml } from './renderer/renderSite';
import { useUndoHistory } from './hooks/useHistory';
import { deepClone, uid } from './utils/id';
import { triggerDownload } from './utils/clipboard';
import { LivePreview } from './preview/LivePreview';
import { ModuleListPanel } from './editor/ModuleListPanel';
import { ModuleEditorPanel } from './editor/ModuleEditorPanel';
import { ThemePanel } from './editor/ThemePanel';
import { AssetsPanel } from './editor/AssetsPanel';
import { ExportPanel } from './editor/ExportPanel';
import { EfficiencyModal } from './editor/EfficiencyModal';
import { ProjectsPage } from './pages/ProjectsPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { QuickDeliveryPage } from './pages/QuickDeliveryPage';

type NavSection =
  | 'projects'
  | 'templates'
  | 'modules'
  | 'content'
  | 'theme'
  | 'assets'
  | 'forms'
  | 'export'
  | 'quick';

type MobileTab = 'projects' | 'edit' | 'preview' | 'theme' | 'export';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [ready, setReady] = useState(false);
  const [projects, setProjects] = useState<SiteProject[]>([]);
  const [activeProject, setActiveProject] = useState<SiteProject | null>(null);
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [customThemes, setCustomThemes] = useState<ThemeConfig[]>([]);

  const [nav, setNav] = useState<NavSection>('content');
  const [mobileTab, setMobileTab] = useState<MobileTab>('edit');
  const [mobileEditSub, setMobileEditSub] = useState<'modules' | 'content' | 'forms'>('content');
  const [mobileThemeSub, setMobileThemeSub] = useState<'theme' | 'templates'>('theme');
  const [mobileExportSub, setMobileExportSub] = useState<'export' | 'assets'>('export');
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth <= 960 : false
  );

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [editorWidth, setEditorWidth] = useState(410);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<PreviewDevice>('desktop');
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [fullscreenDevice, setFullscreenDevice] = useState<PreviewDevice>('desktop');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [compressionMode, setCompressionMode] = useState<CompressionMode>('balanced');

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [toast, setToast] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [swUpdateWaiting, setSwUpdateWaiting] = useState(false);

  const history = useUndoHistory<SiteProject>(40);
  const saveTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Viewport listener
  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth <= 960);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // PWA install & SW update events
  useEffect(() => {
    const onBip = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onSwUpdate = () => setSwUpdateWaiting(true);
    window.addEventListener('beforeinstallprompt', onBip);
    window.addEventListener('vsb-sw-update', onSwUpdate);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBip);
      window.removeEventListener('vsb-sw-update', onSwUpdate);
    };
  }, []);

  // Initial load from IndexedDB (seed 6 fictional demos once)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        let all = await listProjects();
        const seeded = await getMeta<boolean>('seeded_demos_v1');
        if (all.length === 0 && !seeded) {
          const demos = createDemoProjects();
          for (const d of demos) {
            await saveProject(d);
          }
          await setMeta('seeded_demos_v1', true);
          all = await listProjects();
        }
        const savedActiveId = await getMeta<string>('active_project_id');
        const initial = all.find((p) => p.id === savedActiveId) || all[0] || null;
        const themes = await listCustomThemes();
        const projAssets = initial ? await listAssets(initial.id) : [];

        if (!mounted) return;
        setProjects(all);
        setActiveProject(initial);
        setSelectedModuleId(initial?.modules[1]?.id || initial?.modules[0]?.id || null);
        setAssets(projAssets);
        setCustomThemes(themes);
      } catch (err) {
        console.error(err);
        if (mounted) {
          const fallback = createDemoProjects();
          setProjects(fallback);
          setActiveProject(fallback[0]);
          setSelectedModuleId(fallback[0].modules[0]?.id || null);
          notify('本地数据库初始化异常，已加载内存演示项目');
        }
      } finally {
        if (mounted) setReady(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [notify]);

  const persistNow = useCallback(async (proj: SiteProject) => {
    setSaveStatus('saving');
    try {
      const saved = await saveProject(proj);
      await setMeta('active_project_id', saved.id);
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        const next = exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
        return next.sort((a, b) => b.updatedAt - a.updatedAt);
      });
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
    }
  }, []);

  const scheduleAutoSave = useCallback(
    (proj: SiteProject) => {
      setSaveStatus('saving');
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        void persistNow(proj);
      }, 650);
    },
    [persistNow]
  );

  const mutateProject = useCallback(
    (updater: (curr: SiteProject) => SiteProject, recordHistory = true) => {
      setActiveProject((curr) => {
        if (!curr) return curr;
        if (recordHistory) history.pushSnapshot(curr);
        const next = { ...updater(curr), updatedAt: Date.now() };
        scheduleAutoSave(next);
        return next;
      });
    },
    [history, scheduleAutoSave]
  );

  const openProjectById = useCallback(
    async (id: string) => {
      const target = projects.find((p) => p.id === id);
      if (!target) return;
      history.reset();
      setActiveProject(target);
      setSelectedModuleId(target.modules[1]?.id || target.modules[0]?.id || null);
      await setMeta('active_project_id', target.id);
      const projAssets = await listAssets(target.id);
      setAssets(projAssets);
      setNav('content');
      setMobileTab('edit');
      notify(`已打开项目「${target.name}」`);
    },
    [projects, history, notify]
  );

  const handleUndo = useCallback(() => {
    if (!activeProject) return;
    const prev = history.undo(activeProject);
    if (!prev) return;
    setActiveProject(prev);
    scheduleAutoSave(prev);
    notify('已撤销上一步操作');
  }, [activeProject, history, scheduleAutoSave, notify]);

  const handleRedo = useCallback(() => {
    if (!activeProject) return;
    const next = history.redo(activeProject);
    if (!next) return;
    setActiveProject(next);
    scheduleAutoSave(next);
    notify('已重做操作');
  }, [activeProject, history, scheduleAutoSave, notify]);

  // Global keyboard shortcuts (do not interfere with normal typing in inputs!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      const modKey = e.ctrlKey || e.metaKey;
      if (!modKey) return;

      const key = e.key.toLowerCase();
      if (key === 's') {
        e.preventDefault();
        if (activeProject) {
          void persistNow(activeProject).then(() => notify('项目已手动保存到本地'));
        }
        return;
      }
      if (isTyping) return;

      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      } else if (key === 'p') {
        e.preventDefault();
        setFullscreenOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject, persistNow, handleUndo, handleRedo, notify]);

  // Split pane drag resizing
  useEffect(() => {
    if (!isDraggingSplit) return;
    const onMove = (e: MouseEvent) => {
      const sidebarW = sidebarCollapsed ? 60 : 196;
      const nextW = Math.min(620, Math.max(320, e.clientX - sidebarW));
      setEditorWidth(nextW);
    };
    const onUp = () => setIsDraggingSplit(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isDraggingSplit, sidebarCollapsed]);

  // Module mutations
  const handleAddModule = (type: ModuleType) => {
    const created = createModuleByType(type);
    mutateProject((p) => {
      const footerIdx = p.modules.findIndex((m) => m.type === 'footer');
      const nextMods = [...p.modules];
      if (footerIdx >= 0 && type !== 'footer') {
        nextMods.splice(footerIdx, 0, created);
      } else {
        nextMods.push(created);
      }
      return { ...p, modules: nextMods };
    });
    setSelectedModuleId(created.id);
    setNav('content');
    setMobileEditSub('content');
    notify(`已添加「${created.title}」模块`);
  };

  const handleDeleteModule = (id: string) => {
    mutateProject((p) => ({
      ...p,
      modules: p.modules.filter((m) => m.id !== id),
    }));
    if (selectedModuleId === id) {
      setSelectedModuleId(null);
    }
    notify('已删除模块（可用 Ctrl+Z 撤销）');
  };

  const handleDuplicateModule = (id: string) => {
    let copyId = '';
    mutateProject((p) => {
      const idx = p.modules.findIndex((m) => m.id === id);
      if (idx < 0) return p;
      const copy = deepClone(p.modules[idx]);
      copy.id = uid('mod');
      copy.title = `${copy.title}（副本）`;
      copy.anchorId = `${copy.anchorId || copy.type}-${Math.floor(Math.random() * 90 + 10)}`;
      copyId = copy.id;
      const next = [...p.modules];
      next.splice(idx + 1, 0, copy);
      return { ...p, modules: next };
    });
    if (copyId) setSelectedModuleId(copyId);
    notify('已复制模块');
  };

  const handleToggleVisible = (id: string) => {
    mutateProject((p) => ({
      ...p,
      modules: p.modules.map((m) => (m.id === id ? { ...m, visible: !m.visible } : m)),
    }));
  };

  const handleMoveModule = (index: number, dir: -1 | 1) => {
    mutateProject((p) => {
      const target = index + dir;
      if (target < 0 || target >= p.modules.length) return p;
      const next = [...p.modules];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...p, modules: next };
    });
  };

  const handleReorderModules = (from: number, to: number) => {
    mutateProject((p) => {
      const next = [...p.modules];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return { ...p, modules: next };
    });
  };

  const handleUpdateModule = (updated: SiteModule) => {
    mutateProject((p) => ({
      ...p,
      modules: p.modules.map((m) => (m.id === updated.id ? updated : m)),
    }));
  };

  const handleResetModule = (id: string) => {
    mutateProject((p) => ({
      ...p,
      modules: p.modules.map((m) => {
        if (m.id !== id) return m;
        const fresh = createModuleByType(m.type);
        return { ...fresh, id: m.id };
      }),
    }));
    notify('已恢复该模块默认配置');
  };

  // Assets handlers
  const handleAssetAdded = async (asset: AssetItem) => {
    await saveAsset(asset);
    setAssets((prev) => [...prev, asset]);
  };

  const handleAssetUpdated = async (asset: AssetItem) => {
    await saveAsset(asset);
    setAssets((prev) => prev.map((a) => (a.id === asset.id ? asset : a)).sort((a, b) => a.order - b.order));
  };

  const handleAssetDeleted = async (assetId: string) => {
    await deleteAsset(assetId);
    setAssets((prev) => prev.filter((a) => a.id !== assetId));
    notify('素材已删除');
  };

  // Export & Backup
  const handleExportHtml = () => {
    if (!activeProject) return;
    const pkg = buildStandaloneExport(activeProject);
    triggerDownload(new Blob([pkg.html], { type: 'text/html;charset=utf-8' }), pkg.fileName);
    notify(`独立 HTML「${pkg.fileName}」已导出，可直接离线双击打开！`);
  };

  const handleExportProjectBackup = async (projectId?: string) => {
    const bundle = await exportProjectBackup(projectId);
    const label = projectId
      ? projects.find((p) => p.id === projectId)?.name || 'project'
      : `all-projects-${bundle.projects.length}`;
    const safeName = label.replace(/[<>:"/\\|?*]+/g, '-');
    triggerDownload(
      new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json;charset=utf-8' }),
      `${safeName}-backup.json`
    );
    notify(`已导出项目完整 JSON 备份（含 ${bundle.projects.length} 个项目与全部图片）`);
  };

  const handleImportBackupFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const check = validateBackupBundle(parsed);
      if (!check.valid || !check.bundle) {
        notify(check.error || '备份文件格式校验失败');
        return;
      }
      const imported = await importProjectBackup(check.bundle);
      const all = await listProjects();
      setProjects(all);
      if (imported[0]) {
        setActiveProject(imported[0]);
        setSelectedModuleId(imported[0].modules[0]?.id || null);
        const importedAssets = await listAssets(imported[0].id);
        setAssets(importedAssets);
        setNav('content');
      }
      notify(`成功导入 ${imported.length} 个项目及其全部图片素材！`);
    } catch {
      notify('导入失败：无法解析该 JSON 文件，请确认文件完整');
    }
  };

  // Batch Efficiency Replace
  const handleBatchReplace = (payload: {
    brandName?: string;
    wechatId?: string;
    phone?: string;
    primaryColor?: string;
  }) => {
    mutateProject((p) => {
      const next = deepClone(p);
      if (payload.brandName) {
        next.exportSettings.brandName = payload.brandName;
        next.exportSettings.siteTitle = payload.brandName;
        next.exportSettings.shareTitle = payload.brandName;
      }
      if (payload.primaryColor) {
        next.theme.primaryColor = payload.primaryColor;
        next.theme.buttonColor = payload.primaryColor;
      }
      next.modules = next.modules.map((m) => {
        if (m.type === 'navbar' && payload.brandName) {
          m.data.brandName = payload.brandName;
        }
        if (m.type === 'about' && payload.brandName) {
          m.data.name = payload.brandName;
        }
        if (m.type === 'contact') {
          if (payload.wechatId) m.data.wechatId = payload.wechatId;
          if (payload.phone) m.data.phone = payload.phone;
        }
        if (m.type === 'footer') {
          if (payload.brandName) {
            m.data.brandName = payload.brandName;
            m.data.copyright = `© ${new Date().getFullYear()} ${payload.brandName} 保留所有权利`;
          }
          if (payload.phone || payload.wechatId) {
            const ph = payload.phone || '';
            const wx = payload.wechatId || '';
            m.data.contactSummary = [ph ? `电话：${ph}` : '', wx ? `微信：${wx}` : ''].filter(Boolean).join(' ｜ ') || m.data.contactSummary;
          }
        }
        return m;
      });
      return next;
    });
    notify('全站批量替换已完成，右侧预览已实时更新');
  };

  const handleFormNavClick = () => {
    setNav('forms');
    if (activeProject) {
      const formMod = activeProject.modules.find((m) => m.type === 'inquiry') || activeProject.modules.find((m) => m.type === 'quote');
      if (formMod) setSelectedModuleId(formMod.id);
    }
  };

  const fullscreenHtml = useMemo(() => {
    if (!fullscreenOpen || !activeProject) return '';
    return renderSiteHtml(activeProject, { mode: 'export' });
  }, [fullscreenOpen, activeProject]);

  if (!ready) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, color: '#2563EB', fontWeight: 600 }}>
        <Loader2 size={20} /> 正在加载本地可视化建站工坊…
      </div>
    );
  }

  const isFullCanvasMode = !isMobileViewport && (nav === 'projects' || nav === 'templates' || nav === 'quick');
  const activeTemplate = activeProject ? getTemplateById(activeProject.templateId) : null;

  const renderEditorWorkspaceContent = (section: 'modules' | 'content' | 'theme' | 'assets' | 'forms' | 'export') => {
    if (!activeProject) {
      return <div style={{ color: 'var(--wb-muted)', fontSize: 13 }}>请先新建或打开一个项目。</div>;
    }

    if (section === 'modules') {
      return (
        <ModuleListPanel
          modules={activeProject.modules}
          selectedModuleId={selectedModuleId}
          onSelect={(id, goEdit) => {
            setSelectedModuleId(id);
            if (goEdit) {
              setNav('content');
              setMobileEditSub('content');
            }
          }}
          onAdd={handleAddModule}
          onDelete={handleDeleteModule}
          onDuplicate={handleDuplicateModule}
          onToggleVisible={handleToggleVisible}
          onMove={handleMoveModule}
          onReorder={handleReorderModules}
          onResetModule={handleResetModule}
        />
      );
    }

    if (section === 'content') {
      return (
        <ModuleEditorPanel
          modules={activeProject.modules}
          selectedModuleId={selectedModuleId}
          onSelectModule={(id) => setSelectedModuleId(id)}
          onUpdateModule={handleUpdateModule}
          onResetModule={handleResetModule}
          assets={assets}
          projectId={activeProject.id}
          onAssetAdded={handleAssetAdded}
          compressionMode={compressionMode}
        />
      );
    }

    if (section === 'forms') {
      const formMods = activeProject.modules.filter((m) => m.type === 'inquiry' || m.type === 'quote' || m.type === 'contact');
      const currentFormMod = formMods.find((m) => m.id === selectedModuleId) || formMods[0];
      return (
        <div>
          <div className="wb-group" style={{ background: '#F8FAFC' }}>
            <div className="wb-group-title">询价表单、报价测算与联系方式快捷入口</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {formMods.map((fm) => (
                <button
                  key={fm.id}
                  type="button"
                  className={`wb-btn wb-btn-sm${currentFormMod?.id === fm.id ? ' wb-btn-primary' : ''}`}
                  onClick={() => setSelectedModuleId(fm.id)}
                >
                  {fm.title}
                </button>
              ))}
              {!activeProject.modules.some((m) => m.type === 'quote') && (
                <button type="button" className="wb-btn wb-btn-sm wb-btn-soft" onClick={() => handleAddModule('quote')}>
                  + 添加报价测算器
                </button>
              )}
              {!activeProject.modules.some((m) => m.type === 'inquiry') && (
                <button type="button" className="wb-btn wb-btn-sm wb-btn-soft" onClick={() => handleAddModule('inquiry')}>
                  + 添加留言询价表
                </button>
              )}
            </div>
          </div>
          {currentFormMod && (
            <ModuleEditorPanel
              modules={activeProject.modules}
              selectedModuleId={currentFormMod.id}
              onSelectModule={setSelectedModuleId}
              onUpdateModule={handleUpdateModule}
              onResetModule={handleResetModule}
              assets={assets}
              projectId={activeProject.id}
              onAssetAdded={handleAssetAdded}
              compressionMode={compressionMode}
            />
          )}
        </div>
      );
    }

    if (section === 'theme') {
      return (
        <ThemePanel
          theme={activeProject.theme}
          customThemes={customThemes}
          defaultThemeId={activeTemplate?.themeId || 'business-blue'}
          onChange={(t) => mutateProject((p) => ({ ...p, theme: t }))}
          onSaveCustomTheme={async (t) => {
            await saveCustomTheme(t);
            setCustomThemes(await listCustomThemes());
            notify(`已保存自定义主题「${t.name}」`);
          }}
          onDeleteCustomTheme={async (id) => {
            await deleteCustomTheme(id);
            setCustomThemes(await listCustomThemes());
            notify('已删除自定义主题');
          }}
        />
      );
    }

    if (section === 'assets') {
      return (
        <AssetsPanel
          projectId={activeProject.id}
          assets={assets}
          compressionMode={compressionMode}
          onCompressionModeChange={setCompressionMode}
          onAssetAdded={handleAssetAdded}
          onAssetUpdated={handleAssetUpdated}
          onAssetDeleted={handleAssetDeleted}
          onNotify={notify}
        />
      );
    }

    return (
      <ExportPanel
        project={activeProject}
        onUpdateExportSettings={(patch: Partial<ExportSettings>) =>
          mutateProject((p) => ({ ...p, exportSettings: { ...p.exportSettings, ...patch } }))
        }
        onExportHtml={handleExportHtml}
        onExportProjectBackup={() => void handleExportProjectBackup(activeProject.id)}
        onOpenExportPreview={() => {
          setFullscreenDevice(previewDevice);
          setFullscreenOpen(true);
        }}
        onJumpToModule={(mid) => {
          setSelectedModuleId(mid);
          setNav('content');
          setMobileTab('edit');
          setMobileEditSub('content');
        }}
      />
    );
  };

  return (
    <div className="wb-app">
      {/* PWA Install / Update Banner */}
      {(installPrompt || swUpdateWaiting) && (
        <div className="wb-pwa-banner">
          <span>
            {swUpdateWaiting
              ? '检测到可视化建站工坊新版本，点击刷新即可完成离线更新。'
              : '支持安装为桌面 / 手机 PWA 应用，离线断网也可随时编辑与导出网站。'}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            {swUpdateWaiting && (
              <button type="button" className="wb-btn wb-btn-primary wb-btn-sm" onClick={() => window.location.reload()}>
                <RefreshCw size={12} /> 立即更新
              </button>
            )}
            {installPrompt && (
              <button
                type="button"
                className="wb-btn wb-btn-primary wb-btn-sm"
                onClick={async () => {
                  await installPrompt.prompt();
                  setInstallPrompt(null);
                }}
              >
                <Sparkles size={12} /> 安装为 PWA 应用
              </button>
            )}
          </div>
        </div>
      )}

      {/* Top Global Toolbar */}
      <header className="wb-topbar">
        <div className="wb-topbar-left">
          <div className="wb-logo-mark" title="可视化建站工坊 PWA">VS</div>
          {activeProject && (
            <input
              className="wb-proj-name-input"
              value={activeProject.name}
              aria-label="项目名称"
              onChange={(e) => mutateProject((p) => ({ ...p, name: e.target.value }), false)}
            />
          )}
          <button
            type="button"
            className="wb-btn wb-btn-sm wb-desktop-only"
            onClick={() => setNav('projects')}
          >
            <FolderKanban size={13} /> 项目管理
          </button>
          <button
            type="button"
            className="wb-btn wb-btn-sm wb-desktop-only"
            onClick={() => setNav('templates')}
          >
            <Plus size={13} /> 新建项目
          </button>
          <button
            type="button"
            className="wb-btn wb-btn-sm wb-btn-soft wb-desktop-only"
            onClick={() => setNav('quick')}
          >
            <Zap size={13} /> 快速交付
          </button>
        </div>

        <div className="wb-topbar-center wb-desktop-only">
          <span
            className={`wb-save-pill is-${saveStatus}`}
            style={{ cursor: 'pointer' }}
            title="点击立即手动保存 (Ctrl+S)"
            onClick={() => activeProject && void persistNow(activeProject).then(() => notify('已手动保存'))}
          >
            {saveStatus === 'saving' && <Loader2 size={12} />}
            {saveStatus === 'saved' && <CheckCircle2 size={12} />}
            {saveStatus === 'error' && <AlertCircle size={12} />}
            {saveStatus === 'saving' ? '正在保存…' : saveStatus === 'error' ? '保存失败，点此重试' : '已保存'}
          </span>

          <div style={{ display: 'inline-flex', gap: 4 }}>
            <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" disabled={!history.canUndo} onClick={handleUndo} title="撤销 (Ctrl+Z)">
              <Undo2 size={14} />
            </button>
            <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" disabled={!history.canRedo} onClick={handleRedo} title="重做 (Ctrl+Y)">
              <Redo2 size={14} />
            </button>
          </div>

          <div className="wb-segmented">
            <button type="button" className={`wb-seg-btn${previewDevice === 'desktop' ? ' is-active' : ''}`} onClick={() => setPreviewDevice('desktop')} title="桌面预览">
              <Monitor size={14} />
            </button>
            <button type="button" className={`wb-seg-btn${previewDevice === 'tablet' ? ' is-active' : ''}`} onClick={() => setPreviewDevice('tablet')} title="平板预览">
              <Tablet size={14} />
            </button>
            <button type="button" className={`wb-seg-btn${previewDevice === 'mobile' ? ' is-active' : ''}`} onClick={() => setPreviewDevice('mobile')} title="手机预览">
              <Smartphone size={14} />
            </button>
          </div>

          <button
            type="button"
            className="wb-btn wb-btn-sm"
            onClick={() => {
              setFullscreenDevice(previewDevice);
              setFullscreenOpen(true);
            }}
            title="全屏预览 (Ctrl+P)"
          >
            <Maximize2 size={13} /> 全屏预览
          </button>
        </div>

        <div className="wb-topbar-right">
          {isMobileViewport && (
            <button
              type="button"
              className="wb-btn wb-btn-sm wb-btn-icon"
              onClick={() => activeProject && void persistNow(activeProject).then(() => notify('已保存'))}
              title="保存项目"
            >
              <Save size={14} />
            </button>
          )}
          <button
            type="button"
            className="wb-btn wb-btn-sm wb-btn-icon"
            onClick={() => setSettingsOpen(true)}
            title="设置与全站批量替换"
          >
            <Settings size={15} />
          </button>
          <button type="button" className="wb-btn wb-btn-primary wb-btn-sm" onClick={handleExportHtml}>
            <Download size={14} />
            <span>导出网站</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="wb-body">
        {/* Desktop Left Sidebar */}
        <aside className={`wb-sidebar${sidebarCollapsed ? ' is-collapsed' : ''}`} aria-label="主导航栏">
          <button type="button" className={`wb-nav-item${nav === 'projects' ? ' is-active' : ''}`} onClick={() => setNav('projects')} title="项目管理">
            <FolderKanban size={17} /> <span className="wb-nav-label">项目管理</span>
          </button>
          <button type="button" className={`wb-nav-item${nav === 'templates' ? ' is-active' : ''}`} onClick={() => setNav('templates')} title="模板中心">
            <LayoutTemplate size={17} /> <span className="wb-nav-label">模板中心</span>
          </button>
          <button type="button" className={`wb-nav-item${nav === 'quick' ? ' is-active' : ''}`} onClick={() => setNav('quick')} title="快速交付模式">
            <Zap size={17} /> <span className="wb-nav-label">快速交付</span>
          </button>

          <div className="wb-sidebar-sep" />

          <button type="button" className={`wb-nav-item${nav === 'modules' ? ' is-active' : ''}`} onClick={() => setNav('modules')} title="页面模块">
            <Layers size={17} /> <span className="wb-nav-label">页面模块</span>
          </button>
          <button type="button" className={`wb-nav-item${nav === 'content' ? ' is-active' : ''}`} onClick={() => setNav('content')} title="内容编辑">
            <FileEdit size={17} /> <span className="wb-nav-label">内容编辑</span>
          </button>
          <button type="button" className={`wb-nav-item${nav === 'theme' ? ' is-active' : ''}`} onClick={() => setNav('theme')} title="主题设计">
            <Palette size={17} /> <span className="wb-nav-label">主题设计</span>
          </button>
          <button type="button" className={`wb-nav-item${nav === 'assets' ? ' is-active' : ''}`} onClick={() => setNav('assets')} title="图片素材">
            <ImageIcon size={17} /> <span className="wb-nav-label">图片素材</span>
          </button>
          <button type="button" className={`wb-nav-item${nav === 'forms' ? ' is-active' : ''}`} onClick={handleFormNavClick} title="表单配置">
            <ClipboardList size={17} /> <span className="wb-nav-label">表单与报价</span>
          </button>
          <button type="button" className={`wb-nav-item${nav === 'export' ? ' is-active' : ''}`} onClick={() => setNav('export')} title="导出设置">
            <Download size={17} /> <span className="wb-nav-label">导出设置</span>
          </button>

          <div style={{ marginTop: 'auto', paddingTop: 10 }}>
            <button
              type="button"
              className="wb-nav-item"
              onClick={() => setSidebarCollapsed((c) => !c)}
              title={sidebarCollapsed ? '展开导航栏' : '收起导航栏'}
            >
              {sidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
              <span className="wb-nav-label">收起导航</span>
            </button>
          </div>
        </aside>

        {/* Desktop Full-Canvas Views OR Split Editor + Preview */}
        {!isMobileViewport ? (
          isFullCanvasMode ? (
            nav === 'projects' ? (
              <ProjectsPage
                projects={projects}
                activeProjectId={activeProject?.id || null}
                onOpenProject={openProjectById}
                onCreateNew={() => setNav('templates')}
                onStartQuickDelivery={() => setNav('quick')}
                onRenameProject={async (id, name) => {
                  const target = projects.find((p) => p.id === id);
                  if (!target) return;
                  const updated = await saveProject({ ...target, name });
                  setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
                  if (activeProject?.id === id) setActiveProject(updated);
                  notify('项目已重命名');
                }}
                onDuplicateProject={async (id) => {
                  const copy = await duplicateProject(id);
                  if (!copy) return;
                  setProjects(await listProjects());
                  notify(`已复制项目「${copy.name}」`);
                }}
                onDeleteProject={async (id) => {
                  await deleteProject(id);
                  const remaining = await listProjects();
                  setProjects(remaining);
                  if (activeProject?.id === id) {
                    const next = remaining[0] || null;
                    setActiveProject(next);
                    setAssets(next ? await listAssets(next.id) : []);
                  }
                  notify('项目已删除');
                }}
                onExportBackupSingle={(id) => void handleExportProjectBackup(id)}
                onExportBackupAll={() => void handleExportProjectBackup()}
                onImportBackupFile={handleImportBackupFile}
              />
            ) : nav === 'templates' ? (
              <TemplatesPage
                currentProject={activeProject}
                onCreateFromTemplate={async (tplId) => {
                  const created = createProjectFromTemplate(tplId);
                  await persistNow(created);
                  history.reset();
                  setActiveProject(created);
                  setSelectedModuleId(created.modules[1]?.id || created.modules[0]?.id || null);
                  setAssets([]);
                  setNav('content');
                  notify(`已基于模板创建新项目「${created.name}」`);
                }}
                onApplyTemplateToCurrent={async (tplId, resetContent) => {
                  if (!activeProject) return;
                  await persistNow(activeProject);
                  mutateProject((curr) => applyTemplateToProject(curr, tplId, resetContent));
                  setNav('content');
                  notify(resetContent ? '已切换模板并重置示例内容' : '已切换模板并智能保留您的原有内容与联系方式');
                }}
              />
            ) : (
              <QuickDeliveryPage
                onFinishToAdvanced={async (proj, uploadedAssets) => {
                  await persistNow(proj);
                  for (const a of uploadedAssets) {
                    await saveAsset(a);
                  }
                  history.reset();
                  setActiveProject(proj);
                  setAssets(await listAssets(proj.id));
                  setSelectedModuleId(proj.modules[1]?.id || proj.modules[0]?.id || null);
                  setNav('content');
                  notify('已保存并切入高级可视化编辑模式');
                }}
                onCancel={() => setNav('content')}
                onNotify={notify}
              />
            )
          ) : (
            <>
              <div className="wb-editor-pane" style={{ width: editorWidth }}>
                <div className="wb-pane-header">
                  <h2 className="wb-pane-title">
                    {nav === 'modules' && '页面模块管理'}
                    {nav === 'content' && '模块内容编辑'}
                    {nav === 'theme' && '全局主题设计'}
                    {nav === 'assets' && '本地图片素材库'}
                    {nav === 'forms' && '询价表单与报价配置'}
                    {nav === 'export' && '导出设置与质检'}
                  </h2>
                  {nav === 'content' && (
                    <button type="button" className="wb-btn wb-btn-sm" onClick={() => setNav('modules')}>
                      <Layers size={12} /> 全部模块
                    </button>
                  )}
                </div>
                <div className="wb-pane-scroll">
                  {renderEditorWorkspaceContent(nav as 'modules' | 'content' | 'theme' | 'assets' | 'forms' | 'export')}
                </div>
              </div>

              <div
                className={`wb-resizer${isDraggingSplit ? ' is-dragging' : ''}`}
                onMouseDown={() => setIsDraggingSplit(true)}
                title="左右拖动调整编辑区与预览区宽度"
              />

              {activeProject && (
                <LivePreview
                  project={activeProject}
                  device={previewDevice}
                  onDeviceChange={setPreviewDevice}
                  selectedModuleId={selectedModuleId}
                  onSelectModule={(mid) => {
                    setSelectedModuleId(mid);
                    setNav('content');
                  }}
                  onOpenFullscreen={() => {
                    setFullscreenDevice(previewDevice);
                    setFullscreenOpen(true);
                  }}
                />
              )}
            </>
          )
        ) : (
          /* Mobile 5-tab Clean Adaptive View */
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, width: '100%' }}>
            {mobileTab === 'projects' && (
              <ProjectsPage
                projects={projects}
                activeProjectId={activeProject?.id || null}
                onOpenProject={openProjectById}
                onCreateNew={() => {
                  setMobileTab('theme');
                  setMobileThemeSub('templates');
                }}
                onStartQuickDelivery={() => {
                  setNav('quick');
                  setMobileTab('edit');
                }}
                onRenameProject={async (id, name) => {
                  const target = projects.find((p) => p.id === id);
                  if (!target) return;
                  const updated = await saveProject({ ...target, name });
                  setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
                  if (activeProject?.id === id) setActiveProject(updated);
                }}
                onDuplicateProject={async (id) => {
                  await duplicateProject(id);
                  setProjects(await listProjects());
                  notify('项目已复制');
                }}
                onDeleteProject={async (id) => {
                  await deleteProject(id);
                  const remaining = await listProjects();
                  setProjects(remaining);
                  if (activeProject?.id === id) setActiveProject(remaining[0] || null);
                  notify('项目已删除');
                }}
                onExportBackupSingle={(id) => void handleExportProjectBackup(id)}
                onExportBackupAll={() => void handleExportProjectBackup()}
                onImportBackupFile={handleImportBackupFile}
              />
            )}

            {mobileTab === 'edit' && nav === 'quick' && (
              <QuickDeliveryPage
                onFinishToAdvanced={async (proj, uploadedAssets) => {
                  await persistNow(proj);
                  for (const a of uploadedAssets) await saveAsset(a);
                  setActiveProject(proj);
                  setAssets(await listAssets(proj.id));
                  setNav('content');
                  setMobileEditSub('content');
                }}
                onCancel={() => setNav('content')}
                onNotify={notify}
              />
            )}

            {mobileTab === 'edit' && nav !== 'quick' && (
              <div className="wb-editor-pane" style={{ flex: 1 }}>
                <div className="wb-pane-header">
                  <div className="wb-segmented" style={{ width: '100%' }}>
                    <button type="button" style={{ flex: 1, justifyContent: 'center' }} className={`wb-seg-btn${mobileEditSub === 'modules' ? ' is-active' : ''}`} onClick={() => setMobileEditSub('modules')}>
                      页面模块
                    </button>
                    <button type="button" style={{ flex: 1, justifyContent: 'center' }} className={`wb-seg-btn${mobileEditSub === 'content' ? ' is-active' : ''}`} onClick={() => setMobileEditSub('content')}>
                      内容编辑
                    </button>
                    <button type="button" style={{ flex: 1, justifyContent: 'center' }} className={`wb-seg-btn${mobileEditSub === 'forms' ? ' is-active' : ''}`} onClick={() => setMobileEditSub('forms')}>
                      表单报价
                    </button>
                  </div>
                </div>
                <div className="wb-pane-scroll">{renderEditorWorkspaceContent(mobileEditSub)}</div>
              </div>
            )}

            {mobileTab === 'preview' && activeProject && (
              <LivePreview
                project={activeProject}
                device="mobile"
                onDeviceChange={setPreviewDevice}
                selectedModuleId={selectedModuleId}
                onSelectModule={(mid) => {
                  setSelectedModuleId(mid);
                  setMobileTab('edit');
                  setMobileEditSub('content');
                }}
                onOpenFullscreen={() => {
                  setFullscreenDevice('mobile');
                  setFullscreenOpen(true);
                }}
              />
            )}

            {mobileTab === 'theme' && (
              <div className="wb-editor-pane" style={{ flex: 1 }}>
                <div className="wb-pane-header">
                  <div className="wb-segmented" style={{ width: '100%' }}>
                    <button type="button" style={{ flex: 1, justifyContent: 'center' }} className={`wb-seg-btn${mobileThemeSub === 'theme' ? ' is-active' : ''}`} onClick={() => setMobileThemeSub('theme')}>
                      主题配色
                    </button>
                    <button type="button" style={{ flex: 1, justifyContent: 'center' }} className={`wb-seg-btn${mobileThemeSub === 'templates' ? ' is-active' : ''}`} onClick={() => setMobileThemeSub('templates')}>
                      12套模板中心
                    </button>
                  </div>
                </div>
                {mobileThemeSub === 'theme' ? (
                  <div className="wb-pane-scroll">{renderEditorWorkspaceContent('theme')}</div>
                ) : (
                  <TemplatesPage
                    currentProject={activeProject}
                    onCreateFromTemplate={async (tplId) => {
                      const created = createProjectFromTemplate(tplId);
                      await persistNow(created);
                      setActiveProject(created);
                      setAssets([]);
                      setMobileTab('edit');
                      notify(`已创建项目「${created.name}」`);
                    }}
                    onApplyTemplateToCurrent={async (tplId, resetContent) => {
                      if (!activeProject) return;
                      await persistNow(activeProject);
                      mutateProject((curr) => applyTemplateToProject(curr, tplId, resetContent));
                      setMobileTab('preview');
                      notify('模板已切换');
                    }}
                  />
                )}
              </div>
            )}

            {mobileTab === 'export' && (
              <div className="wb-editor-pane" style={{ flex: 1 }}>
                <div className="wb-pane-header">
                  <div className="wb-segmented" style={{ width: '100%' }}>
                    <button type="button" style={{ flex: 1, justifyContent: 'center' }} className={`wb-seg-btn${mobileExportSub === 'export' ? ' is-active' : ''}`} onClick={() => setMobileExportSub('export')}>
                      导出独立 HTML
                    </button>
                    <button type="button" style={{ flex: 1, justifyContent: 'center' }} className={`wb-seg-btn${mobileExportSub === 'assets' ? ' is-active' : ''}`} onClick={() => setMobileExportSub('assets')}>
                      图片素材管理
                    </button>
                  </div>
                </div>
                <div className="wb-pane-scroll">{renderEditorWorkspaceContent(mobileExportSub)}</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile Bottom Safe-Area Tab Navigation */}
      <nav className="wb-mobile-nav" aria-label="手机端底部导航">
        <button type="button" className={`wb-mobile-tab${mobileTab === 'projects' ? ' is-active' : ''}`} onClick={() => setMobileTab('projects')}>
          <FolderKanban size={18} />
          <span>项目</span>
        </button>
        <button type="button" className={`wb-mobile-tab${mobileTab === 'edit' ? ' is-active' : ''}`} onClick={() => { setNav('content'); setMobileTab('edit'); }}>
          <FileEdit size={18} />
          <span>编辑</span>
        </button>
        <button type="button" className={`wb-mobile-tab${mobileTab === 'preview' ? ' is-active' : ''}`} onClick={() => setMobileTab('preview')}>
          <Eye size={18} />
          <span>预览</span>
        </button>
        <button type="button" className={`wb-mobile-tab${mobileTab === 'theme' ? ' is-active' : ''}`} onClick={() => setMobileTab('theme')}>
          <Palette size={18} />
          <span>主题</span>
        </button>
        <button type="button" className={`wb-mobile-tab${mobileTab === 'export' ? ' is-active' : ''}`} onClick={() => setMobileTab('export')}>
          <Download size={18} />
          <span>导出</span>
        </button>
      </nav>

      {/* Fullscreen Clean Export Preview Modal */}
      {fullscreenOpen && activeProject && (
        <div className="wb-modal-mask" onClick={() => setFullscreenOpen(false)}>
          <div className="wb-modal is-wide" onClick={(e) => e.stopPropagation()}>
            <div className="wb-modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <strong>纯净交付预览（与导出独立 HTML 100% 一致）</strong>
                <div className="wb-segmented">
                  <button type="button" className={`wb-seg-btn${fullscreenDevice === 'desktop' ? ' is-active' : ''}`} onClick={() => setFullscreenDevice('desktop')}><Monitor size={13} /> 电脑</button>
                  <button type="button" className={`wb-seg-btn${fullscreenDevice === 'tablet' ? ' is-active' : ''}`} onClick={() => setFullscreenDevice('tablet')}><Tablet size={13} /> 平板</button>
                  <button type="button" className={`wb-seg-btn${fullscreenDevice === 'mobile' ? ' is-active' : ''}`} onClick={() => setFullscreenDevice('mobile')}><Smartphone size={13} /> 手机</button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="wb-btn wb-btn-primary wb-btn-sm" onClick={handleExportHtml}>
                  <Download size={13} /> 立即导出 HTML
                </button>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" onClick={() => setFullscreenOpen(false)}>
                  <X size={16} />
                </button>
              </div>
            </div>
            <div style={{ flex: 1, background: '#E2E8F0', display: 'flex', justifyContent: 'center', padding: fullscreenDevice === 'desktop' ? 0 : 16, overflow: 'auto' }}>
              <iframe
                title="全屏交付预览"
                srcDoc={fullscreenHtml}
                allow="clipboard-write"
                sandbox="allow-scripts allow-forms allow-popups allow-modals"
                style={{
                  width: fullscreenDevice === 'mobile' ? 390 : fullscreenDevice === 'tablet' ? 768 : '100%',
                  height: '100%',
                  border: 'none',
                  background: '#FFFFFF',
                  borderRadius: fullscreenDevice === 'desktop' ? 0 : 14,
                  boxShadow: fullscreenDevice === 'desktop' ? 'none' : '0 14px 40px rgba(0,0,0,0.2)',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Efficiency & Settings Modal */}
      <EfficiencyModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onBatchReplace={handleBatchReplace}
        onResetToTemplate={() => {
          if (!activeProject) return;
          mutateProject((curr) => applyTemplateToProject(curr, curr.templateId, true));
          notify('已恢复当前模板初始内容（可 Ctrl+Z 撤销）');
        }}
        onExportAllBackup={() => void handleExportProjectBackup()}
        onImportBackupFile={handleImportBackupFile}
        onClearAllLocalData={async () => {
          await clearAllLocalData();
          const freshDemos = createDemoProjects();
          for (const d of freshDemos) await saveProject(d);
          await setMeta('seeded_demos_v1', true);
          const all = await listProjects();
          setProjects(all);
          setActiveProject(all[0] || null);
          setAssets([]);
          setCustomThemes([]);
          history.reset();
          notify('已清空全部本地数据并重置为初始演示项目');
        }}
      />

      {toast && (
        <div className="wb-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
