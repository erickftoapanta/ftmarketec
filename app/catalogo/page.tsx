import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { MessageSquare, Store, ArrowRight } from 'lucide-react';
import { getPublishedProducts } from '@/lib/services/catalogService';
import { BUSINESS_CONFIG } from '@/config/business';

export const metadata: Metadata = {
  title: 'Catálogo Digital Personalizado | FT Market EC',
  description:
    'Explora los productos disponibles y realiza tu pedido directamente por WhatsApp.',
};

interface CustomCatalogPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ t?: string; w?: string; items?: string }>;
}

async function CustomCatalogContent({
  params,
  searchParams,
}: CustomCatalogPageProps) {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const allProducts = getPublishedProducts();

  const storeTitle =
    resolvedSearch.t ||
    slug
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

  const targetWhatsapp =
    resolvedSearch.w?.replace(/\D/g, '') || BUSINESS_CONFIG.whatsappNumber;

  const parsedItems = new Map<
    string,
    { photoIndex: number; price: string; promo: string }
  >();

  if (resolvedSearch.items) {
    resolvedSearch.items.split('|').forEach((entry) => {
      const [itemSlug, photoIdx, price, promo] = entry.split(':');
      if (itemSlug) {
        parsedItems.set(itemSlug, {
          photoIndex: Number(photoIdx) || 0,
          price: price || '',
          promo: promo ? decodeURIComponent(promo) : '',
        });
      }
    });
  }

  const displayedProducts =
    parsedItems.size > 0
      ? allProducts.filter((p) => parsedItems.has(p.slug))
      : allProducts;

  return (
    <>
      <section className="bg-[#08264D] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#104F91] text-xs font-bold uppercase tracking-wider text-white">
              <Store className="w-3.5 h-3.5" />
              <span>Catálogo Digital Verificado</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-4xl font-extrabold text-white">
              {storeTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Selecciona el artículo de tu interés y envía tu consulta directa por WhatsApp.
            </p>
          </div>

          <Link
            href="/crear-catalogo"
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-2.5 rounded-sm transition-colors self-start sm:self-auto"
          >
            <span>Crear mi propio catálogo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {displayedProducts.map((product) => {
            const custom = parsedItems.get(product.slug);
            const photo =
              custom && product.images.gallery[custom.photoIndex]
                ? product.images.gallery[custom.photoIndex]
                : product.images.main;
            const displayPrice = custom?.price
              ? Number(custom.price).toFixed(2)
              : product.commercial.retailPrice.toFixed(2);
            const displayPromo =
              custom !== undefined
                ? custom.promo
                : product.commercial.promoHighlight;

            const orderText = encodeURIComponent(
              `Hola ${storeTitle}, me interesa este producto de tu catálogo:\n• ${product.name}\n• Precio publicado: $${displayPrice}`
            );

            return (
              <article
                key={product.id}
                className="bg-white border border-slate-200 rounded-sm flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="relative aspect-square bg-white border-b border-slate-100">
                    <Image
                      src={photo}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-contain p-3 sm:p-4"
                    />
                    {displayPromo && (
                      <span className="absolute top-2 left-2 max-w-[calc(100%-1rem)] truncate bg-[#FF9417] text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm">
                        {displayPromo}
                      </span>
                    )}
                  </div>

                  <div className="p-3 sm:p-4 space-y-1.5">
                    <h2 className="font-heading text-xs sm:text-[15px] font-bold text-[#08264D] line-clamp-2">
                      {product.name}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-slate-600 line-clamp-2">
                      {product.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="px-3 pb-3 sm:px-4 sm:pb-4 space-y-2.5">
                  <div className="bg-[#F7F9FC] border border-slate-200 rounded-sm p-2.5 flex items-baseline justify-between">
                    <span className="text-[11px] text-slate-500">Precio</span>
                    <span className="font-heading text-base sm:text-lg font-extrabold text-[#08264D]">
                      ${displayPrice}
                    </span>
                  </div>

                  <a
                    href={`https://wa.me/${targetWhatsapp}?text=${orderText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-xs py-2.5 px-3 rounded-sm transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Pedir por WhatsApp</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

export default function CustomCatalogPage({
  params,
  searchParams,
}: CustomCatalogPageProps) {
  return (
    <div className="bg-[#F7F9FC] min-h-screen">
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-sm text-slate-500">
            Cargando catálogo digital...
          </div>
        }
      >
        <CustomCatalogContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

