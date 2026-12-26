import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { compressProjectImage, formatBytes } from '../../lib/compressImage';
import {
  CLIENT_TYPES,
  DISTRICTS,
  SERVICE_TYPES,
  type ClientType,
  type CreateProjectInput,
  type Project,
  type ProjectStatus,
} from '../../types';

interface ComposerImageItem {
  localId: string;
  existingId?: string;
  url: string;
  thumbUrl?: string;
  fullBlob?: Blob;
  thumbBlob?: Blob;
  caption: string;
  width?: number;
  height?: number;
  originalSizeKb?: number;
  sizeKb?: number;
  savingsPercent?: number;
}

interface PostComposerProps {
  editingProject?: Project | null;
  onCancelEdit?: () => void;
  onSave: (input: CreateProjectInput, editId?: string) => Promise<void>;
}

export function PostComposer({ editingProject, onCancelEdit, onSave }: PostComposerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [expanded, setExpanded] = useState(Boolean(editingProject));
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [district, setDistrict] = useState<string>('Naogaon');
  const [clientType, setClientType] = useState<ClientType>('LGED');
  const [serviceType, setServiceType] = useState<string>(SERVICE_TYPES[0]);
  const [completedDate, setCompletedDate] = useState(new Date().toISOString().slice(0, 10));
  const [isBookmarked, setIsBookmarked] = useState(true);
  const [status, setStatus] = useState<ProjectStatus>('published');
  const [images, setImages] = useState<ComposerImageItem[]>([]);
  const [coverIndex, setCoverIndex] = useState(0);

  const [compressing, setCompressing] = useState(false);
  const [compressMsg, setCompressMsg] = useState('');
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingProject) {
      setExpanded(true);
      setTitle(editingProject.title);
      setDescription(editingProject.description);
      setLocation(editingProject.location);
      setDistrict(editingProject.district);
      setClientType(editingProject.clientType);
      setServiceType(editingProject.serviceType);
      setCompletedDate(editingProject.completedDate);
      setIsBookmarked(editingProject.isBookmarked);
      setStatus(editingProject.status);
      const mapped = editingProject.images.map((im) => ({
        localId: im.id,
        existingId: im.id,
        url: im.url,
        thumbUrl: im.thumbUrl,
        caption: im.caption || '',
        width: im.width,
        height: im.height,
        sizeKb: im.sizeKb,
        originalSizeKb: im.originalSizeKb,
      }));
      setImages(mapped);
      const foundCover = editingProject.images.findIndex((im) => im.id === editingProject.coverImageId);
      setCoverIndex(foundCover >= 0 ? foundCover : 0);
    }
  }, [editingProject]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setLocation('');
    setDistrict('Naogaon');
    setClientType('LGED');
    setServiceType(SERVICE_TYPES[0]);
    setCompletedDate(new Date().toISOString().slice(0, 10));
    setIsBookmarked(true);
    setStatus('published');
    setImages([]);
    setCoverIndex(0);
    setError('');
    setCompressMsg('');
    if (!editingProject) setExpanded(false);
    onCancelEdit?.();
  };

  const processFiles = async (files: FileList | File[]) => {
    const valid = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) return;

    setExpanded(true);
    setCompressing(true);
    setError('');

    let totalOriginal = 0;
    let totalCompressed = 0;
    const added: ComposerImageItem[] = [];

    for (let i = 0; i < valid.length; i++) {
      const f = valid[i];
      setCompressMsg(`Compressing ${i + 1} of ${valid.length} (${f.name})...`);
      try {
        const res = await compressProjectImage(f);
        totalOriginal += res.originalSizeKb;
        totalCompressed += res.compressedSizeKb;
        added.push({
          localId: `new-${Date.now()}-${i}`,
          url: res.previewUrl,
          thumbUrl: res.previewUrl,
          fullBlob: res.fullBlob,
          thumbBlob: res.thumbBlob,
          caption: '',
          width: res.width,
          height: res.height,
          originalSizeKb: res.originalSizeKb,
          sizeKb: res.compressedSizeKb,
          savingsPercent: res.savingsPercent,
        });
      } catch (err) {
        console.error(err);
        setError(`Could not compress "${f.name}". Try another image.`);
      }
    }

    if (added.length > 0) {
      setImages((prev) => [...prev, ...added]);
      const savedPct = totalOriginal > 0 ? Math.round((1 - totalCompressed / totalOriginal) * 100) : 0;
      setCompressMsg(
        `Optimized ${added.length} image(s): ${formatBytes(totalOriginal)} → ${formatBytes(totalCompressed)} WebP (-${savedPct}% saved!)`
      );
    }
    setCompressing(false);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) processFiles(e.dataTransfer.files);
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
    if (coverIndex === idx) setCoverIndex(target);
    else if (coverIndex === target) setCoverIndex(idx);
  };

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
    if (coverIndex === idx) setCoverIndex(0);
    else if (coverIndex > idx) setCoverIndex((c) => c - 1);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !location.trim()) {
      setError('Please add a project title, location, and description.');
      return;
    }
    if (images.length === 0) {
      setError('Please upload at least one project photo.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          description: description.trim(),
          location: location.trim(),
          district,
          clientType,
          serviceType,
          completedDate,
          isBookmarked,
          status,
          coverIndex,
          images: images.map((im) => ({
            existingId: im.existingId,
            url: im.existingId ? im.url : undefined,
            thumbUrl: im.existingId ? im.thumbUrl : undefined,
            fullBlob: im.fullBlob,
            thumbBlob: im.thumbBlob,
            caption: im.caption,
            width: im.width,
            height: im.height,
            sizeKb: im.sizeKb,
            originalSizeKb: im.originalSizeKb,
          })),
        },
        editingProject?.id
      );
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Facebook-style collapsed composer bar */}
      {!expanded && (
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-3">
            <img
              src="/assets/icon.png"
              alt="Admin"
              className="w-10 h-10 rounded-full object-contain bg-slate-100 p-1 shrink-0"
            />
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="flex-1 text-left rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-500 px-5 py-2.5 text-sm sm:text-base transition-colors"
            >
              Post a new road marking project...
            </button>
          </div>
          <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setExpanded(true);
                setTimeout(() => fileRef.current?.click(), 100);
              }}
              className="flex items-center justify-center gap-2 rounded-xl hover:bg-emerald-50 text-slate-700 py-2 text-xs sm:text-sm font-semibold transition-colors"
            >
              <ImagePlus className="w-5 h-5 text-emerald-600" />
              <span>Add Compressed Photos</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsBookmarked(true);
                setExpanded(true);
              }}
              className="flex items-center justify-center gap-2 rounded-xl hover:bg-amber-50 text-slate-700 py-2 text-xs sm:text-sm font-semibold transition-colors"
            >
              <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
              <span>Post & Feature on Home</span>
            </button>
          </div>
        </div>
      )}

      {/* Expanded Facebook-style post editor */}
      {expanded && (
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/icon.png"
                alt="Admin"
                className="w-9 h-9 rounded-full object-contain bg-slate-100 p-1"
              />
              <div>
                <h2 className="font-bold text-asphalt-900 text-base">
                  {editingProject ? 'Edit Project Post' : 'Create Project Post'}
                </h2>
                <p className="text-[11px] text-slate-500">
                  Photos auto-compress to WebP for fast page speed & small storage
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetForm}
              aria-label="Close composer"
              className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project title (e.g., Thermoplastic Road Marking at Sapahar LGED, Naogaon)"
            className="w-full text-base sm:text-lg font-bold text-asphalt-900 placeholder:text-slate-400 placeholder:font-normal border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
            required
          />

          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write the project story, road length, weather durability, marking scope, and safety impact..."
            className="w-full text-sm text-slate-800 placeholder:text-slate-400 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 resize-y"
            required
          />

          {/* Metadata chips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 rounded-xl p-3.5 border border-slate-200/70">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mb-1">
                <MapPin className="w-3 h-3" /> Exact Location *
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Sapahar LGED"
                required
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">District</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs outline-none focus:border-brand-500"
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Client Type</label>
              <select
                value={clientType}
                onChange={(e) => setClientType(e.target.value as ClientType)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs outline-none focus:border-brand-500"
              >
                {CLIENT_TYPES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mb-1">
                <Calendar className="w-3 h-3" /> Completed Date
              </label>
              <input
                type="date"
                value={completedDate}
                onChange={(e) => setCompletedDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs outline-none focus:border-brand-500"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Service Type</label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-brand-500"
              >
                {SERVICE_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Drag & Drop Photo Uploader with WebP compression feedback */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`rounded-2xl border-2 border-dashed p-5 transition-colors ${
              dragging ? 'border-brand-500 bg-brand-50' : 'border-slate-300 bg-slate-50/70'
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-center sm:text-left">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  {compressing ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <ImagePlus className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-asphalt-900">
                    Drop project photos here or browse from phone/PC
                  </p>
                  <p className="text-xs text-slate-500">
                    Auto-resized to max 1600px WebP + 640px thumbnail (typically 85–95% smaller!)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={compressing}
                className="rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-asphalt-900 px-4 py-2 text-xs font-bold shrink-0"
              >
                Choose Photos
              </button>
            </div>

            {compressMsg && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1.5 text-xs font-semibold">
                {compressing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                )}
                <span>{compressMsg}</span>
              </div>
            )}

            {/* Uploaded photo previews */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-4">
                {images.map((im, idx) => (
                  <div
                    key={im.localId}
                    className={`relative rounded-xl overflow-hidden bg-white border-2 shadow-sm ${
                      idx === coverIndex ? 'border-brand-600' : 'border-slate-200'
                    }`}
                  >
                    <div className="aspect-[4/3] relative bg-slate-100">
                      <img src={im.url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setCoverIndex(idx)}
                        className={`absolute top-1.5 left-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          idx === coverIndex
                            ? 'bg-brand-600 text-white'
                            : 'bg-black/60 text-white hover:bg-brand-600'
                        }`}
                      >
                        {idx === coverIndex ? 'Cover' : 'Set Cover'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        aria-label="Remove photo"
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="p-2 space-y-1.5">
                      {im.savingsPercent !== undefined && im.sizeKb !== undefined && (
                        <p className="text-[10px] font-semibold text-emerald-700">
                          {formatBytes(im.originalSizeKb || im.sizeKb)} → {formatBytes(im.sizeKb)}{' '}
                          <span className="text-emerald-600">(-{im.savingsPercent}%)</span>
                        </p>
                      )}
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => moveImage(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-30"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                        <span className="text-[10px] text-slate-400">#{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => moveImage(idx, 1)}
                          disabled={idx === images.length - 1}
                          className="p-1 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-30"
                        >
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bookmark & Publish Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isBookmarked}
                onChange={(e) => setIsBookmarked(e.target.checked)}
                className="sr-only"
              />
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                  isBookmarked
                    ? 'bg-amber-400 text-asphalt-950 shadow-sm'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                <Star className={`w-5 h-5 ${isBookmarked ? 'fill-current' : ''}`} />
              </span>
              <div>
                <p className="text-sm font-bold text-asphalt-900">
                  Bookmark & Highlight on Homepage
                </p>
                <p className="text-[11px] text-slate-500">
                  Shows in Featured Carousel & Gallery Showcase
                </p>
              </div>
            </label>

            <div className="flex items-center gap-2.5">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold outline-none focus:border-brand-500"
              >
                <option value="published">Publish Live</option>
                <option value="draft">Save as Draft</option>
              </select>

              <button
                type="submit"
                disabled={saving || compressing}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white px-5 py-2.5 text-sm font-bold shadow-sm transition-colors"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>{editingProject ? 'Update Post' : status === 'published' ? 'Publish Project' : 'Save Draft'}</span>
              </button>
            </div>
          </div>

          {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
        </form>
      )}
    </div>
  );
}
