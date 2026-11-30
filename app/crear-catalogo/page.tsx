import type { Metadata } from 'next';
import { getPublishedProducts } from '@/lib/services/catalogService';
import { CatalogBuilder } from '@/components/custom-catalog/CatalogBuilder';

export const metadata: Metadata = {
  title: 'Crear mi Catálogo Digital',
  description:
    'Genera tu propio enlace de catálogo digital personalizado con productos de FT Market EC para compartir en WhatsApp, Facebook e Instagram.',
};

export default function CrearCatalogoPage() {
  const products = getPublishedProducts();

  return (
    <div className="bg-[#F7F9FC] min-h-screen">
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
            Herramienta para Emprendedores y Revendedores
          </span>
          <h1 className="mt-1.5 font-heading text-3xl sm:text-4xl font-extrabold text-[#08264D] tracking-tight">
            Crear mi catálogo personalizado
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Selecciona los productos, elige las fotografías, ajusta tus precios de venta y obtén un enlace único listo para compartir por WhatsApp y redes sociales.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <CatalogBuilder products={products} />
      </section>
    </div>
  );
}

