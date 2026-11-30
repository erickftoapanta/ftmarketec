import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ChevronRight,
  PackageCheck,
  PackageX,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import {
  getProductBySlug,
  getPublishedProducts,
  getRelatedProducts,
} from '@/lib/services/catalogService';
import { getCategoryBySlug } from '@/data/categories';
import { ProductGallery } from '@/components/product/ProductGallery';
import { ProductInquiryConfigurator } from '@/components/product/ProductInquiryConfigurator';
import { ProductCard } from '@/components/catalog/ProductCard';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const products = getPublishedProducts();
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return { title: 'Producto no encontrado' };
  }

  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: `${product.name} — FT Market EC`,
      description: product.shortDescription,
      images: [product.images.main],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const category = getCategoryBySlug(product.category);
  const relatedProducts = getRelatedProducts(product.category, product.id, 4);
  const inStock = product.stock > 0;

  return (
    <div className="bg-white">
      {/* Ruta de navegación */}
      <div className="bg-[#F7F9FC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav
            aria-label="Ruta de navegación"
            className="flex items-center flex-wrap gap-1.5 text-xs text-slate-500"
          >
            <Link href="/" className="hover:text-[#08264D] transition-colors">
              Inicio
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link
              href="/catalogo"
              className="hover:text-[#08264D] transition-colors"
            >
              Catálogo
            </Link>
            {category && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <Link
                  href={`/catalogo?categoria=${category.slug}`}
                  className="hover:text-[#08264D] transition-colors"
                >
                  {category.name}
                </Link>
              </>
            )}
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-[#08264D] truncate max-w-[200px] sm:max-w-md">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      {/* Ficha principal */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-6">
            <ProductGallery
              productName={product.name}
              images={product.images.gallery}
              promoHighlight={product.commercial.promoHighlight}
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  {category && (
                    <Link
                      href={`/catalogo?categoria=${category.slug}`}
                      className="font-bold uppercase tracking-wider text-[#104F91] hover:underline"
                    >
                      {category.name}
                    </Link>
                  )}
                  <span className="text-slate-300">|</span>
                  <span className="font-mono text-slate-500">
                    SKU: {product.sku}
                  </span>
                </div>

                {inStock ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-emerald-50 text-emerald-800 font-semibold">
                    <PackageCheck className="w-4 h-4" />
                    <span>Disponible ({product.stock} uds.)</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-slate-100 text-slate-600 font-semibold">
                    <PackageX className="w-4 h-4" />
                    <span>Bajo pedido</span>
                  </span>
                )}
              </div>

              <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#08264D] leading-tight">
                {product.name}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {product.shortDescription}
              </p>
            </div>

            <ProductInquiryConfigurator product={product} />
          </div>
        </div>

        {/* Descripción y especificaciones */}
        <div className="mt-12 pt-10 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-heading text-lg sm:text-xl font-extrabold text-[#08264D]">
              Descripción del producto
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#F7F9FC] border border-slate-200 rounded-sm p-5 sm:p-6 space-y-4">
            <h2 className="font-heading text-base sm:text-lg font-extrabold text-[#08264D]">
              Características principales
            </h2>
            <ul className="space-y-2.5">
              {product.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#104F91] shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Productos relacionados */}
      {relatedProducts.length > 0 && (
        <section className="bg-[#F7F9FC] border-t border-slate-200 py-12 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
                  Más opciones del catálogo
                </span>
                <h2 className="mt-1 font-heading text-xl sm:text-2xl font-extrabold text-[#08264D]">
                  Productos relacionados
                </h2>
              </div>

              <Link
                href="/catalogo"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#08264D] hover:text-[#104F91]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Ver catálogo</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {relatedProducts.map((related) => (
                <ProductCard key={related.id} product={related} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

