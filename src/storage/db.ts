import type { AssetItem, ProjectBackupBundle, SiteProject, ThemeConfig } from '../types/site';
import { SCHEMA_VERSION } from '../types/site';
import { deepClone, uid } from '../utils/id';

const DB_NAME = 'visual_site_builder_db';
const DB_VERSION = 1;

const STORE_PROJECTS = 'projects';
const STORE_ASSETS = 'assets';
const STORE_CUSTOM_THEMES = 'custom_themes';
const STORE_META = 'meta';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('当前环境不支持 IndexedDB'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        const ps = db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
        ps.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_ASSETS)) {
        const as = db.createObjectStore(STORE_ASSETS, { keyPath: 'id' });
        as.createIndex('projectId', 'projectId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_CUSTOM_THEMES)) {
        db.createObjectStore(STORE_CUSTOM_THEMES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('打开本地数据库失败'));
  });
  return dbPromise;
}

function txRequest<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('数据库请求失败'));
  });
}

function waitTx(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('数据库事务失败'));
    tx.onabort = () => reject(tx.error || new Error('数据库事务中止'));
  });
}

export function migrateProject(raw: SiteProject): SiteProject {
  const project = deepClone(raw);
  if (!project.schemaVersion || project.schemaVersion < SCHEMA_VERSION) {
    project.schemaVersion = SCHEMA_VERSION;
  }
  if (!project.exportSettings) {
    project.exportSettings = {
      fileName: 'index.html',
      siteTitle: project.name || '我的网站',
      siteDescription: project.description || '',
      siteKeywords: '',
      shareTitle: project.name || '我的网站',
      shareDescription: project.description || '',
      brandName: project.name || '我的品牌',
      showFooter: true,
      minifyCode: false,
      keepComments: true,
      imageQuality: 0.85,
    };
  }
  return project;
}

export async function getMeta<T>(key: string): Promise<T | null> {
  const db = await openDB();
  const tx = db.transaction(STORE_META, 'readonly');
  const rec = await txRequest<{ key: string; value: T } | undefined>(tx.objectStore(STORE_META).get(key));
  return rec ? rec.value : null;
}

export async function setMeta<T>(key: string, value: T): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_META, 'readwrite');
  tx.objectStore(STORE_META).put({ key, value });
  await waitTx(tx);
}

export async function listProjects(): Promise<SiteProject[]> {
  const db = await openDB();
  const tx = db.transaction(STORE_PROJECTS, 'readonly');
  const all = await txRequest<SiteProject[]>(tx.objectStore(STORE_PROJECTS).getAll());
  return all.map(migrateProject).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getProject(id: string): Promise<SiteProject | null> {
  const db = await openDB();
  const tx = db.transaction(STORE_PROJECTS, 'readonly');
  const rec = await txRequest<SiteProject | undefined>(tx.objectStore(STORE_PROJECTS).get(id));
  return rec ? migrateProject(rec) : null;
}

export async function saveProject(project: SiteProject): Promise<SiteProject> {
  const db = await openDB();
  const updated: SiteProject = {
    ...project,
    schemaVersion: SCHEMA_VERSION,
    updatedAt: Date.now(),
  };
  const tx = db.transaction(STORE_PROJECTS, 'readwrite');
  tx.objectStore(STORE_PROJECTS).put(updated);
  await waitTx(tx);
  return updated;
}

export async function deleteProject(id: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction([STORE_PROJECTS, STORE_ASSETS], 'readwrite');
  tx.objectStore(STORE_PROJECTS).delete(id);
  const assetStore = tx.objectStore(STORE_ASSETS);
  const idx = assetStore.index('projectId');
  const keys = await txRequest<IDBValidKey[]>(idx.getAllKeys(id));
  for (const key of keys) {
    assetStore.delete(key);
  }
  await waitTx(tx);
}

export async function duplicateProject(sourceId: string): Promise<SiteProject | null> {
  const src = await getProject(sourceId);
  if (!src) return null;
  const now = Date.now();
  const newId = uid('proj');
  const copy: SiteProject = {
    ...deepClone(src),
    id: newId,
    name: `${src.name}（副本）`,
    isDemo: false,
    createdAt: now,
    updatedAt: now,
  };
  const assets = await listAssets(sourceId);
  const db = await openDB();
  const tx = db.transaction([STORE_PROJECTS, STORE_ASSETS], 'readwrite');
  tx.objectStore(STORE_PROJECTS).put(copy);
  const assetStore = tx.objectStore(STORE_ASSETS);
  for (const a of assets) {
    assetStore.put({
      ...deepClone(a),
      id: uid('img'),
      projectId: newId,
    });
  }
  await waitTx(tx);
  return copy;
}

export async function listAssets(projectId: string): Promise<AssetItem[]> {
  const db = await openDB();
  const tx = db.transaction(STORE_ASSETS, 'readonly');
  const idx = tx.objectStore(STORE_ASSETS).index('projectId');
  const items = await txRequest<AssetItem[]>(idx.getAll(projectId));
  return items.sort((a, b) => a.order - b.order || b.createdAt - a.createdAt);
}

export async function saveAsset(asset: AssetItem): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_ASSETS, 'readwrite');
  tx.objectStore(STORE_ASSETS).put(asset);
  await waitTx(tx);
}

