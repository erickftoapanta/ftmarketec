'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Search,
  Tag,
  MessageSquare,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { PublicProduct, ProductCategorySlug } from '@/types/product';
import { BUSINESS_CONFIG } from '@/config/business';

interface GeneralCatalogClientProps {
  products: PublicProduct[];
}

const CATEGORY_LABELS: Record<ProductCategorySlug, string> = {
  'deportes-recreacion': 'Deportes y Recreación',
  'belleza-accesorios': 'Accesorios y Automotriz',
  'iluminacion-climatizacion': 'Iluminación y Climatización',
  'cocina-utilitarios': 'Cocina y Utilitarios',
  'hogar-limpieza': 'Hogar y Limpieza',
};

export function GeneralCatalogClient({ products }: GeneralCatalogClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return unique.map((slug) => ({
      slug,
      label: CATEGORY_LABELS[slug] ?? slug,
    }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.shortName.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [products, searchQuery, selectedCategory]);

  return (
    <div className="space-y-8">
      {/* Banner superior hacia Crear mi catálogo */}
      <div className="bg-[#08264D] text-white rounded-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF9417]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Herramienta Gratuita</span>
          </div>
          <h2 className="font-heading text-lg sm:text-xl font-extrabold">
            ¿Quieres armar una lista personalizada para compartir?
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Selecciona tus productos favoritos y genera un enlace único para enviarlo por WhatsApp.
          </p>
        </div>

        <Link
          href="/crear-catalogo"
          className="inline-flex items-center justify-center gap-2 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-sm transition-colors shrink-0"
        >
          <span>Crear mi catálogo</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Buscador y filtros por categoría */}
      <div className="bg-white border border-slate-200 rounded-sm p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar en el catálogo de FT Market EC..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F7F9FC] border border-slate-300 rounded-sm text-[#08264D] placeholder:text-slate-400 focus:outline-none focus:border-[#104F91] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs font-bold rounded-sm border transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#08264D] text-white border-[#08264D]'
                : 'bg-[#F7F9FC] text-[#08264D] border-slate-200 hover:border-[#104F91]'
            }`}
          >
            Todos ({products.length})
          </button>

          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3 py-1.5 text-xs font-bold rounded-sm border transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-[#104F91] text-white border-[#104F91]'
                  : 'bg-[#F7F9FC] text-[#08264D] border-slate-200 hover:border-[#104F91]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cuadrícula de productos */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-sm p-10 text-center space-y-2">
          <p className="font-heading text-base font-bold text-[#08264D]">
            No encontramos productos con ese filtro
          </p>
          <p className="text-xs text-slate-500">
            Prueba con otra palabra clave o vuelve a seleccionar «Todos».
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredProducts.map((product) => {
            const { retailPrice, comboOffer, promoHighlight } =
              product.commercial;

            const orderText = encodeURIComponent(
              `Hola FT Market EC, me interesa el producto:\n• ${product.name}\n• Precio minorista: $${retailPrice.toFixed(2)}`
            );

            return (
              <article
                key={product.id}
                className="bg-white border border-slate-200 hover:border-[#104F91]/50 rounded-sm flex flex-col justify-between overflow-hidden transition-colors"
              >
                <div>
                  <Link
                    href={`/producto/${product.slug}`}
                    className="block relative aspect-square bg-white border-b border-slate-100"
                  >
                    <Image
                      src={product.images.main}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
                      className="object-contain p-4"
                    />
                    {promoHighlight && (
                      <span className="absolute top-2 left-2 max-w-[calc(100%-1rem)] truncate bg-[#FF9417] text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm">
                        {promoHighlight}
                      </span>
                    )}
                  </Link>

                  <div className="p-4 space-y-1.5">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#104F91]">
                      {CATEGORY_LABELS[product.category]}
                    </span>
                    <Link
                      href={`/producto/${product.slug}`}
                      className="font-heading text-sm sm:text-[15px] font-bold text-[#08264D] hover:text-[#104F91] line-clamp-2 block transition-colors"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {product.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 space-y-3">
                  <div className="bg-[#F7F9FC] border border-slate-200 rounded-sm p-3 space-y-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] text-slate-500">
                        Precio minorista
                      </span>
                      <span className="font-heading text-base font-extrabold text-[#08264D]">
                        ${retailPrice.toFixed(2)}
                      </span>
                    </div>

                    {comboOffer && (
                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200">
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <Tag className="w-3 h-3 text-[#FF9417]" />
                          <span>Combo {comboOffer.units} uds.</span>
                        </span>
                        <span className="font-bold text-[#FF9417]">
                          ${comboOffer.comboPrice.toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={`/producto/${product.slug}`}
                      className="inline-flex items-center justify-center bg-white hover:bg-[#F7F9FC] text-[#08264D] border border-slate-300 font-bold text-xs py-2.5 px-2 rounded-sm transition-colors"
                    >
                      Ver detalle
                    </Link>
                    <a
                      href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${orderText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-xs py-2.5 px-2 rounded-sm transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Pedir</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

