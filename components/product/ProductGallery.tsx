'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';

interface ProductGalleryProps {
  productName: string;
  images: string[];
  promoHighlight?: string;
}

export function ProductGallery({
  productName,
  images,
  promoHighlight,
}: ProductGalleryProps) {
  const gallery = images.length > 0 ? images : ['/logo.png'];
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });
  const touchStartX = useRef<number | null>(null);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePosition({ x, y });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) > 40) {
      if (deltaX > 0) handlePrev();
      else handleNext();
    }
    touchStartX.current = null;
  };

  return (
    <div className="flex flex-col-reverse sm:flex-row gap-3">
      {/* Miniaturas */}
      {gallery.length > 1 && (
        <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto sm:w-20 shrink-0 pb-1 sm:pb-0">
          {gallery.map((imgSrc, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={`${imgSrc}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                onMouseEnter={() => setActiveIndex(index)}
                aria-label={`Ver imagen ${index + 1} de ${productName}`}
                className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-sm overflow-hidden border bg-white shrink-0 transition-all ${
                  isSelected
                    ? 'border-[#104F91] ring-1 ring-[#104F91]'
                    : 'border-slate-200 hover:border-slate-400 opacity-80 hover:opacity-100'
                }`}
              >
                <Image
                  src={imgSrc}
                  alt={`${productName} - vista ${index + 1}`}
                  fill
                  sizes="80px"
                  className="object-contain p-1.5"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Visor principal con gestos táctiles y zoom */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative flex-1 aspect-square bg-white border border-slate-200 rounded-sm overflow-hidden select-none"
      >
        <div
          onMouseEnter={() => setIsZoomed(true)}
          onMouseLeave={() => setIsZoomed(false)}
          onMouseMove={handleMouseMove}
          className="relative w-full h-full cursor-zoom-in overflow-hidden"
        >
          <Image
            src={gallery[activeIndex]}
            alt={`${productName} - fotografía ${activeIndex + 1}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            style={
              isZoomed
                ? {
                    transformOrigin: `${mousePosition.x}% ${mousePosition.y}%`,
                    transform: 'scale(1.6)',
                  }
                : undefined
            }
            className="object-contain p-4 sm:p-6 transition-transform duration-150 ease-out"
          />
        </div>

        {promoHighlight && (
          <span className="absolute top-3 left-3 z-10 bg-[#FF9417] text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm pointer-events-none">
            {promoHighlight}
          </span>
        )}

        <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
          <span className="inline-flex items-center gap-1.5 bg-white/95 border border-slate-200 text-[11px] font-medium text-slate-600 px-2.5 py-1 rounded-sm">
            <ZoomIn className="w-3.5 h-3.5 text-[#104F91]" />
            <span className="hidden sm:inline">Pasa el cursor para acercar</span>
            <span className="sm:hidden">Desliza para ver más fotos</span>
          </span>

          {gallery.length > 1 && (
            <span className="bg-[#08264D]/90 text-white text-[11px] font-semibold px-2.5 py-1 rounded-sm">
              {activeIndex + 1} / {gallery.length}
            </span>
          )}
        </div>

        {gallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Imagen anterior"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-sm bg-white/95 hover:bg-white border border-slate-200 text-[#08264D] flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Imagen siguiente"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-sm bg-white/95 hover:bg-white border border-slate-200 text-[#08264D] flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

