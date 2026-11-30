import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPublishedProducts } from '@/lib/services/catalogService';
import { CustomCatalogClient } from '@/components/custom-catalog/CustomCatalogClient';

export const metadata: Metadata = {
  title: 'Catálogo Personalizado | FT Market EC',
  description:
    'Revisa los productos seleccionados de FT Market EC, precios actualizados y promociones vigentes.',
};

export function generateStaticParams() {
  return [{ slug: 'ftm001' }];
}

export default function CustomCatalogPage() {
  const allProducts = getPublishedProducts();

  return (
    <div className="bg-[#F7F9FC] min-h-screen">
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-sm text-slate-500">
            Cargando catálogo seleccionado...
          </div>
        }
      >
        <CustomCatalogClient allProducts={allProducts} />
      </Suspense>
    </div>
  );
}

