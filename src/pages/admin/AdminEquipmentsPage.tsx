import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Edit3,
  ImagePlus,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { ConfirmDialog, ToastStack, type ToastItem } from '../../components/admin/AdminFeedback';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useSite } from '../../context/SiteContext';
import { compressProjectImage, formatBytes } from '../../lib/compressImage';
import { dataService } from '../../lib/dataService';
import type { EquipmentItem } from '../../types';

export function AdminEquipmentsPage() {
  const { dataVersion, notifyDataChanged } = useSite();
  const fileRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<EquipmentItem[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState<EquipmentItem | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [category, setCategory] = useState('');
  const [categoryBn, setCategoryBn] = useState('');
  const [description, setDescription] = useState('');
  const [descriptionBn, setDescriptionBn] = useState('');
  const [specsText, setSpecsText] = useState('');
  const [sortOrder, setSortOrder] = useState(10);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageBlob, setImageBlob] = useState<Blob | undefined>(undefined);
  const [compressInfo, setCompressInfo] = useState('');
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Delete + Toast
  const [deleteTarget, setDeleteTarget] = useState<EquipmentItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const load = useCallback(async () => {
    try {
      setItems(await dataService.listEquipments());
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load equipments.', 'error');
    }
  }, [pushToast]);

  useEffect(() => {
    load();
  }, [load, dataVersion]);

  const resetForm = () => {
    setEditing(null);
    setName('');
    setNameBn('');
    setCategory('');
    setCategoryBn('');
    setDescription('');
    setDescriptionBn('');
    setSpecsText('');
    setSortOrder(items.length + 1);
    setPreviewUrl('');
    setImageBlob(undefined);
    setCompressInfo('');
    setExpanded(false);
  };

  const openEdit = (eq: EquipmentItem) => {
    setEditing(eq);
    setName(eq.name);
    setNameBn(eq.nameBn === eq.name ? '' : eq.nameBn);
    setCategory(eq.category);
    setCategoryBn(eq.categoryBn === eq.category ? '' : eq.categoryBn);
    setDescription(eq.description);
    setDescriptionBn(eq.descriptionBn === eq.description ? '' : eq.descriptionBn);
    setSpecsText(eq.specs.join('\n'));
    setSortOrder(eq.sortOrder ?? 10);
    setPreviewUrl(eq.image);
    setImageBlob(undefined);
    setCompressInfo('');
    setExpanded(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    setCompressing(true);
    setCompressInfo('Compressing photo to WebP...');
    try {
      const res = await compressProjectImage(file);
      setImageBlob(res.fullBlob);
      setPreviewUrl(res.previewUrl);
      setCompressInfo(
        `Optimized: ${formatBytes(res.originalSizeKb)} → ${formatBytes(res.compressedSizeKb)} WebP (-${res.savingsPercent}%)`
      );
    } catch {
      pushToast('Could not compress image. Try another photo.', 'error');
      setCompressInfo('');
    } finally {
      setCompressing(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category.trim() || !description.trim()) {
      pushToast('Please fill in Equipment Name, Category, and Description.', 'error');
      return;
    }
    if (!editing && !imageBlob) {
      pushToast('Please upload an equipment photo.', 'error');
      return;
    }
    const specs = specsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      if (editing) {
        await dataService.updateEquipment(editing.id, {
          name: name.trim(),
          nameBn: nameBn.trim() || undefined,
          category: category.trim(),
          categoryBn: categoryBn.trim() || undefined,
          description: description.trim(),
          descriptionBn: descriptionBn.trim() || undefined,
          specs,
          sortOrder,
          imageBlob,
        });
        pushToast(`"${name.trim()}" updated successfully!`, 'success');
      } else {
        await dataService.createEquipment({
          name: name.trim(),
          nameBn: nameBn.trim() || undefined,
          category: category.trim(),
          categoryBn: categoryBn.trim() || undefined,
          description: description.trim(),
          descriptionBn: descriptionBn.trim() || undefined,
          specs,
          sortOrder,
          imageBlob,
        });
        pushToast(`"${name.trim()}" added to Equipments!`, 'success');
      }
      resetForm();
      notifyDataChanged();
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save equipment.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const eqName = deleteTarget.name;
      await dataService.deleteEquipment(deleteTarget.id);
      setDeleteTarget(null);
      notifyDataChanged();
      await load();
      pushToast(`"${eqName}" deleted.`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to delete equipment.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout>
      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this equipment?"
        message={`Remove "${deleteTarget?.name || ''}" from both the Homepage preview and /equipments page? This cannot be undone.`}
        confirmLabel="Yes, Delete"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-asphalt-900">Equipments & Machinery</h1>
            <p className="text-sm text-slate-500">
              Add, edit, or remove machines — updates sync live to the Homepage and <strong>/equipments</strong> page.
            </p>
          </div>
          {!expanded && (
            <button
              type="button"
              onClick={() => {
                setSortOrder(items.length + 1);
                setExpanded(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 text-sm font-bold shadow-sm shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Equipment
            </button>
          )}
        </div>

        {/* Facebook-style Equipment Composer */}
        {!expanded && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <button
              type="button"
              onClick={() => {
                setSortOrder(items.length + 1);
                setExpanded(true);
              }}
              className="flex-1 text-left rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-500 px-5 py-2.5 text-sm transition-colors"
            >
              Add a new road marking machine or equipment...
            </button>
          </div>
        )}

        {expanded && (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-bold text-asphalt-900 text-base">
                {editing ? 'Edit Equipment' : 'Add New Equipment'}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                aria-label="Close form"
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Equipment Name (English) *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Automatic Thermoplastic Applicator"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Equipment Name (বাংলা — optional)
                </label>
                <input
                  type="text"
                  value={nameBn}
                  onChange={(e) => setNameBn(e.target.value)}
                  placeholder="স্বয়ংক্রিয় থার্মোপ্লাস্টিক মেশিন"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Category (English) *
                </label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g., Line Application, Surface Preparation"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Category (বাংলা — optional)
                  </label>
                  <input
                    type="text"
                    value={categoryBn}
                    onChange={(e) => setCategoryBn(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Order</label>
                  <input
                    type="number"
                    min={1}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Description (English) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Briefly explain what this machine does and why it improves road marking quality..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 resize-y"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Description (বাংলা — optional)
                </label>
                <textarea
                  rows={3}
                  value={descriptionBn}
                  onChange={(e) => setDescriptionBn(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 resize-y"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Key Features / Specs (one per line)
              </label>
              <textarea
                rows={3}
                value={specsText}
                onChange={(e) => setSpecsText(e.target.value)}
                placeholder={'5.00 mm – 7.00 mm line capability\nIntegrated reflective glass-bead dispenser\nHigh highway batch output'}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 resize-y"
              />
            </div>

            {/* Image uploader */}
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-4 flex flex-col sm:flex-row items-center gap-4">
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-32 h-24 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-32 h-24 rounded-xl bg-slate-200/70 flex items-center justify-center text-slate-400 shrink-0">
                  <ImagePlus className="w-7 h-7" />
                </div>
              )}
              <div className="flex-1 text-center sm:text-left space-y-1.5">
                <p className="text-sm font-bold text-asphalt-900">Equipment Photo</p>
                <p className="text-xs text-slate-500">
                  Auto-compressed internally to lightweight WebP for fast page speed.
                </p>
                {compressInfo && (
                  <p className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-1 text-xs font-semibold">
                    {compressing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    {compressInfo}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={compressing}
                className="rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-asphalt-900 px-4 py-2 text-xs font-bold shrink-0"
              >
                {previewUrl ? 'Change Photo' : 'Choose Photo'}
              </button>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || compressing}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white px-5 py-2.5 text-sm font-bold shadow-sm"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                {editing ? 'Update Equipment' : 'Save Equipment'}
              </button>
            </div>
          </form>
        )}

        {/* Equipments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((eq) => (
            <div
              key={eq.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                <img src={eq.image} alt={eq.name} className="w-full h-full object-cover" />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-asphalt-900/85 text-white px-2.5 py-0.5 text-[10px] font-bold">
                  #{eq.sortOrder ?? 1} · {eq.category}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-bold text-asphalt-900 text-base">{eq.name}</h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{eq.description}</p>
                  {eq.specs.length > 0 && (
                    <ul className="mt-2.5 space-y-1">
                      {eq.specs.slice(0, 3).map((s) => (
                        <li key={s} className="flex items-center gap-1.5 text-[11px] text-slate-700">
                          <Check className="w-3 h-3 text-brand-600 shrink-0" />
                          <span className="truncate">{s}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(eq)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-slate-700 px-3 py-1.5 text-xs font-semibold"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(eq)}
                    className="inline-flex items-center gap-1 rounded-lg hover:bg-red-50 text-red-600 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {items.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
            No equipments added yet. Click <strong>Add Equipment</strong> above to post your first machine!
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
