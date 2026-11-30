'use client';

import { useState } from 'react';
import {
  MessageSquare,
  User,
  Store,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { PublicProduct } from '@/types/product';
import { buildProductOrderUrl } from '@/lib/utils/whatsapp';
import { BUSINESS_CONFIG } from '@/config/business';

interface ProductInquiryConfiguratorProps {
  product: PublicProduct;
}

type CustomerMode = 'Minorista (Uso personal)' | 'Comerciante / Mayorista';

export function ProductInquiryConfigurator({
  product,
}: ProductInquiryConfiguratorProps) {
  const [customerType, setCustomerType] = useState<CustomerMode>(
    'Minorista (Uso personal)'
  );
  const [quantity, setQuantity] = useState<number>(1);

  const { retailPrice, merchantPrice, merchantMinQty, wholesaleTiers } =
    product.commercial;
  const suggestedMerchantQty = merchantMinQty ?? 12;

  const handleSelectMode = (mode: CustomerMode) => {
    setCustomerType(mode);
    if (mode === 'Comerciante / Mayorista' && quantity < suggestedMerchantQty) {
      setQuantity(suggestedMerchantQty);
    } else if (
      mode === 'Minorista (Uso personal)' &&
      quantity >= suggestedMerchantQty
    ) {
      setQuantity(1);
    }
  };

  const handleManualQty = (value: string) => {
    const parsed = parseInt(value, 10);
    if (!Number.isNaN(parsed) && parsed >= 1) {
      setQuantity(parsed);
      if (parsed >= suggestedMerchantQty) {
        setCustomerType('Comerciante / Mayorista');
      } else {
        setCustomerType('Minorista (Uso personal)');
      }
    } else if (value === '') {
      setQuantity(1);
    }
  };

  const productFullUrl = `${BUSINESS_CONFIG.domain}/producto/${product.slug}`;

  const whatsappUrl = buildProductOrderUrl({
    productName: product.name,
    sku: product.sku,
    quantity,
    customerType,
    productUrl: productFullUrl,
  });

  return (
    <div className="space-y-5">
      {/* Tarjetas comparativas: Precio Minorista vs. Precio Comerciante */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white border border-slate-200 rounded-sm p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <User className="w-3.5 h-3.5 text-[#104F91]" />
            <span>Precio Minorista</span>
          </div>
          <p className="font-heading text-2xl font-extrabold text-[#08264D]">
            {typeof retailPrice === 'number'
              ? `$${retailPrice.toFixed(2)}`
              : 'Consultar tarifa'}
          </p>
          <p className="text-xs text-slate-500">Compra desde 1 unidad</p>
        </div>

        <div className="bg-[#F7F9FC] border border-[#104F91]/35 rounded-sm p-4 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#104F91]">
              <Store className="w-3.5 h-3.5" />
              <span>Precio Comerciante</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[#FF9417]/15 text-[#08264D] rounded-sm">
              Por volumen
            </span>
          </div>
          <p className="font-heading text-2xl font-extrabold text-[#104F91]">
            {typeof merchantPrice === 'number'
              ? `$${merchantPrice.toFixed(2)}`
              : 'Tarifa especial'}
          </p>
          <p className="text-xs text-slate-600">
            {merchantMinQty
              ? `A partir de ${merchantMinQty} unidades`
              : 'Para emprendedores y tiendas'}
          </p>
        </div>
      </div>

      {/* Tabla de precios por cantidad */}
      {wholesaleTiers && wholesaleTiers.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F7F9FC] border-b border-slate-200 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#08264D]">
              <Layers className="w-3.5 h-3.5 text-[#104F91]" />
              <span>Escala por cantidad</span>
            </span>
            <span className="text-[11px] text-slate-500">
              Haz clic para seleccionar
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {wholesaleTiers.map((tier) => {
              const isSelected =
                quantity >= tier.minQty &&
                (!tier.maxQty || quantity <= tier.maxQty);
              return (
                <button
                  key={tier.label}
                  type="button"
                  onClick={() => {
                    setQuantity(tier.minQty);
                    setCustomerType(
                      tier.minQty >= suggestedMerchantQty
                        ? 'Comerciante / Mayorista'
                        : 'Minorista (Uso personal)'
                    );
                  }}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'bg-[#104F91]/[0.05]'
                      : 'hover:bg-[#F7F9FC]'
                  }`}
                >
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#08264D]">
                      {tier.label}
                    </p>
                    {tier.note && (
                      <p className="text-[11px] text-slate-500">{tier.note}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    {typeof tier.unitPrice === 'number' ? (
                      <span className="font-heading text-sm sm:text-base font-extrabold text-[#104F91]">
                        ${tier.unitPrice.toFixed(2)} c/u
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-[#FF9417]">
                        Cotizar escala
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Selector de modalidad y cantidad */}
      <div className="bg-[#F7F9FC] border border-slate-200 rounded-sm p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleSelectMode('Minorista (Uso personal)')}
            className={`py-2.5 px-3 text-xs sm:text-sm font-bold rounded-sm border transition-colors ${
              customerType === 'Minorista (Uso personal)'
                ? 'bg-[#08264D] text-white border-[#08264D]'
                : 'bg-white text-[#08264D] border-slate-300 hover:bg-slate-50'
            }`}
          >
            Uso Personal
          </button>

          <button
            type="button"
            onClick={() => handleSelectMode('Comerciante / Mayorista')}
            className={`py-2.5 px-3 text-xs sm:text-sm font-bold rounded-sm border transition-colors ${
              customerType === 'Comerciante / Mayorista'
                ? 'bg-[#104F91] text-white border-[#104F91]'
                : 'bg-white text-[#08264D] border-slate-300 hover:bg-slate-50'
            }`}
          >
            Comerciante / Mayorista
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="product-qty"
            className="text-xs font-bold uppercase tracking-wider text-[#08264D]"
          >
            Cantidad a solicitar:
          </label>

          <div className="inline-flex items-center bg-white border border-slate-300 rounded-sm">
            <button
              type="button"
              onClick={() =>
                setQuantity((prev) => (prev > 1 ? prev - 1 : 1))
              }
              aria-label="Disminuir cantidad"
              className="p-2.5 text-slate-600 hover:text-[#08264D] hover:bg-slate-50 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <input
              id="product-qty"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => handleManualQty(e.target.value)}
              className="w-16 text-center text-sm font-bold text-[#08264D] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQuantity((prev) => prev + 1)}
              aria-label="Aumentar cantidad"
              className="p-2.5 text-slate-600 hover:text-[#08264D] hover:bg-slate-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2.5 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-sm sm:text-base py-3.5 px-6 rounded-sm transition-colors"
        >
          <MessageSquare className="w-5 h-5 shrink-0" />
          <span>Consultar y pedir por WhatsApp</span>
        </a>

        <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#104F91] shrink-0" />
            <span>Envíos seguros a todo el Ecuador</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#104F91] shrink-0" />
            <span>Stock verificado ({product.stock} disponibles)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

