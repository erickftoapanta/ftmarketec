import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPublishedProducts } from '@/lib/services/catalogService';
import { CatalogExplorer } from '@/components/catalog/CatalogExplorer';

export const metadata: Metadata = {
  title: 'Catálogo de Productos',
  description:
    'Explora nuestro catálogo completo de productos disponibles en Ecuador para compra minorista y abastecimiento de comerciantes.',
};

export default function CatalogoPage() {
  const products = getPublishedProducts();

  return (
    <div className="bg-[#F7F9FC] min-h-screen">
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
            Inventario disponible · Ecuador
          </span>
          <h1 className="mt-1.5 font-heading text-3xl sm:text-4xl font-extrabold text-[#08264D] tracking-tight">
            Catálogo de productos
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Selecciona cualquier producto para revisar su galería completa, características técnicas, precios minoristas y escalas por volumen para comerciantes.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10">
        <Suspense
          fallback={
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="bg-white border border-slate-200 rounded-sm h-72 animate-pulse"
                />
              ))}
            </div>
          }
        >
          <CatalogExplorer initialProducts={products} />
        </Suspense>
      </section>
    </div>
  );
}

