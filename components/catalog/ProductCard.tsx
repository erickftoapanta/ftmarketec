import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Store } from 'lucide-react';
import { PublicProduct } from '@/types/product';
import { getCategoryBySlug } from '@/data/categories';

interface ProductCardProps {
  product: PublicProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const category = getCategoryBySlug(product.category);
  const { retailPrice, comboOffer, merchantPrice, merchantMinQty, promoHighlight } =
    product.commercial;

  return (
    <article className="group bg-white border border-slate-200 hover:border-[#104F91]/50 rounded-sm flex flex-col justify-between transition-all duration-200 hover:shadow-[0_8px_24px_rgba(8,38,77,0.07)] overflow-hidden">
      <div>
        <Link
          href={`/producto/${product.slug}`}
          className="relative block aspect-square bg-white border-b border-slate-100 overflow-hidden"
        >
          <Image
            src={product.images.main}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-2.5 sm:p-4 transition-transform duration-300 group-hover:scale-[1.03]"
          />

          {promoHighlight && (
            <span className="absolute top-2 left-2 max-w-[calc(100%-1rem)] truncate bg-[#FF9417] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm">
              {promoHighlight}
            </span>
          )}
        </Link>

        <div className="p-3 sm:p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px]">
            <span className="font-semibold text-[#104F91] truncate">
              {category?.name ?? 'Catálogo'}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-emerald-700 font-medium shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              En stock
            </span>
          </div>

          <Link href={`/producto/${product.slug}`} className="block">
            <h3 className="font-heading text-xs sm:text-[15px] font-bold text-[#08264D] group-hover:text-[#104F91] leading-snug line-clamp-2 transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed line-clamp-2">
            {product.shortDescription}
          </p>
        </div>
      </div>

      <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1 space-y-2.5">
        <div className="bg-[#F7F9FC] border border-slate-200/80 rounded-sm p-2 sm:p-2.5 space-y-1.5">
          {/* Precio minorista */}
          <div className="flex items-baseline justify-between gap-1">
            <span className="text-[10px] sm:text-[11px] font-medium text-slate-500">
              Minorista
            </span>
            <span className="font-heading text-sm sm:text-base font-extrabold text-[#08264D]">
              ${retailPrice.toFixed(2)}
            </span>
          </div>

          {/* Combo promocional */}
          {comboOffer && (
            <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-[#08264D]">
              <span className="text-slate-600">
                Combo {comboOffer.units} uds.
              </span>
              <span className="font-bold text-[#FF9417]">
                ${comboOffer.comboPrice.toFixed(2)}
              </span>
            </div>
          )}

          {/* Precio comerciante */}
          <div className="pt-1 border-t border-slate-200/80 flex items-center justify-between gap-1 text-[10px] sm:text-[11px]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#104F91] truncate">
              <Store className="w-3 h-3 shrink-0" />
              <span>Mayorista ({merchantMinQty}+)</span>
            </span>
            <span className="font-bold text-[#104F91] shrink-0">
              ${merchantPrice.toFixed(2)} c/u
            </span>
          </div>
        </div>

        <Link
          href={`/producto/${product.slug}`}
          className="w-full inline-flex items-center justify-center gap-1.5 bg-[#08264D] group-hover:bg-[#104F91] text-white font-semibold text-xs sm:text-[13px] py-2 sm:py-2.5 px-3 rounded-sm transition-colors"
        >
          <span>Ver detalles</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
        </Link>
      </div>
    </article>
  );
}

