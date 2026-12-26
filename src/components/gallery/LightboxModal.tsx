import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface LightboxPhoto {
  url: string;
  caption?: string;
  subtitle?: string;
  projectSlug?: string;
}

interface LightboxModalProps {
  photos: LightboxPhoto[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
}

export function LightboxModal({ photos, index, onClose, onChangeIndex }: LightboxModalProps) {
  const { t } = useLanguage();
  const isOpen = index !== null && photos.length > 0;

  useEffect(() => {
    if (!isOpen || index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((index + 1) % photos.length);
      if (e.key === 'ArrowLeft') onChangeIndex((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, index, photos.length, onClose, onChangeIndex]);

  if (!isOpen || index === null) return null;
  const current = photos[index];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
      onClick={onClose}
    >
      {/* Header */}
      <div className="flex items-center justify-between text-white max-w-6xl w-full mx-auto" onClick={(e) => e.stopPropagation()}>
        <span className="text-sm font-medium text-slate-300">
          {index + 1} / {photos.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Image */}
      <div className="relative flex-1 flex items-center justify-center my-4 min-h-0" onClick={(e) => e.stopPropagation()}>
        <img
          src={current.url}
          alt={current.caption || 'Project photo'}
          className="max-h-full max-w-full object-contain rounded-xl shadow-2xl"
        />
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => onChangeIndex((index - 1 + photos.length) % photos.length)}
              aria-label="Previous image"
              className="absolute left-1 sm:left-4 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex((index + 1) % photos.length)}
              aria-label="Next image"
              className="absolute right-1 sm:right-4 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      {/* Caption footer */}
      <div
        className="max-w-4xl w-full mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white bg-white/10 rounded-2xl px-5 py-3 backdrop-blur-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <p className="font-semibold text-sm sm:text-base">{current.caption}</p>
          {current.subtitle && <p className="text-xs text-slate-300">{current.subtitle}</p>}
        </div>
        {current.projectSlug && (
          <Link
            to={`/projects/${current.projectSlug}`}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 px-3.5 py-2 text-xs font-semibold shrink-0 transition-colors"
          >
            <span>{t.galleryPage.viewFullProject}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
