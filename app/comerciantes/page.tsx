import Link from 'next/link';
import type { Metadata } from 'next';
import {
  Store,
  TrendingUp,
  PackageCheck,
  Truck,
  CheckCircle2,
  ArrowRight,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { getWholesaleInquiryUrl } from '@/lib/utils/whatsapp';

export const metadata: Metadata = {
  title: 'Precios para Comerciantes y Mayoristas',
  description:
    'Abastece tu negocio o emprendimiento en Ecuador con precios preferenciales por volumen y stock disponible para entrega inmediata.',
};

const TIERS = [
  {
    code: 'MODALIDAD 01',
    title: 'Emprendedor y Revendedor Digital',
    subtitle: 'Ideal para ventas en WhatsApp, Facebook, Instagram y TikTok',
    description:
      'Inicia o amplía tu catálogo sin grandes inversiones iniciales. Accede a precios especiales desde lotes pequeños en artículos de alta rotación.',
    highlights: [
      'Cantidades mínimas accesibles por producto',
      'Artículos probados de alta demanda diaria',
      'Reposición rápida según tus ventas',
    ],
  },
  {
    code: 'MODALIDAD 02',
    title: 'Comercio y Tienda Física',
    subtitle: 'Para bazares, locales comerciales y puntos de venta establecidos',
    description:
      'Mejora tu margen de ganancia comprando directamente a distribuidor en Ecuador con disponibilidad verificada en bodega.',
    highlights: [
      'Tarifas preferenciales por caja o lote',
      'Atención prioritaria y reserva de inventario',
      'Despachos coordinados a tu local o ciudad',
    ],
  },
  {
    code: 'MODALIDAD 03',
    title: 'Distribución por Volumen',
    subtitle: 'Pedidos mayores y abastecimiento recurrente',
    description:
      'Cotizaciones escalonadas diseñadas para compradores frecuentes y distribuidores provinciales que buscan máxima rentabilidad.',
    highlights: [
      'Escala de precios según volumen solicitado',
      'Posibilidad de combinar distintos productos del catálogo',
      'Asesoría directa sin intermediarios',
    ],
  },
];

export default function ComerciantesPage() {
  return (
    <div className="bg-white">
      <section className="bg-[#08264D] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#104F91] text-xs font-bold uppercase tracking-widest text-white">
              <Store className="w-3.5 h-3.5" />
              <span>Canal B2B · Emprendedores y Comercios</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08]">
              TU PRÓXIMO PROVEEDOR ESTÁ AQUÍ.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              Accede a precios especiales, compra por volumen y encuentra oportunidades reales para hacer crecer tu negocio con stock disponible en Ecuador.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row gap-3.5">
              <a
                href={getWholesaleInquiryUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-sm sm:text-base px-6 py-3.5 rounded-sm transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Solicitar lista para comerciantes</span>
              </a>
              <Link
                href="/catalogo"
                className="inline-flex items-center justify-center gap-2 bg-transparent hover:bg-white/10 text-white border border-slate-600 font-semibold text-sm sm:text-base px-6 py-3.5 rounded-sm transition-colors"
              >
                <span>Ver productos disponibles</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-[#FF9417] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Márgenes atractivos</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Precios diseñados para que obtengas rentabilidad real al revender.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <PackageCheck className="w-5 h-5 text-[#FF9417] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Inventario verificado</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Mercadería disponible en Ecuador lista para despacho inmediato.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#FF9417] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Cobertura nacional</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Entregas locales y envíos seguros a todas las provincias.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#FF9417] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Trato directo</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Comunicación rápida y personalizada por WhatsApp.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
              Esquemas comerciales
            </span>
            <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-[#08264D]">
              Modalidades adaptadas a tu nivel de negocio
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {TIERS.map((tier) => (
              <div
                key={tier.code}
                className="bg-white border border-slate-200 rounded-sm p-6 sm:p-7 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#FF9417]">
                    {tier.code}
                  </span>
                  <h3 className="font-heading text-xl font-extrabold text-[#08264D]">
                    {tier.title}
                  </h3>
                  <p className="text-xs font-semibold text-[#104F91]">
                    {tier.subtitle}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed pt-1">
                    {tier.description}
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <ul className="space-y-2">
                    {tier.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#104F91] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={getWholesaleInquiryUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#08264D] hover:bg-[#104F91] text-white text-xs font-bold py-3 px-4 rounded-sm transition-colors"
                  >
                    <span>Consultar esta modalidad</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

