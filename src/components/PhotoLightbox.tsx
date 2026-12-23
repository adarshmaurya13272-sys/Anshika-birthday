import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { MemoryPhoto } from '../data/birthdayData';

interface PhotoLightboxProps {
  photos: MemoryPhoto[];
  selectedIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function PhotoLightbox({
  photos,
  selectedIndex,
  onClose,
  onNavigate,
}: PhotoLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<Element | null>(null);
  const touchStartX = useRef<number | null>(null);
  const [imageError, setImageError] = useState(false);

  const photo = selectedIndex !== null ? photos[selectedIndex] : null;

  useEffect(() => {
    setImageError(false);
  }, [selectedIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedIndex !== null) {
      if (!dialog.open) {
        triggerRef.current = document.activeElement;
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
      // Guarantee keyboard focus returns to the Polaroid card that opened the modal
      if (triggerRef.current instanceof HTMLElement) {
        requestAnimationFrame(() => (triggerRef.current as HTMLElement)?.focus());
      }
    };

    dialog.addEventListener('close', handleClose);

    // Safari fallback for <dialog closedby="any"> light-dismiss behavior
    let handleBackdropClick: ((event: MouseEvent) => void) | null = null;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      handleBackdropClick = (event: MouseEvent) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (isDialogContent) return;
        dialog.close();
      };
      dialog.addEventListener('click', handleBackdropClick);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      if (handleBackdropClick) {
        dialog.removeEventListener('click', handleBackdropClick);
      }
    };
  }, [onClose]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigate((selectedIndex + 1) % photos.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigate((selectedIndex - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, photos.length, onNavigate]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || selectedIndex === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 48) {
      if (delta < 0) onNavigate((selectedIndex + 1) % photos.length);
      else onNavigate((selectedIndex - 1 + photos.length) % photos.length);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="lightbox-caption-title"
      className="lightbox-dialog"
    >
      {photo && selectedIndex !== null && (
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="polaroid-frame relative mx-auto flex flex-col overflow-hidden rounded-[22px] p-3 sm:p-5"
        >
          {/* Header actions */}
          <div className="mb-3 flex items-center justify-between gap-3 px-1">
            <span className="rounded-full bg-blush-50 px-3 py-1 text-xs font-medium tracking-wide text-rose-deep">
              Memory {selectedIndex + 1} of {photos.length}
            </span>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close photo viewer"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-blush-200/70 bg-white/90 text-ink transition-colors hover:bg-blush-50 hover:text-rose-deep"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Uncropped original photograph preserving natural aspect ratio */}
          <div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-xl bg-white p-1 shadow-sm ring-1 ring-blush-200/50">
            {imageError ? (
              <div className="flex h-56 w-72 items-center justify-center px-6 text-center text-sm text-ink-muted">
                This memory took a moment too long to load. Please try again.
              </div>
            ) : (
              <img
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                onError={() => setImageError(true)}
                className="block max-h-[58svh] w-auto max-w-full rounded-lg object-contain"
              />
            )}
          </div>

          {/* Caption + Prev/Next controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 px-1">
            <div className="min-w-0">
              <h3
                id="lightbox-caption-title"
                className="font-serif text-xl font-medium text-ink sm:text-2xl"
              >
                {photo.caption}
              </h3>
              <p className="mt-0.5 text-sm text-ink-muted">{photo.subtitle}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate((selectedIndex - 1 + photos.length) % photos.length)}
                aria-label="Previous photograph"
                className="flex h-11 items-center gap-1 rounded-full border border-blush-200/80 bg-white/90 px-4 text-sm font-medium text-ink transition-colors hover:bg-blush-50 hover:text-rose-deep"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Prev</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate((selectedIndex + 1) % photos.length)}
                aria-label="Next photograph"
                className="flex h-11 items-center gap-1 rounded-full border border-blush-200/80 bg-white/90 px-4 text-sm font-medium text-ink transition-colors hover:bg-blush-50 hover:text-rose-deep"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Compact mini-thumbnail jumper strip */}
          <div
            role="tablist"
            aria-label="Jump to memory photo"
            className="mt-4 flex items-center justify-center gap-2 border-t border-blush-200/50 pt-3"
          >
            {photos.map((thumb, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={thumb.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`View memory ${idx + 1}: ${thumb.caption}`}
                  onClick={() => onNavigate(idx)}
                  className={`relative h-10 w-14 overflow-hidden rounded-md border-2 transition-all sm:h-11 sm:w-16 ${
                    active
                      ? 'scale-105 border-rose-accent shadow-sm'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={thumb.src}
                    alt=""
                    width={thumb.width}
                    height={thumb.height}
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </dialog>
  );
}
