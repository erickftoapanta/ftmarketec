'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  MessageSquare,
  ArrowRight,
  Tag,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { PublicProduct } from '@/types/product';
import { BUSINESS_CONFIG } from '@/config/business';

interface CustomCatalogClientProps {
  allProducts: PublicProduct[];
}

type PricingMode = 'minorista' | 'comerciante';

function getWholesaleInfo(product: PublicProduct): {
  unitPrice: number;
  minUnits: number;
} {
  const c = product.commercial as typeof product.commercial & {
    wholesalePrice?: number;
    wholesaleUnitPrice?: number;
    wholesaleMinUnits?: number;
    minWholesaleUnits?: number;
    wholesale?: {
      unitPrice?: number;
      price?: number;
      minUnits?: number;
    };
  };

  const unitPrice =
    c.wholesalePrice ??
    c.wholesaleUnitPrice ??
    c.wholesale?.unitPrice ??
    c.wholesale?.price ??
    c.retailPrice;

  const minUnits =
    c.wholesaleMinUnits ??
    c.minWholesaleUnits ??
    c.wholesale?.minUnits ??
    12;

  return { unitPrice, minUnits };
}

function calculateLineTotal(
  product: PublicProduct,
  quantity: number,
  mode: PricingMode
) {
  const { retailPrice, comboOffer } = product.commercial;

  if (mode === 'comerciante') {
    const { unitPrice } = getWholesaleInfo(product);
    return {
      unitPrice,
      subtotal: quantity * unitPrice,
    };
  }

  if (comboOffer && quantity >= comboOffer.units) {
    const fullCombos = Math.floor(quantity / comboOffer.units);
    const remainder = quantity % comboOffer.units;
    return {
      unitPrice: retailPrice,
      subtotal: fullCombos * comboOffer.comboPrice + remainder * retailPrice,
    };
  }

  return {
    unitPrice: retailPrice,
    subtotal: quantity * retailPrice,
  };
}

