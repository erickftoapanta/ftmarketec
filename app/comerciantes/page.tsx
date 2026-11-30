import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Store,
  CheckCircle2,
  Truck,
  ShieldCheck,
  MapPin,
  MessageSquare,
  Tag,
  PackageCheck,
} from 'lucide-react';
import { CategoryGrid } from '@/components/catalog/CategoryGrid';
import { ProductCard } from '@/components/catalog/ProductCard';
import { RevealSection } from '@/components/ui/RevealSection';
import {
  getFeaturedProducts,
  getOfferProducts,
  getMixedCombos,
  getPublishedProducts,
} from '@/lib/services/catalogService';
import {
  getWholesaleInquiryUrl,
  getGeneralInquiryUrl,
  buildComboOrderUrl,
} from '@/lib/utils/whatsapp';
import { BUSINESS_CONFIG } from '@/config/business';

const MERCHANT_HIGHLIGHTS = [
  {
    title: 'Precios para comerciantes',
    detail: 'Tarifas unitarias preferenciales desde 8 o 12 unidades.',
  },
  {
    title: 'Compras por volumen',
    detail: 'Abastecimiento flexible para tiendas físicas y revendedores digitales.',
  },
  {
    title: 'Productos disponibles en Ecuador',
    detail: 'Inventario físico verificado en bodega, sin esperas de importación.',
  },
  {
    title: 'Atención personalizada',
    detail: 'Asesoría directa por WhatsApp con cotizaciones rápidas y claras.',
  },
  {
    title: 'Catálogo personalizado propio',
    detail: 'Crea tu enlace digital con nuestros productos para compartir a tus clientes.',
  },
];

const ADVANTAGES = [
  {
    number: '01',
    title: 'Stock real en Ecuador',
    description:
      'Cada artículo publicado cuenta con disponibilidad verificada para despacho inmediato desde Sangolquí.',
  },
  {
    number: '02',
    title: 'Doble canal de compra',
    description:
      'Adquiere desde 1 unidad o en combo promocional, o accede a precios mayoristas para tu negocio.',
  },
  {
    number: '03',
    title: 'Envíos seguros a todo el país',
    description:
      'Cobertura logística en Quito, Valles y envíos con guía de seguimiento hacia todas las provincias.',
  },
  {
    number: '04',
    title: 'Trato directo y transparente',
    description:
      'Sin intermediarios innecesarios: cotiza, confirma disponibilidad y coordina tu entrega directamente.',
  },
];

