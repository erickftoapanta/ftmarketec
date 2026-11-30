import { INTERNAL_CATALOG, MIXED_COMBOS } from '@/data/catalog';
import {
  MixedComboItem,
  ProductCategorySlug,
  ProductInternalRecord,
  PublicProduct,
} from '@/types/product';

function toPublicProduct(record: ProductInternalRecord): PublicProduct {
  const { acquisitionCost: _hiddenCost, pricing, ...publicFields } = record;
  void _hiddenCost;

  return {
    ...publicFields,
    commercial: {
      retailPrice: pricing.retailPrice,
      compareAtRetailPrice: pricing.compareAtRetailPrice,
      comboOffer: pricing.comboOffer,
      merchantPrice: pricing.merchantPrice,
      merchantMinQty: pricing.merchantMinQty,
      wholesaleTiers: pricing.wholesaleTiers,
      hasMerchantTier: pricing.hasMerchantTier,
      promoHighlight: pricing.promoHighlight,
    },
  };
}

export function getPublishedProducts(): PublicProduct[] {
  return INTERNAL_CATALOG.filter((item) => item.isPublished).map(toPublicProduct);
}

export function getFeaturedProducts(): PublicProduct[] {
  return INTERNAL_CATALOG.filter(
    (item) => item.isPublished && item.isFeatured
  ).map(toPublicProduct);
}

export function getOfferProducts(): PublicProduct[] {
  return INTERNAL_CATALOG.filter(
    (item) => item.isPublished && Boolean(item.pricing.promoHighlight)
  ).map(toPublicProduct);
}

export function getMixedCombos(): MixedComboItem[] {
  return MIXED_COMBOS;
}

export function getProductBySlug(slug: string): PublicProduct | undefined {
  const found = INTERNAL_CATALOG.find(
    (item) => item.isPublished && item.slug === slug
  );
  return found ? toPublicProduct(found) : undefined;
}

export function getRelatedProducts(
  category: ProductCategorySlug,
  excludeId: string,
  limit = 4
): PublicProduct[] {
  const published = getPublishedProducts().filter((p) => p.id !== excludeId);
  const sameCategory = published.filter((p) => p.category === category);
  const others = published.filter((p) => p.category !== category);
  return [...sameCategory, ...others].slice(0, limit);
}