export function CustomCatalogClient({ allProducts }: CustomCatalogClientProps) {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();

  const slug = typeof params?.slug === 'string' ? params.slug : 'seleccion';
  const pricingMode: PricingMode =
    searchParams.get('m') === 'comerciante' ? 'comerciante' : 'minorista';
  const rawSelection = searchParams.get('s');

  const selectedEntries = (() => {
    if (!rawSelection) {
      return allProducts.map((product) => {
        const calc = calculateLineTotal(product, 1, pricingMode);
        return {
          product,
          quantity: 1,
          unitPrice: calc.unitPrice,
          subtotal: calc.subtotal,
        };
      });
    }

    const items: Array<{
      product: PublicProduct;
      quantity: number;
      unitPrice: number;
      subtotal: number;
    }> = [];

    rawSelection.split('-').forEach((token) => {
      const [prodId, qtyStr] = token.split('.');
      const found = allProducts.find(
        (p) => p.id === prodId || p.slug === prodId
      );
      const quantity = Math.max(1, parseInt(qtyStr || '1', 10) || 1);
      if (found) {
        const calc = calculateLineTotal(found, quantity, pricingMode);
        items.push({
          product: found,
          quantity,
          unitPrice: calc.unitPrice,
          subtotal: calc.subtotal,
        });
      }
    });

    return items.length > 0
      ? items
      : allProducts.map((product) => {
          const calc = calculateLineTotal(product, 1, pricingMode);
          return {
            product,
            quantity: 1,
            unitPrice: calc.unitPrice,
            subtotal: calc.subtotal,
          };
        });
  })();

  const totalUnits = selectedEntries.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  const grandTotal = selectedEntries.reduce(
    (sum, item) => sum + item.subtotal,
    0
  );

  const modeLabel =
    pricingMode === 'comerciante'
      ? 'Precios Comerciantes (Mayorista)'
      : 'Precios Minoristas';

  const fullListWhatsappUrl = (() => {
    const lines = [
      `Hola FT Market EC, deseo solicitar los productos de este catálogo personalizado (#${slug.toUpperCase()} · ${modeLabel}):`,
      ...selectedEntries.map(
        (entry) =>
          `• ${entry.quantity}x ${entry.product.name} — $${entry.subtotal.toFixed(2)}`
      ),
      `Total estimado: $${grandTotal.toFixed(2)}`,
    ];
    return `https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
  })();

  return (
    <>
      <section className="bg-[#08264D] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#104F91] text-xs font-bold uppercase tracking-wider text-white">
              <Sparkles className="w-3.5 h-3.5 text-[#FF9417]" />
              <span>
                FT Market EC · #{slug.toUpperCase()} · {modeLabel}
              </span>
            </div>
            <h1 className="font-heading text-2xl sm:text-4xl font-extrabold text-white">
              {pricingMode === 'comerciante'
                ? 'Catálogo de Precios para Comerciantes'
                : 'Catálogo de Productos Seleccionados'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              {pricingMode === 'comerciante'
                ? 'Tarifas mayoristas vigentes de FT Market EC para revendedores y compras al por mayor. Solicita tu pedido directamente por WhatsApp.'
                : 'Precios actualizados y promociones vigentes de FT Market EC. Solicita cualquier artículo individual o el listado completo directamente por WhatsApp.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a
              href={fullListWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-sm transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Pedir selección completa (${grandTotal.toFixed(2)})</span>
            </a>

            <Link
              href="/crear-catalogo"
              className="inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-3 rounded-sm transition-colors"
            >
              <span>Crear mi catálogo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="inline-flex items-center gap-2 font-semibold text-[#08264D]">
            <ShoppingBag className="w-4 h-4 text-[#104F91]" />
            <span>
              {selectedEntries.length}{' '}
              {selectedEntries.length === 1
                ? 'producto incluido'
                : 'productos incluidos'}{' '}
              ({totalUnits} {totalUnits === 1 ? 'unidad' : 'unidades'}) ·{' '}
              <span className="text-[#104F91]">{modeLabel}</span>
            </span>
          </div>
          <div className="font-heading font-extrabold text-[#104F91]">
            Total estimado: ${grandTotal.toFixed(2)}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {selectedEntries.map(({ product, quantity, unitPrice, subtotal }) => {
            const { retailPrice, comboOffer, promoHighlight } =
              product.commercial;
            const wholesale = getWholesaleInfo(product);

            const singleOrderMessage = encodeURIComponent(
              [
                `Hola FT Market EC, deseo pedir este producto del catálogo (${modeLabel}):`,
                `• Producto: ${product.name}`,
                `• Cantidad seleccionada: ${quantity} ${quantity === 1 ? 'unidad' : 'unidades'}`,
                `• Total estimado: $${subtotal.toFixed(2)}`,
              ].join('\n')
            );

            return (
              <article
                key={product.id}
                className="bg-white border border-slate-200 rounded-sm flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="relative aspect-square bg-white border-b border-slate-100">
                    <Image
                      src={product.images.main}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
                      className="object-contain p-4"
                    />

                    {pricingMode === 'comerciante' ? (
                      <span className="absolute top-2 left-2 bg-[#104F91] text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm">
                        Mayorista · {wholesale.minUnits}+ uds.
                      </span>
                    ) : promoHighlight ? (
                      <span className="absolute top-2 left-2 max-w-[calc(100%-1rem)] truncate bg-[#FF9417] text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm">
                        {promoHighlight}
                      </span>
                    ) : null}

                    <span className="absolute top-2 right-2 bg-[#08264D] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm">
                      Cant: {quantity}
                    </span>
                  </div>

                  <div className="p-4 space-y-1.5">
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
                  <div className="bg-[#F7F9FC] border border-slate-200 rounded-sm p-3 space-y-1.5">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-500">
                        {pricingMode === 'comerciante'
                          ? 'Precio comerciante'
                          : 'Precio unitario'}
                      </span>
                      <span className="font-bold text-[#08264D]">
                        ${unitPrice.toFixed(2)}
                      </span>
                    </div>

                    {pricingMode === 'comerciante' ? (
                      <div className="flex items-center justify-between text-[11px] text-slate-600">
                        <span>Ref. minorista: ${retailPrice.toFixed(2)}</span>
                        <span className="font-bold text-emerald-700">
                          Mín. {wholesale.minUnits} uds.
                        </span>
                      </div>
                    ) : comboOffer ? (
                      <div className="flex items-center justify-between text-[11px] text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Tag className="w-3 h-3 text-[#FF9417]" />
                          <span>Combo {comboOffer.units} uds.</span>
                        </span>
                        <span className="font-bold text-[#FF9417]">
                          ${comboOffer.comboPrice.toFixed(2)}
                        </span>
                      </div>
                    ) : null}

                    <div className="pt-1.5 border-t border-slate-200 flex items-baseline justify-between">
                      <span className="text-[11px] font-semibold text-[#104F91]">
                        Subtotal ({quantity} {quantity === 1 ? 'ud.' : 'uds.'})
                      </span>
                      <span className="font-heading text-base font-extrabold text-[#08264D]">
                        ${subtotal.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <a
                    href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${singleOrderMessage}`}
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

