import React, { useState } from 'react';
import {
  Plus,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  GripVertical,
  RotateCcw,
} from 'lucide-react';
import type { ModuleType, SiteModule } from '../types/site';
import { MODULE_LIST, MODULE_REGISTRY } from '../modules/registry';

interface ModuleListPanelProps {
  modules: SiteModule[];
  selectedModuleId: string | null;
  onSelect: (id: string, switchToEdit?: boolean) => void;
  onAdd: (type: ModuleType) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onToggleVisible: (id: string) => void;
  onMove: (index: number, dir: -1 | 1) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onResetModule: (id: string) => void;
}

export const ModuleListPanel: React.FC<ModuleListPanelProps> = ({
  modules,
  selectedModuleId,
  onSelect,
  onAdd,
  onDelete,
  onDuplicate,
  onToggleVisible,
  onMove,
  onReorder,
  onResetModule,
}) => {
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ fontSize: 12, color: 'var(--wb-muted)' }}>
          共 {modules.length} 个模块（支持拖拽或上下箭头排序）
        </div>
        <button
          type="button"
          className="wb-btn wb-btn-primary wb-btn-sm"
          onClick={() => setShowAddMenu((v) => !v)}
        >
          <Plus size={14} />
          添加模块
        </button>
      </div>

      {showAddMenu && (
        <div className="wb-group" style={{ background: '#F8FAFC', borderColor: 'var(--wb-primary-border)' }}>
          <div className="wb-group-title">
            <span>选择要添加到页面的新模块</span>
            <button type="button" className="wb-btn wb-btn-sm" onClick={() => setShowAddMenu(false)}>
              收起
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {MODULE_LIST.map((m) => (
              <button
                key={m.type}
                type="button"
                className="wb-btn"
                style={{ justifyContent: 'flex-start', flexDirection: 'column', alignItems: 'flex-start', padding: '8px 10px', height: 'auto', whiteSpace: 'normal', textAlign: 'left' }}
                onClick={() => {
                  onAdd(m.type);
                  setShowAddMenu(false);
                }}
              >
                <span style={{ fontWeight: 600, fontSize: 12 }}>{m.label}</span>
                <span style={{ fontSize: 11, color: 'var(--wb-muted)', lineHeight: 1.3 }}>{m.category}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        {modules.map((mod, idx) => {
          const meta = MODULE_REGISTRY[mod.type];
          const isSelected = mod.id === selectedModuleId;
          return (
            <div
              key={mod.id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => {
                e.preventDefault();
                if (overIndex !== idx) setOverIndex(idx);
              }}
              onDragLeave={() => setOverIndex(null)}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIndex !== null && dragIndex !== idx) {
                  onReorder(dragIndex, idx);
                }
                setDragIndex(null);
                setOverIndex(null);
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setOverIndex(null);
              }}
              className={`wb-mod-row${isSelected ? ' is-selected' : ''}${!mod.visible ? ' is-hidden' : ''}${overIndex === idx && dragIndex !== idx ? ' is-drag-over' : ''}`}
              onClick={() => onSelect(mod.id, true)}
            >
              <GripVertical size={15} color="#94A3B8" style={{ flexShrink: 0, cursor: 'grab' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {mod.title || meta?.label}
                </div>
                <div style={{ fontSize: 11, color: 'var(--wb-muted)' }}>
                  {meta?.label} {!mod.visible ? '· 已隐藏' : ''}
                </div>
              </div>
              <div
                style={{ display: 'flex', alignItems: 'center', gap: 3 }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="wb-btn wb-btn-sm wb-btn-icon"
                  disabled={idx === 0}
                  title="上移"
                  onClick={() => onMove(idx, -1)}
                >
                  <ArrowUp size={12} />
                </button>
                <button
                  type="button"
                  className="wb-btn wb-btn-sm wb-btn-icon"
                  disabled={idx === modules.length - 1}
                  title="下移"
                  onClick={() => onMove(idx, 1)}
                >
                  <ArrowDown size={12} />
                </button>
                <button
                  type="button"
                  className="wb-btn wb-btn-sm wb-btn-icon"
                  title={mod.visible ? '隐藏模块' : '显示模块'}
                  onClick={() => onToggleVisible(mod.id)}
                >
                  {mod.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                </button>
                <button
                  type="button"
                  className="wb-btn wb-btn-sm wb-btn-icon"
                  title="复制模块"
                  onClick={() => onDuplicate(mod.id)}
                >
                  <Copy size={12} />
                </button>
                <button
                  type="button"
                  className="wb-btn wb-btn-sm wb-btn-icon"
                  title="恢复模块默认设置"
                  onClick={() => onResetModule(mod.id)}
                >
                  <RotateCcw size={12} />
                </button>
                <button
                  type="button"
                  className="wb-btn wb-btn-sm wb-btn-icon wb-btn-danger"
                  title="删除模块"
                  onClick={() => onDelete(mod.id)}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
