import type { Metadata } from 'next';
import {
  getPublishedProducts,
  getMixedCombos,
} from '@/lib/services/catalogService';
import { CatalogBuilder } from '@/components/custom-catalog/CatalogBuilder';

export const metadata: Metadata = {
  title: 'Crear mi Catálogo Personalizado | FT Market EC',
  description:
    'Selecciona productos y paquetes promocionales de FT Market EC en precios minoristas o mayoristas y genera tu catálogo compartible por WhatsApp.',
};

export default function CrearCatalogoPage() {
  const products = getPublishedProducts();
  const mixedCombos = getMixedCombos();

  return (
    <div className="bg-[#F7F9FC] min-h-screen">
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
            Herramienta de Selección Rápida
          </span>
          <h1 className="mt-1.5 font-heading text-3xl sm:text-4xl font-extrabold text-[#08264D] tracking-tight">
            Crear mi catálogo
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            Elige entre precios minoristas o mayoristas, selecciona los productos o paquetes combinados que deseas incluir y genera un enlace único listo para compartir por WhatsApp.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <CatalogBuilder products={products} mixedCombos={mixedCombos} />
      </section>
    </div>
  );
}

