import { Suspense } from 'react';
import type { Metadata } from 'next';
import {
  getPublishedProducts,
  getMixedCombos,
} from '@/lib/services/catalogService';
import { CustomCatalogClient } from '@/components/custom-catalog/CustomCatalogClient';

export const metadata: Metadata = {
  title: 'Catálogo Personalizado | FT Market EC',
  description:
    'Revisa los productos y combos seleccionados de FT Market EC y realiza tu pedido directamente por WhatsApp.',
};

export default function SharedCustomCatalogPage() {
  const products = getPublishedProducts();
  const mixedCombos = getMixedCombos();

  return (
    <div className="bg-[#F7F9FC] min-h-screen">
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-sm text-slate-500">
            Cargando catálogo seleccionado...
          </div>
        }
      >
        <CustomCatalogClient
          allProducts={products}
          mixedCombos={mixedCombos}
        />
      </Suspense>
    </div>
  );
}

