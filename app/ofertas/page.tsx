import Link from 'next/link';
import type { Metadata } from 'next';
import { Tag, MessageSquare, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { getOfferProducts, getMixedCombos } from '@/lib/services/catalogService';
import { ProductCard } from '@/components/catalog/ProductCard';
import { buildComboOrderUrl } from '@/lib/utils/whatsapp';

export const metadata: Metadata = {
  title: 'Ofertas y Combos Promocionales',
  description:
    'Combos promocionales en Pelota saltarina, Vinchas, Foco F4+, Cuchillo pelador y Wild Tornado en FT Market EC.',
};

export default function OfertasPage() {
  const offerProducts = getOfferProducts();
  const mixedCombos = getMixedCombos();

  return (
    <div className="bg-[#F7F9FC] min-h-screen">
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#FF9417]/10 border border-[#FF9417]/30 text-xs font-bold uppercase tracking-wider text-[#08264D]">
              <Tag className="w-3.5 h-3.5 text-[#FF9417]" />
              <span>Combos y Promociones Vigentes</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#08264D] tracking-tight">
              Combos promocionales de ahorro
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Lleva más unidades por un menor valor unitario o combina nuestros artículos estrella de cocina y limpieza.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
        {/* Bloque 1: Combos combinados Cuchillo + Wild Tornado */}
        <div className="space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
              Paquetes combinados
            </span>
            <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#08264D]">
              Combos Cuchillo Pelador + Wild Tornado
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {mixedCombos.map((combo) => (
              <div
                key={combo.id}
                className="bg-white border border-slate-200 rounded-sm p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 bg-[#FF9417]/15 text-[#08264D] rounded-sm">
                      {combo.badge}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">
                      Ahorras ${combo.savings.toFixed(2)}
                    </span>
                  </div>

                  <h3 className="font-heading text-xl font-extrabold text-[#08264D]">
                    {combo.name}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {combo.itemsSummary}
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="block text-[11px] text-slate-400 line-through">
                        Regular: ${combo.regularPrice.toFixed(2)}
                      </span>
                      <span className="font-heading text-2xl font-extrabold text-[#08264D]">
                        ${combo.comboPrice.toFixed(2)}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#104F91]" />
                      Stock inmediato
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
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-xs sm:text-sm py-3 px-4 rounded-sm transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Pedir {combo.name}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bloque 2: Combos por producto individual */}
        <div className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#104F91]">
                Promociones por cantidad
              </span>
              <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#08264D]">
                Productos con combo activo
              </h2>
            </div>
            <Link
              href="/catalogo"
              className="text-xs sm:text-sm font-semibold text-[#08264D] hover:text-[#104F91] inline-flex items-center gap-1"
            >
              <span>Catálogo completo</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {offerProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

