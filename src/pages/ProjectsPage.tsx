import React, { useRef, useState } from 'react';
import {
  Plus,
  Search,
  Copy,
  Trash2,
  FolderOpen,
  Download,
  Upload,
  Zap,
  Edit3,
  Clock,
  Check,
} from 'lucide-react';
import type { SiteProject } from '../types/site';
import { formatDateTime } from '../utils/id';

interface ProjectsPageProps {
  projects: SiteProject[];
  activeProjectId: string | null;
  onOpenProject: (id: string) => void;
  onCreateNew: () => void;
  onStartQuickDelivery: () => void;
  onRenameProject: (id: string, name: string) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onExportBackupSingle: (id: string) => void;
  onExportBackupAll: () => void;
  onImportBackupFile: (file: File) => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  projects,
  activeProjectId,
  onOpenProject,
  onCreateNew,
  onStartQuickDelivery,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  onExportBackupSingle,
  onExportBackupAll,
  onImportBackupFile,
}) => {
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<SiteProject | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const filtered = projects.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
  });

  const startRename = (p: SiteProject) => {
    setEditingId(p.id);
    setEditingName(p.name);
  };

  const commitRename = () => {
    if (editingId && editingName.trim()) {
      onRenameProject(editingId, editingName.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="wb-full-pane">
      <div style={{ maxWidth: 1220, margin: '0 auto' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 22, margin: '0 0 4px' }}>本地项目管理中心</h1>
            <p style={{ fontSize: 13, color: 'var(--wb-muted)', margin: 0 }}>
              所有项目与上传图片保存在本机 IndexedDB，支持断网编辑、JSON 完整备份与一键导出独立 HTML。
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" className="wb-btn wb-btn-soft" onClick={onStartQuickDelivery}>
              <Zap size={14} /> 10分钟快速交付向导
            </button>
            <button type="button" className="wb-btn wb-btn-primary" onClick={onCreateNew}>
              <Plus size={15} /> 新建项目
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            marginBottom: 18,
            padding: 12,
            background: '#FFFFFF',
            borderRadius: 12,
            border: '1px solid var(--wb-border)',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 380 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: '#94A3B8' }} />
            <input
              className="wb-input"
              style={{ paddingLeft: 32 }}
              value={query}
              placeholder="搜索项目名称或说明…"
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) onImportBackupFile(f);
              }}
            />
            <button type="button" className="wb-btn wb-btn-sm" onClick={() => importRef.current?.click()}>
              <Upload size={13} /> 导入项目 JSON 备份
            </button>
            <button type="button" className="wb-btn wb-btn-sm" onClick={onExportBackupAll}>
              <Download size={13} /> 备份全部项目 ({projects.length})
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="wb-group" style={{ textAlign: 'center', padding: 48 }}>
            <p style={{ color: 'var(--wb-muted)', marginBottom: 14 }}>没有找到匹配的项目。</p>
            <button type="button" className="wb-btn wb-btn-primary" onClick={onCreateNew}>
              <Plus size={14} /> 从模板创建新项目
            </button>
          </div>
        ) : (
          <div className="wb-grid-cards">
            {filtered.map((p) => {
              const isActive = p.id === activeProjectId;
              return (
                <article
                  key={p.id}
                  className="wb-card"
                  style={isActive ? { borderColor: 'var(--wb-primary)', boxShadow: '0 0 0 2px rgba(37,99,235,0.16)' } : undefined}
                >
                  <div className="wb-card-cover" style={{ cursor: 'pointer' }} onClick={() => onOpenProject(p.id)}>
                    {p.coverImage && <img src={p.coverImage} alt={p.name} />}
                    <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6 }}>
                      {isActive && <span className="wb-badge" style={{ background: '#2563EB', color: '#FFFFFF' }}>当前打开</span>}
                      {p.isDemo && <span className="wb-badge" style={{ background: 'rgba(15,23,42,0.75)', color: '#FFFFFF' }}>虚构示例</span>}
                    </div>
                  </div>
                  <div style={{ padding: 14, display: 'flex', flexDirection: 'column', flex: 1 }}>
                    {editingId === p.id ? (
                      <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                        <input
                          className="wb-input"
                          value={editingName}
                          autoFocus
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && commitRename()}
                        />
                        <button type="button" className="wb-btn wb-btn-primary wb-btn-sm wb-btn-icon" onClick={commitRename}>
                          <Check size={13} />
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
                        <strong style={{ fontSize: 15, lineHeight: 1.3 }}>{p.name}</strong>
                        <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" title="重命名" onClick={() => startRename(p)}>
                          <Edit3 size={12} />
                        </button>
                      </div>
                    )}
                    <p style={{ fontSize: 12, color: 'var(--wb-muted)', margin: '0 0 10px', flex: 1, lineHeight: 1.5 }}>
                      {p.description || '可视化建站项目'}
                    </p>
                    <div style={{ fontSize: 11, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 12 }}>
                      <Clock size={12} />
                      <span>更新于 {formatDateTime(p.updatedAt)} · {p.modules.length} 个模块</span>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button type="button" className="wb-btn wb-btn-primary wb-btn-sm" style={{ flex: 1 }} onClick={() => onOpenProject(p.id)}>
                        <FolderOpen size={13} /> 打开编辑
                      </button>
                      <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" title="复制项目" onClick={() => onDuplicateProject(p.id)}>
                        <Copy size={13} />
                      </button>
                      <button type="button" className="wb-btn wb-btn-sm wb-btn-icon" title="导出该项目 JSON 备份" onClick={() => onExportBackupSingle(p.id)}>
                        <Download size={13} />
                      </button>
                      <button
                        type="button"
                        className="wb-btn wb-btn-sm wb-btn-danger wb-btn-icon"
                        title="删除项目"
                        onClick={() => setDeleteTarget(p)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {deleteTarget && (
        <div className="wb-modal-mask" onClick={() => setDeleteTarget(null)}>
          <div className="wb-modal" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="wb-modal-head">
              <strong>确认删除项目</strong>
            </div>
            <div className="wb-modal-body">
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
                确定要删除项目 <strong>「{deleteTarget.name}」</strong> 及其关联的本地上传图片吗？此操作无法撤销，建议先导出 JSON 备份。
              </p>
            </div>
            <div className="wb-modal-foot">
              <button type="button" className="wb-btn" onClick={() => setDeleteTarget(null)}>取消</button>
              <button
                type="button"
                className="wb-btn wb-btn-danger"
                onClick={() => {
                  onDeleteProject(deleteTarget.id);
                  setDeleteTarget(null);
                }}
              >
                确认永久删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
