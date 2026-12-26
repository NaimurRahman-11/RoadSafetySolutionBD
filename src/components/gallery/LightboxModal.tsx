import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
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
  const touchStartX = useRef<number | null>(null);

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

  const current = isOpen && index !== null ? photos[index] : null;

  return (
    <AnimatePresence>
      {isOpen && index !== null && current && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 h-[100dvh] bg-black/95 backdrop-blur-sm flex flex-col justify-between p-3 sm:p-6 safe-pt safe-pb"
          onClick={onClose}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between text-white max-w-6xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-sm font-medium text-slate-300 tabular-nums">
              {index + 1} / {photos.length}
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              aria-label="Close lightbox"
              className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Swipeable image viewport */}
          <div
            className="relative flex-1 flex items-center justify-center my-3 sm:my-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || photos.length <= 1) return;
              const delta = e.changedTouches[0].clientX - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(delta) > 45) {
                if (delta < 0) onChangeIndex((index + 1) % photos.length);
                else onChangeIndex((index - 1 + photos.length) % photos.length);
              }
            }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={current.url + index}
                src={current.url}
                alt={current.caption || 'Project photo'}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.22 }}
                className="max-h-full max-w-full object-contain rounded-xl shadow-2xl select-none"
              />
            </AnimatePresence>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => onChangeIndex((index - 1 + photos.length) % photos.length)}
                  aria-label="Previous image"
                  className="hidden sm:flex absolute left-4 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeIndex((index + 1) % photos.length)}
                  aria-label="Next image"
                  className="hidden sm:flex absolute right-4 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {/* Caption footer + mobile swipe hint */}
          <div
            className="max-w-4xl w-full mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white bg-white/10 rounded-2xl px-4 sm:px-5 py-3 backdrop-blur-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="font-semibold text-sm sm:text-base truncate">{current.caption}</p>
              <p className="text-[11px] sm:text-xs text-slate-300">
                {current.subtitle}
                {photos.length > 1 && <span className="sm:hidden"> · Swipe left/right</span>}
              </p>
            </div>
            {current.projectSlug && (
              <Link
                to={`/projects/${current.projectSlug}`}
                onClick={onClose}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 px-3.5 py-2.5 text-xs font-semibold shrink-0 transition-colors"
              >
                <span>{t.galleryPage.viewFullProject}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
