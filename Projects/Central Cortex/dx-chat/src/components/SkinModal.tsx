import React, { useRef, useState } from 'react';
import { X, Palette, Upload, Download, Trash2, Check, Plus, Save } from 'lucide-react';
import { useThemeStore } from '../lib/themes/store';
import { loadSkinFromZip, exportSkinToZip } from '../lib/themes/engine';
import type { DXSkin, DXSkinTokens } from '../lib/themes/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const SkinModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { activeSkinId, allSkins, setSkin, installSkin, removeSkin } = useThemeStore();
  const [activeTab, setActiveTab] = useState<'browse' | 'create'>('browse');
  const [editBase, setEditBase] = useState<DXSkin | null>(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const skins = allSkins();

  const handleApply = (id: string) => {
    setSkin(id);
  };

  const handleImportClick = () => {
    setImportError(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.dxskin')) {
      setImportError('File must be a .dxskin file');
      return;
    }
    setImporting(true);
    setImportError(null);
    try {
      const buffer = await file.arrayBuffer();
      const skin = await loadSkinFromZip(buffer);
      installSkin(skin);
    } catch (err) {
      setImportError((err as Error).message);
    } finally {
      setImporting(false);
      // Reset so same file can be re-imported
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleExport = async (skin: DXSkin) => {
    await exportSkinToZip(skin);
  };

  const handleClose = () => {
    onClose();
  };

  const builtinSkins = skins.filter((s) => s.builtin);
  const communitySkins = skins.filter((s) => !s.builtin);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div
        className="bg-aim-bg-secondary border border-aim-border rounded-[--radius-lg] shadow-lg w-full max-w-2xl max-h-[85vh] flex flex-col"
      >
        {/* Header */}
        <div className="p-4 border-b border-aim-border flex justify-between items-center flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <Palette size={18} className="text-aim-accent" />
            <h2 className="font-bold text-[length:--font-size-base] text-aim-text-primary">
              Skins & Themes
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {/* Tabs */}
            <div className="flex rounded-[--radius-sm] border border-aim-border overflow-hidden text-[length:--font-size-xs]">
              <button
                className={`px-3 py-1.5 font-medium transition-colors ${activeTab === 'browse' ? 'bg-aim-accent text-aim-text-inverse' : 'bg-aim-bg-surface text-aim-text-muted hover:text-aim-text-primary'}`}
                onClick={() => setActiveTab('browse')}
              >
                Browse
              </button>
              <button
                className={`px-3 py-1.5 font-medium transition-colors flex items-center gap-1 ${activeTab === 'create' ? 'bg-aim-accent text-aim-text-inverse' : 'bg-aim-bg-surface text-aim-text-muted hover:text-aim-text-primary'}`}
                onClick={() => { setActiveTab('create'); }}
              >
                <Plus size={12} />
                Create
              </button>
            </div>
            <button
              className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-text-primary transition-colors"
              onClick={handleClose}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6" style={{ display: activeTab === 'browse' ? undefined : 'none' }}>
          {/* Built-in Themes */}
          <section>
            <h3 className="text-[length:--font-size-xs] font-semibold uppercase tracking-wider text-aim-text-muted mb-3">
              Built-in Themes
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {builtinSkins.map((skin) => (
                <SkinCard
                  key={skin.id}
                  skin={skin}
                  isActive={activeSkinId === skin.id}
                  onApply={() => handleApply(skin.id)}
                  onExport={() => handleExport(skin)}
                  onEdit={() => { setEditBase(skin); setActiveTab('create'); }}
                />
              ))}
            </div>
          </section>

          {/* Community Skins */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[length:--font-size-xs] font-semibold uppercase tracking-wider text-aim-text-muted">
                Community Skins
              </h3>
              <button
                className="flex items-center gap-1.5 text-[length:--font-size-xs] bg-aim-accent hover:bg-aim-accent-hover text-aim-text-inverse px-3 py-1.5 rounded-[--radius-sm] font-medium transition-colors disabled:opacity-60"
                onClick={handleImportClick}
                disabled={importing}
              >
                <Upload size={13} />
                {importing ? 'Importing…' : 'Import .dxskin'}
              </button>
            </div>

            {importError && (
              <div className="mb-3 p-2.5 bg-aim-red-subtle border border-aim-red text-aim-red rounded-[--radius-sm] text-[length:--font-size-xs]">
                {importError}
              </div>
            )}

            {communitySkins.length === 0 ? (
              <div className="border-2 border-dashed border-aim-border rounded-[--radius-md] p-8 text-center">
                <Upload size={28} className="mx-auto mb-3 text-aim-text-muted opacity-40" />
                <p className="text-[length:--font-size-sm] text-aim-text-muted mb-1">No community skins installed</p>
                <p className="text-[length:--font-size-xs] text-aim-text-muted opacity-60">
                  Import a <code className="bg-aim-bg-surface px-1 py-0.5 rounded">.dxskin</code> file to get started
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {communitySkins.map((skin) => (
                  <SkinCard
                    key={skin.id}
                    skin={skin}
                    isActive={activeSkinId === skin.id}
                    onApply={() => handleApply(skin.id)}
                    onExport={() => handleExport(skin)}
                    onEdit={() => { setEditBase(skin); setActiveTab('create'); }}
                    onDelete={() => removeSkin(skin.id)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Format Guide */}
          <section className="border-t border-aim-border-subtle pt-4">
            <h3 className="text-[length:--font-size-xs] font-semibold uppercase tracking-wider text-aim-text-muted mb-2">
              Create Your Own Skin
            </h3>
            <p className="text-[length:--font-size-xs] text-aim-text-muted leading-relaxed mb-2">
              Use the{' '}
              <button
                className="text-aim-accent underline"
                onClick={() => { setEditBase(null); setActiveTab('create'); }}
              >
                Create tab
              </button>{' '}
              to build a custom skin with a live color editor, then save or export it as a{' '}
              <code className="bg-aim-bg-surface px-1 py-0.5 rounded text-aim-accent">.dxskin</code> file.
            </p>
          </section>
        </div>

        {/* Create tab */}
        {activeTab === 'create' && (
          <SkinEditor
            allSkins={skins}
            base={editBase}
            onSave={(skin) => { installSkin(skin); setActiveTab('browse'); }}
            onExport={handleExport}
          />
        )}

        {/* Footer */}
        <div className="p-4 border-t border-aim-border flex justify-between items-center flex-shrink-0">
          <span className="text-[length:--font-size-xs] text-aim-text-muted">
            {skins.length} skin{skins.length !== 1 ? 's' : ''} available
          </span>
          <button
            className="bg-aim-bg-surface hover:bg-aim-bg-elevated text-aim-text-primary px-4 py-2 rounded-[--radius-md] text-[length:--font-size-sm] font-medium transition-colors border border-aim-border"
            onClick={handleClose}
          >
            Close
          </button>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".dxskin"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
};

/* ── Skin Card ──────────────────────────────────────────────────── */

interface SkinCardProps {
  skin: DXSkin;
  isActive: boolean;
  onApply: () => void;
  onExport: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

const SkinCard: React.FC<SkinCardProps> = ({
  skin,
  isActive,
  onApply,
  onExport,
  onEdit,
  onDelete,
}) => {
  return (
    <div
      className={`relative rounded-[--radius-md] border overflow-hidden cursor-pointer transition-all group ${
        isActive
          ? 'border-aim-accent shadow-[0_0_0_2px_var(--color-aim-accent)]'
          : 'border-aim-border hover:border-aim-border-focus'
      }`}
      onClick={onApply}
    >
      {/* Color swatch preview */}
      <SkinSwatch skin={skin} />

      {/* Info */}
      <div className="p-2.5 bg-aim-bg-surface">
        <div className="flex items-start justify-between gap-1">
          <div className="min-w-0">
            <div className="font-semibold text-[length:--font-size-xs] text-aim-text-primary truncate">
              {skin.name}
            </div>
            <div className="text-[length:--font-size-xs] text-aim-text-muted truncate">
              {skin.colorScheme === 'light' ? '☀ Light' : '🌙 Dark'} · {skin.author}
            </div>
          </div>
          {isActive && (
            <span className="flex-shrink-0 bg-aim-accent text-aim-text-inverse rounded-full p-0.5">
              <Check size={11} />
            </span>
          )}
        </div>

        {/* Actions row */}
        <div className="mt-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isActive ? (
            <span className="flex-1 text-center text-[length:--font-size-xs] text-aim-accent font-medium py-1">
              Active
            </span>
          ) : (
            <button
              className="flex-1 text-[length:--font-size-xs] bg-aim-accent hover:bg-aim-accent-hover text-aim-text-inverse rounded-[--radius-sm] py-1 font-medium transition-colors"
              onClick={(e) => { e.stopPropagation(); onApply(); }}
            >
              Apply
            </button>
          )}
          {onEdit && (
            <button
              className="p-1 hover:bg-aim-bg-elevated rounded-[--radius-sm] text-aim-text-muted hover:text-aim-accent transition-colors"
              title="Edit as new skin"
              onClick={(e) => { e.stopPropagation(); onEdit(); }}
            >
              <Plus size={13} />
            </button>
          )}
          <button
            className="p-1 hover:bg-aim-bg-elevated rounded-[--radius-sm] text-aim-text-muted hover:text-aim-text-primary transition-colors"
            title="Export .dxskin"
            onClick={(e) => { e.stopPropagation(); onExport(); }}
          >
            <Download size={13} />
          </button>
          {onDelete && (
            <button
              className="p-1 hover:bg-aim-red-subtle rounded-[--radius-sm] text-aim-text-muted hover:text-aim-red transition-colors"
              title="Remove skin"
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* ── Skin Swatch — mini color palette preview ───────────────────── */

const SkinSwatch: React.FC<{ skin: DXSkin }> = ({ skin }) => {
  const t = skin.tokens;
  return (
    <div
      className="h-16 w-full relative overflow-hidden"
      style={{ backgroundColor: t['bg-primary'] }}
    >
      {/* Simulated sidebar strip */}
      <div
        className="absolute left-0 top-0 bottom-0 w-10"
        style={{ backgroundColor: t['bg-secondary'], borderRight: `1px solid ${t['border']}` }}
      >
        {/* Avatar dots */}
        {[12, 28, 44].map((y) => (
          <div
            key={y}
            className="absolute left-2 w-5 h-5 rounded-full"
            style={{ top: y, backgroundColor: t['bg-surface'], border: `1px solid ${t['border']}` }}
          />
        ))}
        {/* Online dot */}
        <div
          className="absolute w-2 h-2 rounded-full"
          style={{ bottom: 8, right: 4, backgroundColor: t['online'] }}
        />
      </div>

      {/* Simulated chat area */}
      <div className="absolute left-12 right-2 top-2 bottom-2 flex flex-col gap-1.5">
        {/* Bubble - agent */}
        <div
          className="self-start rounded px-2 py-1 text-[9px] leading-none"
          style={{ backgroundColor: t['bubble-agent'], color: t['text-primary'], border: `1px solid ${t['border-subtle']}` }}
        >
          Hello!
        </div>
        {/* Bubble - user */}
        <div
          className="self-end rounded px-2 py-1 text-[9px] leading-none"
          style={{ backgroundColor: t['bubble-user'], color: t['text-primary'] }}
        >
          Hey
        </div>
        {/* Input bar */}
        <div
          className="mt-auto rounded px-2 py-1"
          style={{ backgroundColor: t['bg-input'], border: `1px solid ${t['border']}` }}
        />
      </div>

      {/* Accent splash in top-right */}
      <div
        className="absolute top-1.5 right-1.5 w-3 h-3 rounded-full opacity-80"
        style={{ backgroundColor: t['accent'] }}
      />
    </div>
  );
};

/* ── Skin Editor ─────────────────────────────────────────────────── */

const TOKEN_GROUPS: { label: string; keys: (keyof DXSkinTokens)[] }[] = [
  { label: 'Backgrounds', keys: ['bg-primary', 'bg-secondary', 'bg-tertiary', 'bg-surface', 'bg-elevated', 'bg-input'] },
  { label: 'Borders', keys: ['border', 'border-subtle', 'border-focus'] },
  { label: 'Text', keys: ['text-primary', 'text-secondary', 'text-muted', 'text-inverse'] },
  { label: 'Accents', keys: ['accent', 'accent-hover', 'accent-subtle', 'yellow', 'yellow-hover', 'green', 'green-subtle', 'red', 'red-subtle', 'orange'] },
  { label: 'Status', keys: ['online', 'away', 'offline'] },
  { label: 'Bubbles', keys: ['bubble-user', 'bubble-agent'] },
  { label: 'Shadows', keys: ['shadow-glow'] },
];

const DEFAULT_TOKENS: DXSkinTokens = {
  'bg-primary': '#1a1a2e', 'bg-secondary': '#16213e', 'bg-tertiary': '#0f3460',
  'bg-surface': '#1e1e3a', 'bg-elevated': '#252545', 'bg-input': '#1e1e3a',
  'border': '#2a2a4a', 'border-subtle': '#22223a', 'border-focus': '#4a90d9',
  'text-primary': '#e8e8f0', 'text-secondary': '#b0b0c8', 'text-muted': '#7070a0', 'text-inverse': '#ffffff',
  'accent': '#4a90d9', 'accent-hover': '#5aa0e9', 'accent-subtle': '#1a3a5a',
  'yellow': '#f5c842', 'yellow-hover': '#f7d462',
  'green': '#42c98e', 'green-subtle': '#1a3a2a',
  'red': '#e05555', 'red-subtle': '#3a1a1a', 'orange': '#e8834a',
  'online': '#42c98e', 'away': '#f5c842', 'offline': '#7070a0',
  'bubble-user': '#1a3a5a', 'bubble-agent': '#1e1e3a',
  'shadow-glow': '#4a90d940',
};

interface SkinEditorProps {
  allSkins: DXSkin[];
  base: DXSkin | null;
  onSave: (skin: DXSkin) => void;
  onExport: (skin: DXSkin) => Promise<void>;
}

const SkinEditor: React.FC<SkinEditorProps> = ({ allSkins, base, onSave, onExport }) => {
  const [name, setName] = useState(base ? `${base.name} (copy)` : 'My Custom Skin');
  const [author, setAuthor] = useState(base?.author ?? '');
  const [description, setDescription] = useState(base?.description ?? '');
  const [colorScheme, setColorScheme] = useState<'dark' | 'light'>(base?.colorScheme ?? 'dark');
  const [tokens, setTokens] = useState<DXSkinTokens>({ ...DEFAULT_TOKENS, ...(base?.tokens ?? {}) });
  const [saved, setSaved] = useState(false);

  const setToken = (key: keyof DXSkinTokens, value: string) => {
    setTokens((prev) => ({ ...prev, [key]: value }));
  };

  const loadFrom = (id: string) => {
    const skin = allSkins.find((s) => s.id === id);
    if (!skin) return;
    setTokens({ ...DEFAULT_TOKENS, ...skin.tokens });
    setColorScheme(skin.colorScheme);
  };

  const buildSkin = (): DXSkin => ({
    id: `custom-${Date.now()}`,
    name: name.trim() || 'Custom Skin',
    author: author.trim() || 'Unknown',
    version: '1.0.0',
    description: description.trim(),
    colorScheme,
    tokens,
  });

  const handleSave = () => {
    onSave(buildSkin());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = async () => {
    await onExport(buildSkin());
  };

  const previewSkin: DXSkin = { id: 'preview', name: 'preview', author: '', version: '1', description: '', colorScheme, tokens };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {/* Metadata */}
      <section>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-aim-text-muted mb-3">Skin Details</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-aim-text-muted mb-1">Name</label>
            <input
              className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-1.5 text-sm text-aim-text-primary focus:outline-none focus:border-aim-border-focus transition-colors"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Custom Skin"
            />
          </div>
          <div>
            <label className="block text-xs text-aim-text-muted mb-1">Author</label>
            <input
              className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-1.5 text-sm text-aim-text-primary focus:outline-none focus:border-aim-border-focus transition-colors"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs text-aim-text-muted mb-1">Description</label>
            <input
              className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-1.5 text-sm text-aim-text-primary focus:outline-none focus:border-aim-border-focus transition-colors"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
            />
          </div>
          <div>
            <label className="block text-xs text-aim-text-muted mb-1">Color scheme</label>
            <select
              className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-1.5 text-sm text-aim-text-primary focus:outline-none focus:border-aim-border-focus transition-colors"
              value={colorScheme}
              onChange={(e) => setColorScheme(e.target.value as 'dark' | 'light')}
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-aim-text-muted mb-1">Start from</label>
            <select
              className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-1.5 text-sm text-aim-text-primary focus:outline-none focus:border-aim-border-focus transition-colors"
              defaultValue=""
              onChange={(e) => loadFrom(e.target.value)}
            >
              <option value="" disabled>Copy colors from…</option>
              {allSkins.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>
      </section>

      {/* Live preview */}
      <section>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-aim-text-muted mb-2">Preview</p>
        <div className="rounded-[--radius-md] overflow-hidden border border-aim-border w-48">
          <SkinSwatch skin={previewSkin} />
        </div>
      </section>

      {/* Token grid */}
      <section>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-aim-text-muted mb-3">Color Tokens</p>
        <div className="space-y-4">
          {TOKEN_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="text-[10px] font-semibold text-aim-text-muted mb-2 uppercase tracking-wider">{group.label}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {group.keys.map((key) => (
                  <div key={key} className="flex items-center gap-2">
                    <input
                      type="color"
                      className="w-7 h-7 rounded cursor-pointer border border-aim-border bg-transparent flex-shrink-0"
                      value={tokens[key] ?? '#000000'}
                      onChange={(e) => setToken(key, e.target.value)}
                      title={`--color-aim-${key}`}
                    />
                    <span className="text-[10px] text-aim-text-muted font-mono truncate">{key}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Actions */}
      <div className="flex gap-2 pt-2 border-t border-aim-border-subtle">
        <button
          onClick={handleSave}
          className="flex items-center gap-1.5 bg-aim-green/10 hover:bg-aim-green/20 border border-aim-green/30 text-aim-green px-4 py-2 rounded-[--radius-md] text-sm font-medium transition-colors"
        >
          <Save size={14} />
          {saved ? 'Saved!' : 'Save Skin'}
        </button>
        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 bg-aim-bg-surface hover:bg-aim-bg-elevated border border-aim-border text-aim-text-primary px-4 py-2 rounded-[--radius-md] text-sm font-medium transition-colors"
        >
          <Download size={14} />
          Export .dxskin
        </button>
      </div>
    </div>
  );
};
