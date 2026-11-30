import type { Metadata } from 'next';
import { Tag, MessageSquare, Sparkles } from 'lucide-react';
import { getOfferProducts } from '@/lib/services/catalogService';
import { ProductCard } from '@/components/catalog/ProductCard';
import { getGeneralInquiryUrl } from '@/lib/utils/whatsapp';

export const metadata: Metadata = {
  title: 'Ofertas y Promociones Vigentes',
  description:
    'Descubre los productos con combos activos, beneficios por cantidad y promociones vigentes en FT Market EC.',
};

export default function OfertasPage() {
  const offerProducts = getOfferProducts();

  return (
    <div className="bg-[#F7F9FC] min-h-screen">
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#FF9417]/10 border border-[#FF9417]/30 text-xs font-bold uppercase tracking-wider text-[#08264D]">
              <Tag className="w-3.5 h-3.5 text-[#FF9417]" />
              <span>Promociones y Combos Activos</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#08264D] tracking-tight">
              Ofertas y beneficios disponibles
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Consulta promociones por compra en combo, beneficios de envío y tarifas preferenciales por volumen.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {offerProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-sm p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#104F91]">
              <Sparkles className="w-4 h-4 text-[#FF9417]" />
              <span>Ahorra más en tu pedido</span>
            </div>
            <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#08264D]">
              ¿Buscas combos para hogar, regalo o reventa?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Indícanos cuántas unidades necesitas y tu ciudad de destino para enviarte las condiciones promocionales vigentes.
            </p>
          </div>

          <a
            href={getGeneralInquiryUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-sm px-6 py-3.5 rounded-sm transition-colors shrink-0"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Consultar promociones</span>
          </a>
        </div>
      </section>
    </div>
  );
}

