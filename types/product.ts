export type ProductCategorySlug =
  | 'deportes-recreacion'
  | 'hogar-limpieza'
  | 'cocina-utilitarios'
  | 'iluminacion-climatizacion'
  | 'belleza-accesorios';

export interface ProductComboOffer {
  units: number;
  comboPrice: number;
  regularTotal: number;
  savings: number;
  label: string;
}

export interface MixedComboItem {
  id: string;
  name: string;
  itemsSummary: string;
  comboPrice: number;
  regularPrice: number;
  savings: number;
  badge?: string;
  productSlugs: string[];
}

export interface WholesaleTier {
  minQty: number;
  maxQty?: number;
  unitPrice: number;
  bundlePrice?: number;
  label: string;
  note?: string;
}

export interface ProductPricing {
  retailPrice: number;
  compareAtRetailPrice?: number;
  comboOffer?: ProductComboOffer;
  merchantPrice: number;
  merchantMinQty: number;
  wholesaleTiers: WholesaleTier[];
  hasMerchantTier: boolean;
  promoHighlight?: string;
}

export interface ProductCommercialInfo {
  retailPrice: number;
  compareAtRetailPrice?: number;
  comboOffer?: ProductComboOffer;
  merchantPrice: number;
  merchantMinQty: number;
  wholesaleTiers: WholesaleTier[];
  hasMerchantTier: boolean;
  promoHighlight?: string;
}

export interface ProductInternalRecord {
  id: string;
  sku: string;
  slug: string;
  name: string;
  shortName: string;
  category: ProductCategorySlug;
  shortDescription: string;
  description: string;
  features: string[];
  images: {
    main: string;
    gallery: string[];
  };
  videoUrl?: string;
  acquisitionCost: number;
  pricing: ProductPricing;
  stock: number;
  isPublished: boolean;
  isFeatured: boolean;
  updatedAt: string;
}

export type PublicProduct = Omit<
  ProductInternalRecord,
  'acquisitionCost' | 'pricing'
> & {
  commercial: ProductCommercialInfo;
};

