import type { Metadata } from 'next';
import { getPublishedProducts } from '@/lib/services/catalogService';
import { GeneralCatalogClient } from '@/components/custom-catalog/GeneralCatalogClient';

export const metadata: Metadata = {
  title: 'Catálogo de Productos | FT Market EC',
  description:
    'Explora todo el catálogo de productos disponibles en FT Market EC con precios minoristas, combos y envíos a todo el Ecuador.',
};

export default function CatalogoPage() {
  const products = getPublishedProducts();

  return (
    <div className="bg-[#F7F9FC] min-h-screen">
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
            Importación Directa · Ecuador
          </span>
          <h1 className="mt-1.5 font-heading text-3xl sm:text-4xl font-extrabold text-[#08264D] tracking-tight">
            Catálogo de Productos
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            Descubre nuestros artículos disponibles con entrega inmediata en Quito y envíos seguros a todo el país.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <GeneralCatalogClient products={products} />
      </section>
    </div>
  );
}