export default function HomePage() {
  const featuredProducts = getFeaturedProducts();
  const offerProducts = getOfferProducts();
  const mixedCombos = getMixedCombos();
  const allProducts = getPublishedProducts();

  return (
    <div className="bg-white">
      {/* HERO EDITORIAL ASIMÉTRICO */}
      <section className="relative bg-[#F7F9FC] border-b border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-200 rounded-sm text-xs font-bold uppercase tracking-widest text-[#104F91]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF9417]" />
                <span>Distribución Minorista y Mayorista · Ecuador</span>
              </div>

              <h1 className="font-heading text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-[#08264D] leading-[1.06]">
                PRODUCTOS QUE GENERAN OPORTUNIDADES.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Abastece tu hogar o impulsa tu negocio con artículos seleccionados de alta rotación, combos promocionales y precios mayoristas en Ecuador.
              </p>

              <div className="pt-1 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/catalogo"
                  className="inline-flex items-center justify-center gap-2 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-sm sm:text-base px-6 py-3.5 rounded-sm transition-colors"
                >
                  <span>Explorar catálogo</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={getWholesaleInquiryUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-[#08264D] border border-slate-300 font-bold text-sm sm:text-base px-6 py-3.5 rounded-sm transition-colors"
                >
                  <Store className="w-4 h-4 text-[#104F91]" />
                  <span>Comprar a precio mayorista</span>
                </a>
              </div>

              <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-4">
                <div>
                  <p className="font-heading text-lg sm:text-xl font-extrabold text-[#08264D]">
                    Desde $3.99
                  </p>
                  <p className="text-xs text-slate-500">Compra minorista</p>
                </div>
                <div>
                  <p className="font-heading text-lg sm:text-xl font-extrabold text-[#104F91]">
                    Desde $1.50
                  </p>
                  <p className="text-xs text-slate-500">Tarifa mayorista c/u</p>
                </div>
                <div>
                  <p className="font-heading text-lg sm:text-xl font-extrabold text-[#08264D]">
                    24 Provincias
                  </p>
                  <p className="text-xs text-slate-500">Envíos nacionales</p>
                </div>
              </div>
            </div>

            {/* Producto protagonista */}
            <div className="lg:col-span-6">
              <div className="relative bg-white border border-slate-200 rounded-sm p-5 sm:p-8">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#104F91]">
                    Selección destacada en inventario
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    Entrega inmediata
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center pt-5">
                  <Link
                    href="/producto/pogo-ball-infantil-negra"
                    className="sm:col-span-7 relative aspect-square bg-white rounded-sm overflow-hidden group"
                  >
                    <Image
                      src="/products/pogo-ball-1.jpg"
                      alt="Pogo Ball Infantil Negra — FT Market EC"
                      fill
                      priority
                      sizes="(max-width: 1024px) 90vw, 35vw"
                      className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="sm:col-span-5 space-y-4">
                    <div className="space-y-1.5">
                      <span className="inline-block bg-[#FF9417] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                        Combo 2 uds: $39.99
                      </span>
                      <h2 className="font-heading text-lg font-extrabold text-[#08264D] leading-snug">
                        Pogo Ball Infantil Negra
                      </h2>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Plataforma antideslizante reforzada con balón de alto rebote.
                      </p>
                    </div>

                    <div className="bg-[#F7F9FC] border border-slate-200 rounded-sm p-3 space-y-1.5">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="text-slate-500">Minorista:</span>
                        <span className="font-heading text-base font-extrabold text-[#08264D]">
                          $21.99
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between text-xs pt-1 border-t border-slate-200">
                        <span className="font-semibold text-[#104F91]">
                          Mayorista (12+):
                        </span>
                        <span className="font-heading text-sm font-extrabold text-[#104F91]">
                          $14.99 c/u
                        </span>
                      </div>
                    </div>

                    <Link
                      href="/producto/pogo-ball-infantil-negra"
                      className="w-full inline-flex items-center justify-center gap-1.5 bg-[#08264D] hover:bg-[#104F91] text-white text-xs font-bold py-2.5 px-3 rounded-sm transition-colors"
                    >
                      <span>Ver ficha y escalas</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span>Combos activos desde $6.99 · Foco F4+ · Vinchas · Wild Tornado</span>
                  <Link
                    href="/ofertas"
                    className="font-bold text-[#104F91] hover:underline"
                  >
                    Ver todos los combos →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 1: CATEGORÍAS */}
      <RevealSection>
        <section className="py-14 sm:py-16 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
                  Líneas comerciales
                </span>
                <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-[#08264D]">
                  Categorías de productos
                </h2>
              </div>
              <Link
                href="/catalogo"
                className="text-sm font-semibold text-[#08264D] hover:text-[#104F91] inline-flex items-center gap-1"
              >
                <span>Explorar todo el catálogo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <CategoryGrid />
          </div>
        </section>
      </RevealSection>

      {/* SECCIÓN 2: PRODUCTOS DESTACADOS */}
      <RevealSection>
        <section className="py-14 sm:py-16 bg-[#F7F9FC] border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
                  Precios minoristas y mayoristas
                </span>
                <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-[#08264D]">
                  Productos destacados
                </h2>
              </div>
              <Link
                href="/catalogo"
                className="text-sm font-semibold text-[#08264D] hover:text-[#104F91] inline-flex items-center gap-1"
              >
                <span>Filtrar por categoría o precio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {featuredProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* SECCIÓN 3: OFERTAS Y COMBOS PROMOCIONALES */}
      <RevealSection>
        <section className="py-14 sm:py-16 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FF9417]">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Promociones de ahorro</span>
                </span>
                <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-[#08264D]">
                  Combos promocionales vigentes
                </h2>
              </div>
              <Link
                href="/ofertas"
                className="text-sm font-semibold text-[#08264D] hover:text-[#104F91] inline-flex items-center gap-1"
              >
                <span>Ver todas las ofertas y combos</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Combos combinados Cuchillo + Wild Tornado */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {mixedCombos.map((combo) => (
                <div
                  key={combo.id}
                  className="bg-[#F7F9FC] border border-slate-200 rounded-sm p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[#FF9417] text-white rounded-sm">
                        {combo.badge}
                      </span>
                      <span className="text-xs font-semibold text-emerald-700">
                        Ahorras ${combo.savings.toFixed(2)}
                      </span>
                    </div>
                    <h3 className="font-heading text-lg font-extrabold text-[#08264D]">
                      {combo.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {combo.itemsSummary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[11px] text-slate-400 line-through">
                        ${combo.regularPrice.toFixed(2)}
                      </span>
                      <span className="font-heading text-xl font-extrabold text-[#08264D]">
                        ${combo.comboPrice.toFixed(2)}
                      </span>
                    </div>

                    <a
                      href={buildComboOrderUrl({
                        comboName: combo.name,
                        itemsSummary: combo.itemsSummary,
                        comboPrice: combo.comboPrice,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-[#08264D] hover:bg-[#104F91] text-white text-xs font-bold px-4 py-2.5 rounded-sm transition-colors"
                    >
                      <span>Pedir combo</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* Combos por unidad */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
              {offerProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white border border-slate-200 rounded-sm p-3.5 flex flex-col justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-[#08264D] line-clamp-1">
                      {product.shortName}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Unitario: ${product.commercial.retailPrice.toFixed(2)}
                    </p>
                  </div>
                  {product.commercial.comboOffer && (
                    <Link
                      href={`/producto/${product.slug}`}
                      className="text-xs font-bold text-[#FF9417] hover:underline"
                    >
                      {product.commercial.comboOffer.units} uds. → $
                      {product.commercial.comboOffer.comboPrice.toFixed(2)}
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* SECCIÓN 4: PRECIOS ESPECIALES PARA COMERCIANTES */}
      <RevealSection>
        <section className="py-16 lg:py-20 bg-[#08264D] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-block px-3 py-1 rounded-sm bg-[#104F91] text-xs font-bold uppercase tracking-widest text-white">
                  Canal Comerciantes y Emprendedores
                </span>

                <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-white leading-[1.08]">
                  TU PRÓXIMO PROVEEDOR ESTÁ AQUÍ.
                </h2>

                <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                  Accede a precios especiales, compra por volumen y encuentra oportunidades para hacer crecer tu negocio.
                </p>

                <div className="pt-3 flex flex-col sm:flex-row gap-3.5">
                  <a
                    href={getWholesaleInquiryUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-sm sm:text-base px-6 py-3.5 rounded-sm transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Solicitar información comercial</span>
                  </a>
                  <Link
                    href="/comerciantes"
                    className="inline-flex items-center justify-center gap-2 bg-transparent hover:bg-white/10 text-white border border-slate-600 font-semibold text-sm sm:text-base px-6 py-3.5 rounded-sm transition-colors"
                  >
                    <span>Ver tabla mayorista completa</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="bg-white/[0.04] border border-slate-700/80 rounded-sm divide-y divide-slate-800">
                  {MERCHANT_HIGHLIGHTS.map((item) => (
                    <div
                      key={item.title}
                      className="p-4 sm:p-5 flex items-start gap-3.5"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#FF9417] shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-heading text-sm sm:text-base font-bold text-white">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Resumen rápido de precios unitarios mayoristas */}
            <div className="pt-6 border-t border-slate-800 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {allProducts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white/[0.05] border border-slate-700/80 rounded-sm p-3.5"
                  >
                    <p className="text-xs font-bold text-white truncate">
                      {p.shortName}
                    </p>
                    <p className="font-heading text-lg font-extrabold text-[#FF9417] mt-1">
                      ${p.commercial.merchantPrice.toFixed(2)}{' '}
                      <span className="text-[11px] font-normal text-slate-300">
                        c/u
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Mínimo {p.commercial.merchantMinQty} unidades
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-400">
                * Los valores indicados corresponden al precio unitario dentro de la compra mayorista, no al precio del paquete completo.
              </p>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* SECCIÓN 5: VENTAJAS DE COMPRAR EN FT MARKET EC */}
      <RevealSection>
        <section className="py-14 sm:py-16 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
                Respaldo comercial
              </span>
              <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-[#08264D]">
                Ventajas de comprar en FT Market EC
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-slate-200">
              {ADVANTAGES.map((adv) => (
                <div
                  key={adv.number}
                  className="p-6 border-r border-b border-slate-200 space-y-3 bg-white"
                >
                  <span className="font-heading text-xs font-extrabold tracking-widest text-[#FF9417]">
                    {adv.number}
                  </span>
                  <h3 className="font-heading text-base font-bold text-[#08264D]">
                    {adv.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {adv.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* SECCIÓN 6: PRESENTACIÓN DEL NEGOCIO */}
      <RevealSection>
        <section className="py-14 sm:py-16 bg-[#F7F9FC] border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
                  Sobre FT Market EC
                </span>
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#08264D] leading-tight">
                  Una comercializadora pensada para el consumidor y el emprendedor ecuatoriano.
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Operamos desde Sangolquí, Pichincha, seleccionando productos prácticos, funcionales y de rápida rotación. Nuestro enfoque combina atención directa por WhatsApp, transparencia en disponibilidad y escalas de precios reales tanto para compras individuales como para abastecimiento comercial.
                </p>
                <div className="pt-2 flex flex-wrap gap-4">
                  <Link
                    href="/nosotros"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#104F91] hover:underline"
                  >
                    <span>Conocer más sobre nuestra operación</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/crear-catalogo"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF9417] hover:underline"
                  >
                    <span>Crear mi catálogo digital</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-sm p-6 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <PackageCheck className="w-5 h-5 text-[#104F91] shrink-0" />
                  <div>
                    <p className="font-heading text-sm font-bold text-[#08264D]">
                      Base operativa en Ecuador
                    </p>
                    <p className="text-xs text-slate-500">
                      Sangolquí, Pichincha · Atención directa
                    </p>
                  </div>
                </div>
                <div className="text-xs sm:text-sm text-slate-600 space-y-2">
                  <p>
                    <strong className="text-[#08264D]">Horario de atención:</strong>{' '}
                    {BUSINESS_CONFIG.hours.weekdays} · {BUSINESS_CONFIG.hours.saturday}
                  </p>
                  <p>
                    <strong className="text-[#08264D]">WhatsApp comercial:</strong>{' '}
                    {BUSINESS_CONFIG.whatsappDisplay}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* SECCIÓN 7: COBERTURA DE ENVÍOS EN ECUADOR */}
      <RevealSection>
        <section className="py-14 sm:py-16 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
                  Logística nacional
                </span>
                <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-[#08264D]">
                  Cobertura de envíos en Ecuador
                </h2>
              </div>
              <Link
                href="/envios"
                className="text-sm font-semibold text-[#08264D] hover:text-[#104F91] inline-flex items-center gap-1"
              >
                <span>Detalles de envíos y entregas</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#F7F9FC] border border-slate-200 rounded-sm p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#104F91]">
                    Zona 01 · Entrega local
                  </span>
                  <MapPin className="w-5 h-5 text-[#104F91]" />
                </div>
                <h3 className="font-heading text-lg font-extrabold text-[#08264D]">
                  Sangolquí, Valle de los Chillos y Quito
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Coordinación directa de entregas rápidas el mismo día o siguiente día hábil con confirmación previa de horario vía WhatsApp.
                </p>
              </div>

              <div className="bg-[#F7F9FC] border border-slate-200 rounded-sm p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#FF9417]">
                    Zona 02 · Cobertura nacional
                  </span>
                  <Truck className="w-5 h-5 text-[#104F91]" />
                </div>
                <h3 className="font-heading text-lg font-extrabold text-[#08264D]">
                  Envíos interprovinciales a todo el Ecuador
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Despachos seguros para pedidos minoristas y cajas mayoristas hacia Costa, Sierra, Oriente y Galápagos mediante couriers certificados.
                </p>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* SECCIÓN 8: LLAMADA FINAL A LA ACCIÓN */}
      <section className="py-14 sm:py-16 bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-slate-200 rounded-sm p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#104F91]">
                <ShieldCheck className="w-4 h-4 text-[#FF9417]" />
                <span>Atención directa sin intermediarios</span>
              </div>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#08264D]">
                ¿Listo para realizar tu pedido o cotizar para tu negocio?
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Explora nuestro catálogo actualizado o escríbenos directamente por WhatsApp para recibir asesoría inmediata.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/catalogo"
                className="inline-flex items-center justify-center gap-2 bg-[#08264D] hover:bg-[#104F91] text-white font-bold text-sm px-6 py-3.5 rounded-sm transition-colors"
              >
                <span>Explorar catálogo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={getGeneralInquiryUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-sm px-6 py-3.5 rounded-sm transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Escribir por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

