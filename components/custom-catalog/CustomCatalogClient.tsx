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
  Layers,
} from 'lucide-react';
import { PublicProduct, MixedComboItem } from '@/types/product';
import { BUSINESS_CONFIG } from '@/config/business';

interface CustomCatalogClientProps {
  allProducts: PublicProduct[];
  mixedCombos?: MixedComboItem[];
}

interface AppliedMixedComboDiscount {
  combo: MixedComboItem;
  count: number;
  savings: number;
}

type PricingMode = 'minorista' | 'mayorista';

function getWholesaleUnitPrice(product: PublicProduct, quantity: number) {
  const { merchantPrice, wholesaleTiers } = product.commercial;

  if (Array.isArray(wholesaleTiers) && wholesaleTiers.length > 0) {
    const matched = wholesaleTiers
      .filter(
        (t) =>
          quantity >= t.minQty &&
          (t.maxQty === undefined || quantity <= t.maxQty)
      )
      .sort((a, b) => b.minQty - a.minQty);

    if (matched.length > 0) {
      return matched[0].unitPrice;
    }
  }

  return merchantPrice;
}

function calculateLineTotal(
  product: PublicProduct,
  quantity: number,
  mode: PricingMode
) {
  const { retailPrice, comboOffer } = product.commercial;

  if (mode === 'mayorista') {
    const unitPrice = getWholesaleUnitPrice(product, quantity);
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

function detectAutomaticMixedCombos(
  productItems: Array<{
    product: PublicProduct;
    quantity: number;
    subtotal: number;
  }>,
  mixedCombos: MixedComboItem[],
  mode: PricingMode
): {
  appliedCombos: AppliedMixedComboDiscount[];
  totalMixedSavings: number;
  matchedSlugs: Set<string>;
} {
  const matchedSlugs = new Set<string>();
  if (
    mode !== 'minorista' ||
    mixedCombos.length === 0 ||
    productItems.length === 0
  ) {
    return { appliedCombos: [], totalMixedSavings: 0, matchedSlugs };
  }

  const remainingBySlug = new Map<string, number>();
  const retailBySlug = new Map<string, number>();

  productItems.forEach((entry) => {
    remainingBySlug.set(
      entry.product.slug,
      (remainingBySlug.get(entry.product.slug) ?? 0) + entry.quantity
    );
    retailBySlug.set(
      entry.product.slug,
      entry.product.commercial.retailPrice
    );
  });

  const normalizedCombos = mixedCombos
    .map((combo) => {
      const uniqueSlugs = Array.from(new Set(combo.productSlugs));
      if (uniqueSlugs.length < 2) return null;

      const pairRetailSum = uniqueSlugs.reduce(
        (sum, slug) => sum + (retailBySlug.get(slug) ?? 0),
        0
      );
      if (pairRetailSum <= 0) return null;

      const unitsPerSlug = Math.max(
        1,
        Math.round(combo.regularPrice / pairRetailSum)
      );

      return { combo, uniqueSlugs, unitsPerSlug };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.unitsPerSlug - a.unitsPerSlug);

  const appliedCombos: AppliedMixedComboDiscount[] = [];
  let totalMixedSavings = 0;

  for (const entry of normalizedCombos) {
    const { combo, uniqueSlugs, unitsPerSlug } = entry;
    let maxPossible = Infinity;

    for (const slug of uniqueSlugs) {
      const avail = remainingBySlug.get(slug) ?? 0;
      const times = Math.floor(avail / unitsPerSlug);
      if (times < maxPossible) {
        maxPossible = times;
      }
    }

    if (maxPossible > 0 && maxPossible !== Infinity) {
      for (const slug of uniqueSlugs) {
        const avail = remainingBySlug.get(slug) ?? 0;
        remainingBySlug.set(slug, avail - maxPossible * unitsPerSlug);
        matchedSlugs.add(slug);
      }

      const savings = maxPossible * combo.savings;
      totalMixedSavings += savings;
      appliedCombos.push({
        combo,
        count: maxPossible,
        savings,
      });
    }
  }

  return { appliedCombos, totalMixedSavings, matchedSlugs };
}

export function CustomCatalogClient({
  allProducts,
  mixedCombos = [],
}: CustomCatalogClientProps) {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();

  const slug = typeof params?.slug === 'string' ? params.slug : 'seleccion';
  const rawMode = searchParams.get('m');
  const pricingMode: PricingMode =
    rawMode === 'mayorista' || rawMode === 'comerciante'
      ? 'mayorista'
      : 'minorista';
  const rawSelection = searchParams.get('s');

  const parsedSelection = (() => {
    const productItems: Array<{
      product: PublicProduct;
      quantity: number;
      unitPrice: number;
      subtotal: number;
    }> = [];

    const comboItems: Array<{
      combo: MixedComboItem;
      quantity: number;
      subtotal: number;
      relatedProducts: PublicProduct[];
    }> = [];

    if (rawSelection) {
      const tokens = rawSelection.includes(',')
        ? rawSelection.split(',')
        : rawSelection.split('-');

      tokens.forEach((token) => {
        const [rawId, qtyStr] = token.split('.');
        const quantity = Math.max(1, parseInt(qtyStr || '1', 10) || 1);

        if (rawId?.startsWith('combo:')) {
          const comboId = rawId.replace('combo:', '');
          const foundCombo = mixedCombos.find((c) => c.id === comboId);
          if (foundCombo) {
            const relatedProducts = foundCombo.productSlugs
              .map((s) => allProducts.find((p) => p.slug === s))
              .filter((p): p is PublicProduct => Boolean(p));

            comboItems.push({
              combo: foundCombo,
              quantity,
              subtotal: quantity * foundCombo.comboPrice,
              relatedProducts,
            });
          }
          return;
        }

        const foundProduct = allProducts.find(
          (p) => p.id === rawId || p.slug === rawId
        );
        if (foundProduct) {
          const calc = calculateLineTotal(foundProduct, quantity, pricingMode);
          productItems.push({
            product: foundProduct,
            quantity,
            unitPrice: calc.unitPrice,
            subtotal: calc.subtotal,
          });
        }
      });
    }

    if (productItems.length === 0 && comboItems.length === 0) {
      allProducts.forEach((product) => {
        const calc = calculateLineTotal(product, 1, pricingMode);
        productItems.push({
          product,
          quantity: 1,
          unitPrice: calc.unitPrice,
          subtotal: calc.subtotal,
        });
      });
    }

    return { productItems, comboItems };
  })();

  const autoMixedResult = detectAutomaticMixedCombos(
    parsedSelection.productItems,
    mixedCombos,
    pricingMode
  );

  const totalEntriesCount =
    parsedSelection.comboItems.length + parsedSelection.productItems.length;
  const totalUnits =
    parsedSelection.comboItems.reduce((sum, item) => sum + item.quantity, 0) +
    parsedSelection.productItems.reduce((sum, item) => sum + item.quantity, 0);

  const productsSubtotalBeforeMixed = parsedSelection.productItems.reduce(
    (sum, item) => {
      if (
        pricingMode === 'minorista' &&
        autoMixedResult.matchedSlugs.has(item.product.slug)
      ) {
        return sum + item.quantity * item.product.commercial.retailPrice;
      }
      return sum + item.subtotal;
    },
    0
  );

  const grandTotal = Math.max(
    0,
    parsedSelection.comboItems.reduce((sum, item) => sum + item.subtotal, 0) +
      productsSubtotalBeforeMixed -
      autoMixedResult.totalMixedSavings
  );

  const modeLabel =
    pricingMode === 'mayorista' ? 'Precios Mayoristas' : 'Precios Minoristas';

  const fullListWhatsappUrl = (() => {
    const lines = [
      `Hola FT Market EC, deseo solicitar los artículos de este catálogo personalizado (#${slug.toUpperCase()} · ${modeLabel}):`,
      ...parsedSelection.comboItems.map(
        (entry) =>
          `• ${entry.quantity}x ${entry.combo.name} (${entry.combo.itemsSummary}) — $${entry.subtotal.toFixed(2)}`
      ),
      ...parsedSelection.productItems.map(
        (entry) =>
          `• ${entry.quantity}x ${entry.product.name} — $${entry.subtotal.toFixed(2)}`
      ),
      ...autoMixedResult.appliedCombos.map(
        (applied) =>
          `• Oferta aplicada: ${applied.count}x ${applied.combo.name} (-$${applied.savings.toFixed(2)})`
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
              {pricingMode === 'mayorista'
                ? 'Catálogo Mayorista Seleccionado'
                : 'Catálogo Minorista Seleccionado'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              {pricingMode === 'mayorista'
                ? 'Tarifas mayoristas vigentes de FT Market EC para pedidos al por mayor. Solicita tu orden directamente por WhatsApp.'
                : 'Precios minoristas actualizados, combos y promociones vigentes de FT Market EC. Solicita cualquier artículo o el listado completo por WhatsApp.'}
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
              {totalEntriesCount}{' '}
              {totalEntriesCount === 1
                ? 'ítem incluido'
                : 'ítems incluidos'}{' '}
              ({totalUnits} {totalUnits === 1 ? 'unidad' : 'unidades'}) ·{' '}
              <span className="text-[#104F91]">{modeLabel}</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            {autoMixedResult.totalMixedSavings > 0 && (
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-sm">
                Ahorro por oferta combinada: -${autoMixedResult.totalMixedSavings.toFixed(2)}
              </span>
            )}
            <span className="font-heading font-extrabold text-[#104F91]">
              Total estimado: ${grandTotal.toFixed(2)}
            </span>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {autoMixedResult.appliedCombos.length > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-sm p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                Promoción Combinada Activa
              </span>
              <p className="text-xs sm:text-sm font-semibold text-emerald-950">
                {autoMixedResult.appliedCombos
                  .map((a) => `${a.count}x ${a.combo.name} (${a.combo.itemsSummary})`)
                  .join(' · ')}
              </p>
            </div>
            <span className="font-heading text-sm font-extrabold text-emerald-700">
              Ahorras ${autoMixedResult.totalMixedSavings.toFixed(2)} en tu pedido
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Tarjetas de paquetes combinados */}
          {parsedSelection.comboItems.map(
            ({ combo, quantity, subtotal, relatedProducts }) => {
              const singleComboMessage = encodeURIComponent(
                [
                  `Hola FT Market EC, deseo pedir este paquete del catálogo (${modeLabel}):`,
                  `• Paquete: ${combo.name}`,
                  `• Incluye: ${combo.itemsSummary}`,
                  `• Cantidad seleccionada: ${quantity} ${quantity === 1 ? 'paquete' : 'paquetes'}`,
                  `• Total estimado: $${subtotal.toFixed(2)}`,
                ].join('\n')
              );

              return (
                <article
                  key={`combo-${combo.id}`}
                  className="bg-white border border-slate-200 rounded-sm flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="relative aspect-square bg-[#F7F9FC] border-b border-slate-100 p-4 flex items-center justify-center">
                      {relatedProducts.length >= 2 ? (
                        <div className="grid grid-cols-2 gap-2 w-full h-full">
                          {relatedProducts.slice(0, 2).map((rp) => (
                            <div
                              key={rp.id}
                              className="relative w-full h-full bg-white rounded-sm border border-slate-100"
                            >
                              <Image
                                src={rp.images.main}
                                alt={rp.name}
                                fill
                                sizes="(max-width: 640px) 45vw, 15vw"
                                className="object-contain p-2"
                              />
                            </div>
                          ))}
                        </div>
                      ) : relatedProducts[0] ? (
                        <Image
                          src={relatedProducts[0].images.main}
                          alt={combo.name}
                          fill
                          sizes="(max-width: 640px) 90vw, 25vw"
                          className="object-contain p-4"
                        />
                      ) : (
                        <Layers className="w-10 h-10 text-[#104F91]/40" />
                      )}

                      {combo.badge && (
                        <span className="absolute top-2 left-2 bg-[#FF9417] text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm">
                          {combo.badge}
                        </span>
                      )}

                      <span className="absolute top-2 right-2 bg-[#08264D] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm">
                        Cant: {quantity}
                      </span>
                    </div>

                    <div className="p-4 space-y-1.5">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#FF9417]">
                        Paquete Combinado
                      </span>
                      <h2 className="font-heading text-sm sm:text-[15px] font-bold text-[#08264D] line-clamp-2">
                        {combo.name}
                      </h2>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {combo.itemsSummary}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 space-y-3">
                    <div className="bg-[#F7F9FC] border border-slate-200 rounded-sm p-3 space-y-1.5">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="text-slate-400 line-through">
                          Regular: ${combo.regularPrice.toFixed(2)}
                        </span>
                        <span className="font-bold text-[#08264D]">
                          ${combo.comboPrice.toFixed(2)} c/u
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-emerald-700 font-bold">
                        <span>Ahorro total</span>
                        <span>
                          -${(combo.savings * quantity).toFixed(2)}
                        </span>
                      </div>

                      <div className="pt-1.5 border-t border-slate-200 flex items-baseline justify-between">
                        <span className="text-[11px] font-semibold text-[#104F91]">
                          Subtotal ({quantity}{' '}
                          {quantity === 1 ? 'paquete' : 'paquetes'})
                        </span>
                        <span className="font-heading text-base font-extrabold text-[#08264D]">
                          ${subtotal.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <a
                      href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${singleComboMessage}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-xs py-2.5 px-3 rounded-sm transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Pedir paquete por WhatsApp</span>
                    </a>
                  </div>
                </article>
              );
            }
          )}

          {/* Tarjetas de productos individuales */}
          {parsedSelection.productItems.map(
            ({ product, quantity, unitPrice, subtotal }) => {
              const {
                retailPrice,
                comboOffer,
                promoHighlight,
                merchantMinQty,
              } = product.commercial;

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

                      {pricingMode === 'mayorista' ? (
                        <span className="absolute top-2 left-2 bg-[#104F91] text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm">
                          Mayorista · {merchantMinQty}+ uds.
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
                          {pricingMode === 'mayorista'
                            ? 'Precio mayorista'
                            : 'Precio minorista'}
                        </span>
                        <span className="font-bold text-[#08264D]">
                          ${unitPrice.toFixed(2)}
                        </span>
                      </div>

                      {pricingMode === 'mayorista' ? (
                        <div className="flex items-center justify-between text-[11px] text-slate-600">
                          <span>Ref. minorista: ${retailPrice.toFixed(2)}</span>
                          <span className="font-bold text-emerald-700">
                            Mín. {merchantMinQty} uds.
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
            }
          )}
        </div>
      </section>
    </>
  );
}

