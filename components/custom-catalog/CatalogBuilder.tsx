'use client';

import { useState, useMemo, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Check,
  Copy,
  MessageSquare,
  Sparkles,
  ExternalLink,
  ShoppingBag,
  Tag,
  ArrowUp,
  Store,
  User,
  Layers,
} from 'lucide-react';
import {
  PublicProduct,
  ProductCategorySlug,
  MixedComboItem,
} from '@/types/product';
import { BUSINESS_CONFIG } from '@/config/business';

interface CatalogBuilderProps {
  products: PublicProduct[];
  mixedCombos?: MixedComboItem[];
}

interface SelectedCatalogItem {
  productId: string;
  quantity: number;
}

interface SelectedComboItem {
  comboId: string;
  quantity: number;
}

interface AppliedMixedComboDiscount {
  combo: MixedComboItem;
  count: number;
  savings: number;
}

type PricingMode = 'minorista' | 'mayorista';

const CATEGORY_LABELS: Record<ProductCategorySlug, string> = {
  'deportes-recreacion': 'Deportes y Recreación',
  'belleza-accesorios': 'Accesorios y Automotriz',
  'iluminacion-climatizacion': 'Iluminación y Climatización',
  'cocina-utilitarios': 'Cocina y Utilitarios',
  'hogar-limpieza': 'Hogar y Limpieza',
};

function getWholesalePricing(product: PublicProduct, quantity: number) {
  const { merchantPrice, merchantMinQty, wholesaleTiers, retailPrice } =
    product.commercial;

  let activeUnitPrice = merchantPrice;
  let activeTierLabel: string | null = null;

  if (Array.isArray(wholesaleTiers) && wholesaleTiers.length > 0) {
    const matched = wholesaleTiers
      .filter(
        (t) =>
          quantity >= t.minQty &&
          (t.maxQty === undefined || quantity <= t.maxQty)
      )
      .sort((a, b) => b.minQty - a.minQty);

    if (matched.length > 0) {
      activeUnitPrice = matched[0].unitPrice;
      activeTierLabel = matched[0].label;
    }
  }

  return {
    baseWholesalePrice: merchantPrice,
    minQty: merchantMinQty,
    activeUnitPrice,
    subtotal: quantity * activeUnitPrice,
    retailPrice,
    activeTierLabel,
  };
}

function calculateLinePricing(
  product: PublicProduct,
  quantity: number,
  mode: PricingMode
) {
  const { retailPrice, comboOffer } = product.commercial;

  if (mode === 'mayorista') {
    const wholesale = getWholesalePricing(product, quantity);
    return {
      activeUnitPrice: wholesale.activeUnitPrice,
      subtotal: wholesale.subtotal,
      appliedPromo: wholesale.activeTierLabel
        ? `Escala mayorista: ${wholesale.activeTierLabel}`
        : quantity >= wholesale.minQty
          ? `Tarifa mayorista activa (${wholesale.minQty}+ uds.)`
          : `Precio mayorista (mín. sugerido ${wholesale.minQty} uds.)`,
    };
  }

  if (comboOffer && quantity >= comboOffer.units) {
    const fullCombos = Math.floor(quantity / comboOffer.units);
    const remainder = quantity % comboOffer.units;
    return {
      activeUnitPrice: retailPrice,
      subtotal: fullCombos * comboOffer.comboPrice + remainder * retailPrice,
      appliedPromo: `${fullCombos} ${fullCombos === 1 ? 'combo' : 'combos'} de ${comboOffer.units} uds.`,
    };
  }

  return {
    activeUnitPrice: retailPrice,
    subtotal: quantity * retailPrice,
    appliedPromo: null,
  };
}