export async function deleteAsset(assetId: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_ASSETS, 'readwrite');
  tx.objectStore(STORE_ASSETS).delete(assetId);
  await waitTx(tx);
}

export async function listCustomThemes(): Promise<ThemeConfig[]> {
  const db = await openDB();
  const tx = db.transaction(STORE_CUSTOM_THEMES, 'readonly');
  return txRequest<ThemeConfig[]>(tx.objectStore(STORE_CUSTOM_THEMES).getAll());
}

export async function saveCustomTheme(theme: ThemeConfig): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_CUSTOM_THEMES, 'readwrite');
  tx.objectStore(STORE_CUSTOM_THEMES).put({ ...theme, isCustom: true });
  await waitTx(tx);
}

export async function deleteCustomTheme(id: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_CUSTOM_THEMES, 'readwrite');
  tx.objectStore(STORE_CUSTOM_THEMES).delete(id);
  await waitTx(tx);
}

export async function exportProjectBackup(projectId?: string): Promise<ProjectBackupBundle> {
  const projects = projectId
    ? (await getProject(projectId))
      ? [await getProject(projectId) as SiteProject]
      : []
    : await listProjects();

  const entries: ProjectBackupBundle['projects'] = [];
  for (const project of projects) {
    const assets = await listAssets(project.id);
    entries.push({ project, assets });
  }

  return {
    format: 'visual-site-builder-backup',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    projects: entries,
  };
}

export function validateBackupBundle(raw: unknown): { valid: boolean; error?: string; bundle?: ProjectBackupBundle } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: '备份文件格式无效：不是合法的 JSON 对象' };
  }
  const obj = raw as Record<string, unknown>;
  if (obj.format !== 'visual-site-builder-backup') {
    return { valid: false, error: '文件标识不匹配：请选择由「可视化建站工坊」导出的项目备份 JSON 文件' };
  }
  if (!Array.isArray(obj.projects) || obj.projects.length === 0) {
    return { valid: false, error: '备份文件中未包含任何有效项目数据' };
  }
  for (const entry of obj.projects) {
    if (!entry || typeof entry !== 'object') {
      return { valid: false, error: '备份中包含损坏的项目条目' };
    }
    const e = entry as Record<string, unknown>;
    const proj = e.project as Record<string, unknown> | undefined;
    if (!proj || typeof proj.name !== 'string' || !Array.isArray(proj.modules) || !proj.theme) {
      return { valid: false, error: '项目数据结构不完整（缺少名称、主题或模块数组）' };
    }
  }
  return { valid: true, bundle: raw as ProjectBackupBundle };
}

export async function importProjectBackup(bundle: ProjectBackupBundle): Promise<SiteProject[]> {
  const imported: SiteProject[] = [];
  const db = await openDB();
  const tx = db.transaction([STORE_PROJECTS, STORE_ASSETS], 'readwrite');
  const pStore = tx.objectStore(STORE_PROJECTS);
  const aStore = tx.objectStore(STORE_ASSETS);

  for (const entry of bundle.projects) {
    const migrated = migrateProject(entry.project);
    const newId = uid('proj');
    const now = Date.now();
    const projectToSave: SiteProject = {
      ...migrated,
      id: newId,
      isDemo: false,
      updatedAt: now,
      createdAt: migrated.createdAt || now,
    };
    pStore.put(projectToSave);
    if (Array.isArray(entry.assets)) {
      for (const asset of entry.assets) {
        aStore.put({
          ...asset,
          id: uid('img'),
          projectId: newId,
        });
      }
    }
    imported.push(projectToSave);
  }
  await waitTx(tx);
  return imported;
}

export async function clearAllLocalData(): Promise<void> {
  const db = await openDB();
  const tx = db.transaction([STORE_PROJECTS, STORE_ASSETS, STORE_CUSTOM_THEMES, STORE_META], 'readwrite');
  tx.objectStore(STORE_PROJECTS).clear();
  tx.objectStore(STORE_ASSETS).clear();
  tx.objectStore(STORE_CUSTOM_THEMES).clear();
  tx.objectStore(STORE_META).clear();
  await waitTx(tx);
}
