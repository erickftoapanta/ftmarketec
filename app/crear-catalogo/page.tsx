import type { Metadata } from 'next';
import { getPublishedProducts } from '@/lib/services/catalogService';
import { CatalogBuilder } from '@/components/custom-catalog/CatalogBuilder';

export const metadata: Metadata = {
  title: 'Crea tu propio catálogo | FT Market EC',
  description:
    'Selecciona tus productos favoritos de FT Market EC, organiza tu catálogo y obtén un enlace personalizado para compartirlo con tus clientes, amigos o familiares.',
};

export default function CrearCatalogoPage() {
  const products = getPublishedProducts();

  return (
    <div className="bg-[#F7F9FC] min-h-screen">
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
            Catálogo Interactivo · FT Market EC
          </span>
          <h1 className="mt-1.5 font-heading text-3xl sm:text-4xl font-extrabold text-[#08264D] tracking-tight">
            Crea tu propio catálogo
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            Selecciona tus productos favoritos de FT Market EC, organiza tu catálogo y obtén un enlace personalizado para compartirlo con tus clientes, amigos o familiares.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <CatalogBuilder products={products} />
      </section>
    </div>
  );
}