function detectAutomaticMixedCombos(
  enrichedProducts: Array<{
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
    enrichedProducts.length === 0
  ) {
    return { appliedCombos: [], totalMixedSavings: 0, matchedSlugs };
  }

  const remainingBySlug = new Map<string, number>();
  const retailBySlug = new Map<string, number>();

  enrichedProducts.forEach((entry) => {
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

function generateUniqueCode(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function CatalogBuilder({
  products,
  mixedCombos = [],
}: CatalogBuilderProps) {
  const [pricingMode, setPricingMode] = useState<PricingMode>('minorista');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedItems, setSelectedItems] = useState<SelectedCatalogItem[]>([]);
  const [selectedCombos, setSelectedCombos] = useState<SelectedComboItem[]>([]);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const catalogTopRef = useRef<HTMLDivElement>(null);
  const generatedBoxRef = useRef<HTMLDivElement>(null);

  const handleSelectPricingMode = (mode: PricingMode) => {
    if (mode !== pricingMode) {
      setPricingMode(mode);
      setGeneratedUrl(null);
      if (mode === 'mayorista' && selectedCategory === 'paquetes-combos') {
        setSelectedCategory('all');
      }
    }
  };

  const availableCategories = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.category))).map((slug) => ({
      slug,
      label: CATEGORY_LABELS[slug] ?? slug,
    }));
  }, [products]);

  const filteredCombos = useMemo(() => {
    if (pricingMode !== 'minorista' || mixedCombos.length === 0) return [];
    if (
      selectedCategory !== 'all' &&
      selectedCategory !== 'paquetes-combos'
    ) {
      return [];
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return mixedCombos;
    return mixedCombos.filter(
      (combo) =>
        combo.name.toLowerCase().includes(q) ||
        combo.itemsSummary.toLowerCase().includes(q) ||
        (combo.badge && combo.badge.toLowerCase().includes(q))
    );
  }, [mixedCombos, pricingMode, selectedCategory, searchQuery]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'paquetes-combos') return [];
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.shortName.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [products, searchQuery, selectedCategory]);

  const selectedProductMap = useMemo(() => {
    const map = new Map<string, number>();
    selectedItems.forEach((item) => map.set(item.productId, item.quantity));
    return map;
  }, [selectedItems]);

  const selectedComboMap = useMemo(() => {
    const map = new Map<string, number>();
    selectedCombos.forEach((item) => map.set(item.comboId, item.quantity));
    return map;
  }, [selectedCombos]);

  const handleAddProduct = (productId: string) => {
    setGeneratedUrl(null);
    setSelectedItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const handleUpdateProductQty = (productId: string, newQty: number) => {
    setGeneratedUrl(null);
    if (newQty <= 0) {
      setSelectedItems((prev) =>
        prev.filter((item) => item.productId !== productId)
      );
      return;
    }
    setSelectedItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: newQty } : item
      )
    );
  };

  const handleRemoveProduct = (productId: string) => {
    setGeneratedUrl(null);
    setSelectedItems((prev) =>
      prev.filter((item) => item.productId !== productId)
    );
  };

  const handleAddCombo = (comboId: string) => {
    setGeneratedUrl(null);
    setSelectedCombos((prev) => {
      const existing = prev.find((item) => item.comboId === comboId);
      if (existing) {
        return prev.map((item) =>
          item.comboId === comboId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { comboId, quantity: 1 }];
    });
  };

  const handleUpdateComboQty = (comboId: string, newQty: number) => {
    setGeneratedUrl(null);
    if (newQty <= 0) {
      setSelectedCombos((prev) =>
        prev.filter((item) => item.comboId !== comboId)
      );
      return;
    }
    setSelectedCombos((prev) =>
      prev.map((item) =>
        item.comboId === comboId ? { ...item, quantity: newQty } : item
      )
    );
  };

  const handleRemoveCombo = (comboId: string) => {
    setGeneratedUrl(null);
    setSelectedCombos((prev) =>
      prev.filter((item) => item.comboId !== comboId)
    );
  };

  const enrichedProducts = useMemo(() => {
    return selectedItems
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          product,
          quantity: item.quantity,
          ...calculateLinePricing(product, item.quantity, pricingMode),
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [selectedItems, products, pricingMode]);

  const enrichedCombos = useMemo(() => {
    if (pricingMode !== 'minorista') return [];
    return selectedCombos
      .map((item) => {
        const combo = mixedCombos.find((c) => c.id === item.comboId);
        if (!combo) return null;
        const relatedProducts = combo.productSlugs
          .map((slug) => products.find((p) => p.slug === slug))
          .filter((p): p is PublicProduct => Boolean(p));

        return {
          combo,
          quantity: item.quantity,
          subtotal: item.quantity * combo.comboPrice,
          totalSavings: item.quantity * combo.savings,
          previewImage: relatedProducts[0]?.images.main ?? null,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [selectedCombos, mixedCombos, products, pricingMode]);

  const autoMixedResult = useMemo(() => {
    return detectAutomaticMixedCombos(
      enrichedProducts,
      mixedCombos,
      pricingMode
    );
  }, [enrichedProducts, mixedCombos, pricingMode]);

  const totalEntriesCount = enrichedProducts.length + enrichedCombos.length;
  const totalUnitsCount =
    enrichedProducts.reduce((acc, item) => acc + item.quantity, 0) +
    enrichedCombos.reduce((acc, item) => acc + item.quantity, 0);

  const productsSubtotalBeforeMixed = enrichedProducts.reduce((acc, item) => {
    if (
      pricingMode === 'minorista' &&
      autoMixedResult.matchedSlugs.has(item.product.slug)
    ) {
      return acc + item.quantity * item.product.commercial.retailPrice;
    }
    return acc + item.subtotal;
  }, 0);

  const combosSubtotal = enrichedCombos.reduce(
    (acc, item) => acc + item.subtotal,
    0
  );

  const subtotalBeforeMixedDiscount =
    productsSubtotalBeforeMixed + combosSubtotal;

  const estimatedTotal = Math.max(
    0,
    subtotalBeforeMixedDiscount - autoMixedResult.totalMixedSavings
  );

  const handleGenerateCatalog = () => {
    if (totalEntriesCount === 0) return;
    const code = generateUniqueCode();
    const productTokens = enrichedProducts.map(
      (entry) => `${entry.product.id}.${entry.quantity}`
    );
    const comboTokens = enrichedCombos.map(
      (entry) => `combo:${entry.combo.id}.${entry.quantity}`
    );
    const serialized = [...comboTokens, ...productTokens].join(',');

    setGeneratedUrl(
      `${BUSINESS_CONFIG.domain}/catalogo/${code}?m=${pricingMode}&s=${serialized}`
    );
    setCopied(false);
    setTimeout(() => {
      generatedBoxRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 80);
  };

  const handleCopyLink = async () => {
    if (!generatedUrl) return;
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const whatsappShareUrl = useMemo(() => {
    if (!generatedUrl) return '#';
    const intro =
      pricingMode === 'mayorista'
        ? '¡Hola! Te comparto mi catálogo mayorista de FT Market EC. Aquí puedes revisar los productos disponibles y sus precios al por mayor:'
        : '¡Hola! Te comparto mi catálogo minorista de FT Market EC. Aquí puedes revisar los productos y paquetes promocionales disponibles:';
    return `https://wa.me/?text=${encodeURIComponent(`${intro}\n${generatedUrl}`)}`;
  }, [generatedUrl, pricingMode]);

  const relativePreviewPath = generatedUrl
    ? generatedUrl.replace(BUSINESS_CONFIG.domain, '')
    : '#';

  const totalAvailableDisplayed =
    filteredCombos.length + filteredProducts.length;

  return (
    <div ref={catalogTopRef} className="space-y-8">
      {/* Selector Minorista vs. Mayorista */}
      <div className="bg-white border border-slate-200 rounded-sm p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#08264D]">
            1. Elige la lista de precios para tu catálogo
          </span>
          <span className="text-xs text-slate-500">
            Los precios, paquetes y el enlace generado se adaptarán automáticamente
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSelectPricingMode('minorista')}
            className={`text-left p-3.5 sm:p-4 rounded-sm border-2 transition-all flex items-start gap-3 ${
              pricingMode === 'minorista'
                ? 'border-[#104F91] bg-[#104F91]/5'
                : 'border-slate-200 bg-[#F7F9FC] hover:border-slate-300'
            }`}
          >
            <div
              className={`p-2 rounded-sm shrink-0 ${
                pricingMode === 'minorista'
                  ? 'bg-[#104F91] text-white'
                  : 'bg-white text-[#08264D] border border-slate-200'
              }`}
            >
              <User className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-heading text-sm font-extrabold text-[#08264D]">
                  Precios Minoristas
                </span>
                {pricingMode === 'minorista' && (
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[#104F91] text-white rounded-sm">
                    Activo
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Venta al detalle por unidad, combos por cantidad y paquetes combinados.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectPricingMode('mayorista')}
            className={`text-left p-3.5 sm:p-4 rounded-sm border-2 transition-all flex items-start gap-3 ${
              pricingMode === 'mayorista'
                ? 'border-[#FF9417] bg-[#FF9417]/5'
                : 'border-slate-200 bg-[#F7F9FC] hover:border-slate-300'
            }`}
          >
            <div
              className={`p-2 rounded-sm shrink-0 ${
                pricingMode === 'mayorista'
                  ? 'bg-[#FF9417] text-white'
                  : 'bg-white text-[#08264D] border border-slate-200'
              }`}
            >
              <Store className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-heading text-sm font-extrabold text-[#08264D]">
                  Precios Mayoristas
                </span>
                {pricingMode === 'mayorista' && (
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[#FF9417] text-white rounded-sm">
                    Activo
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tarifas al por mayor por unidad y escalas de volumen para distribuidores y tiendas.
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Buscador y filtros por categoría */}
      <div className="bg-white border border-slate-200 rounded-sm p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar producto o paquete por nombre..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F7F9FC] border border-slate-300 rounded-sm text-[#08264D] placeholder:text-slate-400 focus:outline-none focus:border-[#104F91] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs font-bold rounded-sm border transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#08264D] text-white border-[#08264D]'
                : 'bg-[#F7F9FC] text-[#08264D] border-slate-200 hover:border-[#104F91]'
            }`}
          >
            Todos (
            {products.length +
              (pricingMode === 'minorista' ? mixedCombos.length : 0)}
            )
          </button>

          {pricingMode === 'minorista' && mixedCombos.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedCategory('paquetes-combos')}
              className={`px-3 py-1.5 text-xs font-bold rounded-sm border transition-colors inline-flex items-center gap-1.5 ${
                selectedCategory === 'paquetes-combos'
                  ? 'bg-[#FF9417] text-white border-[#FF9417]'
                  : 'bg-[#FF9417]/10 text-[#08264D] border-[#FF9417]/40 hover:border-[#FF9417]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Paquetes y Combos ({mixedCombos.length})</span>
            </button>
          )}

          {availableCategories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3 py-1.5 text-xs font-bold rounded-sm border transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-[#104F91] text-white border-[#104F91]'
                  : 'bg-[#F7F9FC] text-[#08264D] border-slate-200 hover:border-[#104F91]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Layout principal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg sm:text-xl font-extrabold text-[#08264D]">
              Opciones disponibles ({totalAvailableDisplayed})
            </h2>
            {(selectedCategory !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-[#104F91] hover:underline"
              >
                Limpiar filtros
              </button>
            )}
          </div>

          {totalAvailableDisplayed === 0 ? (
            <div className="bg-white border border-slate-200 rounded-sm p-8 text-center space-y-2">
              <p className="font-heading text-base font-bold text-[#08264D]">
                No encontramos productos o combos con ese criterio
              </p>
              <p className="text-xs text-slate-500">
                Intenta con otro término o selecciona otra categoría.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Bloque de Paquetes Combinados (Modo Minorista) */}
              {filteredCombos.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#104F91]">
                      Paquetes Combinados
                    </span>
                    <span className="h-px flex-1 bg-slate-200" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredCombos.map((combo) => {
                      const qtyInCatalog = selectedComboMap.get(combo.id) ?? 0;
                      const relatedProducts = combo.productSlugs
                        .map((slug) => products.find((p) => p.slug === slug))
                        .filter((p): p is PublicProduct => Boolean(p));

                      return (
                        <article
                          key={combo.id}
                          className={`bg-white border rounded-sm flex flex-col justify-between overflow-hidden transition-all ${
                            qtyInCatalog > 0
                              ? 'border-[#FF9417] ring-1 ring-[#FF9417]/30'
                              : 'border-slate-200 hover:border-[#FF9417]/70'
                          }`}
                        >
                          <div>
                            <div className="relative aspect-square bg-[#F7F9FC] border-b border-slate-100 p-3 flex items-center justify-center">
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
                                  className="object-contain p-3"
                                />
                              ) : (
                                <Layers className="w-10 h-10 text-[#104F91]/40" />
                              )}

                              {combo.badge && (
                                <span className="absolute top-2 left-2 bg-[#FF9417] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                                  {combo.badge}
                                </span>
                              )}

                              {qtyInCatalog > 0 && (
                                <span className="absolute top-2 right-2 bg-[#08264D] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm">
                                  {qtyInCatalog} en lista
                                </span>
                              )}
                            </div>

                            <div className="p-3.5 space-y-1.5">
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#FF9417]">
                                Paquete Combinado
                              </span>
                              <h3 className="font-heading text-sm font-bold text-[#08264D] leading-snug">
                                {combo.name}
                              </h3>
                              <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                                {combo.itemsSummary}
                              </p>
                            </div>
                          </div>

                          <div className="px-3.5 pb-3.5 pt-1 space-y-3">
                            <div className="bg-[#F7F9FC] border border-slate-200/80 rounded-sm p-2.5 space-y-1">
                              <div className="flex items-baseline justify-between">
                                <span className="text-[11px] text-slate-400 line-through">
                                  Regular: ${combo.regularPrice.toFixed(2)}
                                </span>
                                <span className="font-heading text-base font-extrabold text-[#08264D]">
                                  ${combo.comboPrice.toFixed(2)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/80">
                                <span className="text-slate-600">
                                  Ahorro directo
                                </span>
                                <span className="font-bold text-emerald-700">
                                  -${combo.savings.toFixed(2)}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleAddCombo(combo.id)}
                              className={`w-full inline-flex items-center justify-center gap-1.5 font-bold text-xs py-2.5 px-3 rounded-sm transition-colors ${
                                qtyInCatalog > 0
                                  ? 'bg-[#FF9417] hover:bg-[#E57F06] text-white'
                                  : 'bg-[#08264D] hover:bg-[#104F91] text-white'
                              }`}
                            >
                              <Plus className="w-4 h-4" />
                              <span>
                                {qtyInCatalog > 0
                                  ? 'Agregar otro paquete'
                                  : 'Agregar paquete al catálogo'}
                              </span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Bloque de Productos Individuales */}
              {filteredProducts.length > 0 && (
                <div className="space-y-3">
                  {filteredCombos.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#104F91]">
                        Productos Individuales
                      </span>
                      <span className="h-px flex-1 bg-slate-200" />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredProducts.map((product) => {
                      const qtyInCatalog =
                        selectedProductMap.get(product.id) ?? 0;
                      const {
                        retailPrice,
                        comboOffer,
                        promoHighlight,
                        merchantPrice,
                        merchantMinQty,
                      } = product.commercial;

                      const displayedPrice =
                        pricingMode === 'mayorista'
                          ? merchantPrice
                          : retailPrice;

                      return (
                        <article
                          key={product.id}
                          className={`bg-white border rounded-sm flex flex-col justify-between overflow-hidden transition-all ${
                            qtyInCatalog > 0
                              ? 'border-[#104F91] ring-1 ring-[#104F91]/20'
                              : 'border-slate-200 hover:border-[#104F91]/50'
                          }`}
                        >
                          <div>
                            <div className="relative aspect-square bg-white border-b border-slate-100">
                              <Image
                                src={product.images.main}
                                alt={product.name}
                                fill
                                sizes="(max-width: 640px) 90vw, (max-width: 1280px) 45vw, 25vw"
                                className="object-contain p-3"
                              />

                              {pricingMode === 'mayorista' ? (
                                <span className="absolute top-2 left-2 bg-[#104F91] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                                  Mayorista · {merchantMinQty}+ uds.
                                </span>
                              ) : promoHighlight ? (
                                <span className="absolute top-2 left-2 max-w-[calc(100%-1rem)] truncate bg-[#FF9417] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                                  {promoHighlight}
                                </span>
                              ) : null}

                              {qtyInCatalog > 0 && (
                                <span className="absolute top-2 right-2 bg-[#08264D] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm">
                                  {qtyInCatalog} en lista
                                </span>
                              )}
                            </div>

                            <div className="p-3.5 space-y-1.5">
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#104F91]">
                                {CATEGORY_LABELS[product.category]}
                              </span>
                              <h3 className="font-heading text-sm font-bold text-[#08264D] leading-snug line-clamp-2">
                                {product.name}
                              </h3>
                              <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                                {product.shortDescription}
                              </p>
                            </div>
                          </div>

                          <div className="px-3.5 pb-3.5 pt-1 space-y-3">
                            <div className="bg-[#F7F9FC] border border-slate-200/80 rounded-sm p-2.5 space-y-1">
                              <div className="flex items-baseline justify-between">
                                <span className="text-[11px] text-slate-500">
                                  {pricingMode === 'mayorista'
                                    ? 'Precio mayorista'
                                    : 'Precio minorista'}
                                </span>
                                <span className="font-heading text-base font-extrabold text-[#08264D]">
                                  ${displayedPrice.toFixed(2)}
                                </span>
                              </div>

                              {pricingMode === 'mayorista' ? (
                                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/80">
                                  <span className="text-slate-500">
                                    Ref. minorista: ${retailPrice.toFixed(2)}
                                  </span>
                                  <span className="font-bold text-emerald-700">
                                    Mín. {merchantMinQty} uds.
                                  </span>
                                </div>
                              ) : comboOffer ? (
                                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/80">
                                  <span className="inline-flex items-center gap-1 text-slate-600">
                                    <Tag className="w-3 h-3 text-[#FF9417]" />
                                    <span>Combo {comboOffer.units} uds.</span>
                                  </span>
                                  <span className="font-bold text-[#FF9417]">
                                    ${comboOffer.comboPrice.toFixed(2)}
                                  </span>
                                </div>
                              ) : null}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleAddProduct(product.id)}
                              className={`w-full inline-flex items-center justify-center gap-1.5 font-bold text-xs py-2.5 px-3 rounded-sm transition-colors ${
                                qtyInCatalog > 0
                                  ? 'bg-[#104F91] hover:bg-[#08264D] text-white'
                                  : 'bg-[#08264D] hover:bg-[#104F91] text-white'
                              }`}
                            >
                              <Plus className="w-4 h-4" />
                              <span>
                                {qtyInCatalog > 0
                                  ? 'Agregar otra unidad'
                                  : 'Agregar a mi catálogo'}
                              </span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Barra lateral: Mi catálogo personalizado */}
        <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
            <div className="bg-[#08264D] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#FF9417]" />
                  <h2 className="font-heading text-base font-extrabold">
                    Mi catálogo personalizado
                  </h2>
                </div>
                <span className="block text-[11px] text-slate-300">
                  Lista:{' '}
                  <strong className="text-white">
                    {pricingMode === 'mayorista'
                      ? 'Precios Mayoristas'
                      : 'Precios Minoristas'}
                  </strong>
                </span>
              </div>

              <span className="bg-[#FF9417] text-white text-xs font-extrabold px-2.5 py-0.5 rounded-sm shrink-0">
                {totalEntriesCount}{' '}
                {totalEntriesCount === 1 ? 'ítem' : 'ítems'}
              </span>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {totalEntriesCount === 0 ? (
                <div className="py-8 text-center space-y-2 border border-dashed border-slate-200 rounded-sm px-4">
                  <p className="font-heading text-sm font-bold text-[#08264D]">
                    Tu catálogo aún está vacío
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Haz clic en «Agregar a mi catálogo» en los productos o paquetes que deseas incluir para generar tu enlace.
                  </p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto pr-1">
                    {/* Paquetes combinados seleccionados */}
                    {enrichedCombos.map(
                      ({
                        combo,
                        quantity,
                        subtotal,
                        totalSavings,
                        previewImage,
                      }) => (
                        <div
                          key={`combo-${combo.id}`}
                          className="py-3 first:pt-0 last:pb-0 flex items-start gap-3"
                        >
                          <div className="relative w-14 h-14 bg-[#F7F9FC] border border-slate-200 rounded-sm overflow-hidden shrink-0 flex items-center justify-center">
                            {previewImage ? (
                              <Image
                                src={previewImage}
                                alt={combo.name}
                                fill
                                sizes="56px"
                                className="object-contain p-1"
                              />
                            ) : (
                              <Layers className="w-5 h-5 text-[#FF9417]" />
                            )}
                          </div>

                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="block text-[9px] font-bold uppercase tracking-wider text-[#FF9417]">
                                  Paquete Combinado
                                </span>
                                <h3 className="font-heading text-xs font-bold text-[#08264D] line-clamp-2">
                                  {combo.name}
                                </h3>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveCombo(combo.id)}
                                aria-label={`Eliminar ${combo.name}`}
                                className="text-slate-400 hover:text-red-600 p-0.5 transition-colors shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <p className="text-[11px] text-slate-500 line-clamp-1">
                              {combo.itemsSummary}
                            </p>

                            <div className="flex items-center justify-between text-[11px] text-slate-500">
                              <span>
                                Paquete: ${combo.comboPrice.toFixed(2)}
                              </span>
                              <span className="font-heading font-extrabold text-[#08264D] text-xs">
                                ${subtotal.toFixed(2)}
                              </span>
                            </div>

                            <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-sm">
                              Ahorras ${totalSavings.toFixed(2)}
                            </span>

                            <div className="flex items-center justify-between pt-1">
                              <div className="inline-flex items-center border border-slate-300 rounded-sm bg-[#F7F9FC]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateComboQty(
                                      combo.id,
                                      quantity - 1
                                    )
                                  }
                                  aria-label="Reducir cantidad"
                                  className="p-1.5 text-slate-600 hover:text-[#08264D]"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-2.5 text-xs font-bold text-[#08264D]">
                                  {quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateComboQty(
                                      combo.id,
                                      quantity + 1
                                    )
                                  }
                                  aria-label="Aumentar cantidad"
                                  className="p-1.5 text-slate-600 hover:text-[#08264D]"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    )}

                    {/* Productos individuales seleccionados */}
                    {enrichedProducts.map(
                      ({
                        product,
                        quantity,
                        activeUnitPrice,
                        subtotal,
                        appliedPromo,
                      }) => {
                        const isPartOfMixedCombo =
                          pricingMode === 'minorista' &&
                          autoMixedResult.matchedSlugs.has(product.slug);

                        return (
                          <div
                            key={product.id}
                            className="py-3 first:pt-0 last:pb-0 flex items-start gap-3"
                          >
                            <div className="relative w-14 h-14 bg-[#F7F9FC] border border-slate-200 rounded-sm overflow-hidden shrink-0">
                              <Image
                                src={product.images.main}
                                alt={product.name}
                                fill
                                sizes="56px"
                                className="object-contain p-1"
                              />
                            </div>

                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="font-heading text-xs font-bold text-[#08264D] line-clamp-2">
                                  {product.name}
                                </h3>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveProduct(product.id)
                                  }
                                  aria-label={`Eliminar ${product.name}`}
                                  className="text-slate-400 hover:text-red-600 p-0.5 transition-colors shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="flex items-center justify-between text-[11px] text-slate-500">
                                <span>
                                  {pricingMode === 'mayorista'
                                    ? 'Mayorista'
                                    : 'Minorista'}
                                  : ${activeUnitPrice.toFixed(2)}
                                </span>
                                <span className="font-heading font-extrabold text-[#08264D] text-xs">
                                  ${subtotal.toFixed(2)}
                                </span>
                              </div>

                              {isPartOfMixedCombo ? (
                                <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-sm">
                                  Incluido en oferta combinada
                                </span>
                              ) : appliedPromo ? (
                                <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-sm">
                                  {appliedPromo}
                                </span>
                              ) : null}

                              <div className="flex items-center justify-between pt-1">
                                <div className="inline-flex items-center border border-slate-300 rounded-sm bg-[#F7F9FC]">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateProductQty(
                                        product.id,
                                        quantity - 1
                                      )
                                    }
                                    aria-label="Reducir cantidad"
                                    className="p-1.5 text-slate-600 hover:text-[#08264D]"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="px-2.5 text-xs font-bold text-[#08264D]">
                                    {quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateProductQty(
                                        product.id,
                                        quantity + 1
                                      )
                                    }
                                    aria-label="Aumentar cantidad"
                                    className="p-1.5 text-slate-600 hover:text-[#08264D]"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>

                  {/* Aviso automático cuando se detecta Combo Mixto / Familiar / Emprendedor */}
                  {autoMixedResult.appliedCombos.length > 0 && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-sm p-3 space-y-1.5">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        Oferta combinada aplicada automáticamente
                      </span>
                      {autoMixedResult.appliedCombos.map(({ combo, count, savings }) => (
                        <div
                          key={combo.id}
                          className="flex items-center justify-between text-xs text-emerald-900"
                        >
                          <span className="font-semibold">
                            {count}x {combo.name}
                          </span>
                          <span className="font-extrabold">
                            -${savings.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="bg-[#F7F9FC] border border-slate-200 rounded-sm p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>Modalidad seleccionada:</span>
                      <span className="font-bold text-[#08264D]">
                        {pricingMode === 'mayorista' ? 'Mayorista' : 'Minorista'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>Ítems seleccionados:</span>
                      <span className="font-semibold text-[#08264D]">
                        {totalEntriesCount} ({totalUnitsCount}{' '}
                        {totalUnitsCount === 1 ? 'unidad' : 'unidades'})
                      </span>
                    </div>
                    {autoMixedResult.totalMixedSavings > 0 && (
                      <div className="flex items-center justify-between text-xs text-emerald-700 font-bold">
                        <span>Descuento por combo:</span>
                        <span>
                          -${autoMixedResult.totalMixedSavings.toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-baseline justify-between pt-2 border-t border-slate-200">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#08264D]">
                        Total estimado:
                      </span>
                      <div className="text-right">
                        {autoMixedResult.totalMixedSavings > 0 && (
                          <span className="block text-[11px] text-slate-400 line-through">
                            ${subtotalBeforeMixedDiscount.toFixed(2)}
                          </span>
                        )}
                        <span className="font-heading text-xl font-extrabold text-[#104F91]">
                          ${estimatedTotal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={handleGenerateCatalog}
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-sm py-3 px-4 rounded-sm transition-colors"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Generar mi catálogo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        catalogTopRef.current?.scrollIntoView({
                          behavior: 'smooth',
                        })
                      }
                      className="w-full inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#F7F9FC] text-[#08264D] border border-slate-300 font-semibold text-xs py-2.5 px-4 rounded-sm transition-colors"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                      <span>Seguir agregando productos</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {generatedUrl && (
            <div
              ref={generatedBoxRef}
              className="bg-white border-2 border-[#104F91] rounded-sm p-5 space-y-4 shadow-[0_8px_24px_rgba(8,38,77,0.08)]"
            >
              <div className="space-y-1">
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-sm">
                  Enlace único · Lista{' '}
                  {pricingMode === 'mayorista' ? 'Mayorista' : 'Minorista'}
                </span>
                <h3 className="font-heading text-base font-extrabold text-[#08264D]">
                  Tu catálogo digital está listo
                </h3>
                <p className="text-xs text-slate-600">
                  Compártelo por WhatsApp o copia el enlace para abrirlo desde cualquier dispositivo.
                </p>
              </div>

              <div className="bg-[#F7F9FC] border border-slate-200 rounded-sm p-2.5">
                <p className="font-mono text-xs text-[#08264D] break-all select-all">
                  {generatedUrl}
                </p>
              </div>

              <div className="space-y-2.5">
                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-xs sm:text-sm py-3 px-4 rounded-sm transition-colors"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>Compartir mi catálogo por WhatsApp</span>
                </a>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center justify-center gap-1.5 bg-[#08264D] hover:bg-[#104F91] text-white font-bold text-xs py-2.5 px-3 rounded-sm transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#FF9417]" />
                        <span>Enlace copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar enlace</span>
                      </>
                    )}
                  </button>

                  <Link
                    href={relativePreviewPath}
                    target="_blank"
                    className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#F7F9FC] text-[#08264D] border border-slate-300 font-bold text-xs py-2.5 px-3 rounded-sm transition-colors"
                  >
                    <span>Ver catálogo</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

