'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Check,
  Copy,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  Store,
  Image as ImageIcon,
} from 'lucide-react';
import { PublicProduct } from '@/types/product';
import { BUSINESS_CONFIG } from '@/config/business';

interface CatalogBuilderProps {
  products: PublicProduct[];
}

interface ProductCustomization {
  selected: boolean;
  photoIndex: number;
  customPrice: string;
  customPromo: string;
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

export function CatalogBuilder({ products }: CatalogBuilderProps) {
  const [step, setStep] = useState<'auth' | 'builder'>('auth');
  const [storeName, setStoreName] = useState('');
  const [whatsappInput, setWhatsappInput] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [authError, setAuthError] = useState('');
  const [copied, setCopied] = useState(false);

  const [itemsConfig, setItemsConfig] = useState<
    Record<string, ProductCustomization>
  >(() => {
    const initial: Record<string, ProductCustomization> = {};
    products.forEach((p) => {
      initial[p.id] = {
        selected: true,
        photoIndex: 0,
        customPrice: p.commercial.retailPrice.toFixed(2),
        customPromo: p.commercial.promoHighlight || '',
      };
    });
    return initial;
  });

  const handleSendCode = () => {
    const digits = whatsappInput.replace(/\D/g, '');
    if (!storeName.trim()) {
      setAuthError('Ingresa el nombre de tu tienda o emprendimiento.');
      return;
    }
    if (digits.length < 9) {
      setAuthError('Ingresa un número de WhatsApp válido (ej. 0991234567).');
      return;
    }
    setAuthError('');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedCode(code);
    setCodeSent(true);
  };

  const handleVerify = () => {
    if (verificationCode.trim() !== generatedCode) {
      setAuthError('El código ingresado no coincide. Verifica e intenta de nuevo.');
      return;
    }
    setAuthError('');
    setStep('builder');
  };

  const slug = useMemo(() => {
    return toSlug(storeName) || 'cliente123';
  }, [storeName]);

  const cleanPhone = useMemo(() => {
    const digits = whatsappInput.replace(/\D/g, '');
    if (digits.startsWith('0') && digits.length === 10) {
      return `593${digits.slice(1)}`;
    }
    if (digits.startsWith('593')) return digits;
    return `593${digits}`;
  }, [whatsappInput]);

  const shareUrl = useMemo(() => {
    const selectedPayload = products
      .filter((p) => itemsConfig[p.id]?.selected)
      .map((p) => {
        const cfg = itemsConfig[p.id];
        return `${p.slug}:${cfg.photoIndex}:${cfg.customPrice}:${encodeURIComponent(
          cfg.customPromo
        )}`;
      })
      .join('|');

    const params = new URLSearchParams();
    params.set('t', storeName.trim() || 'Catálogo Comercial');
    params.set('w', cleanPhone);
    if (selectedPayload) {
      params.set('items', selectedPayload);
    }

    return `${BUSINESS_CONFIG.domain}/catalogo/${slug}?${params.toString()}`;
  }, [products, itemsConfig, storeName, cleanPhone, slug]);

  const relativePreviewPath = useMemo(() => {
    return shareUrl.replace(BUSINESS_CONFIG.domain, '');
  }, [shareUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const selectedCount = products.filter(
    (p) => itemsConfig[p.id]?.selected
  ).length;

  if (step === 'auth') {
    return (
      <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-sm p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#104F91]">
            <ShieldCheck className="w-4 h-4 text-[#FF9417]" />
            <span>Acceso rápido con WhatsApp</span>
          </span>
          <h2 className="font-heading text-2xl font-extrabold text-[#08264D]">
            Crea tu enlace de catálogo personalizado
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Configura tu propio catálogo digital con nuestros productos, define tus precios de reventa y compártelo con tus clientes.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#08264D] mb-1.5">
              Nombre de tu tienda o catálogo
            </label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="Ej. Tienda Erick o Novedades Quito"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F7F9FC] border border-slate-300 rounded-sm focus:outline-none focus:border-[#104F91] focus:bg-white"
            />
            {storeName.trim() && (
              <p className="text-[11px] text-slate-500 mt-1">
                Tu enlace permanente será:{' '}
                <strong className="text-[#104F91]">
                  ftmarketec.vercel.app/catalogo/{slug}
                </strong>
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#08264D] mb-1.5">
              Tu número de WhatsApp (para recibir pedidos)
            </label>
            <input
              type="tel"
              value={whatsappInput}
              onChange={(e) => setWhatsappInput(e.target.value)}
              placeholder="Ej. 0988584667"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F7F9FC] border border-slate-300 rounded-sm focus:outline-none focus:border-[#104F91] focus:bg-white"
            />
          </div>

          {!codeSent ? (
            <button
              type="button"
              onClick={handleSendCode}
              className="w-full bg-[#08264D] hover:bg-[#104F91] text-white font-bold text-sm py-3 px-5 rounded-sm transition-colors"
            >
              Generar código de verificación
            </button>
          ) : (
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <div className="bg-[#F7F9FC] border border-slate-200 rounded-sm p-3 text-xs text-slate-700">
                Código de verificación temporal generado:{' '}
                <strong className="font-mono text-sm text-[#104F91]">
                  {generatedCode}
                </strong>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#08264D] mb-1.5">
                  Ingresa el código de 6 dígitos
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  placeholder="000000"
                  className="w-full px-3.5 py-2.5 text-sm font-mono tracking-widest bg-white border border-slate-300 rounded-sm focus:outline-none focus:border-[#104F91]"
                />
              </div>

              <button
                type="button"
                onClick={handleVerify}
                className="w-full bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-sm py-3 px-5 rounded-sm transition-colors"
              >
                Ingresar a mi panel de catálogo
              </button>
            </div>
          )}

          {authError && (
            <p className="text-xs font-semibold text-red-600">{authError}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Barra superior del panel personal */}
      <div className="bg-white border border-slate-200 rounded-sm p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#104F91]">
            <Store className="w-4 h-4 text-[#FF9417]" />
            <span>Panel Personal · {storeName}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 break-all">
            Enlace único:{' '}
            <span className="font-mono font-semibold text-[#08264D]">
              ftmarketec.vercel.app/catalogo/{slug}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 bg-[#08264D] hover:bg-[#104F91] text-white text-xs font-bold px-4 py-2.5 rounded-sm transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#FF9417]" />
                <span>Enlace copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copiar enlace</span>
              </>
            )}
          </button>

          <Link
            href={relativePreviewPath}
            target="_blank"
            className="inline-flex items-center gap-1.5 bg-white hover:bg-[#F7F9FC] text-[#08264D] border border-slate-300 text-xs font-bold px-4 py-2.5 rounded-sm transition-colors"
          >
            <span>Vista previa</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `Te comparto el catálogo digital de ${storeName}: ${shareUrl}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-[#FF9417] hover:bg-[#E57F06] text-white text-xs font-bold px-4 py-2.5 rounded-sm transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Compartir por WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Selector de productos, fotografías y promociones */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-extrabold text-[#08264D]">
            Selecciona productos, fotografías y precios ({selectedCount} activos)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {products.map((product) => {
            const cfg = itemsConfig[product.id];
            const activePhoto =
              product.images.gallery[cfg.photoIndex] || product.images.main;

            return (
              <div
                key={product.id}
                className={`bg-white border rounded-sm p-4 sm:p-5 space-y-4 transition-colors ${
                  cfg.selected
                    ? 'border-[#104F91]'
                    : 'border-slate-200 opacity-70'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-16 h-16 bg-[#F7F9FC] border border-slate-200 rounded-sm overflow-hidden shrink-0">
                      <Image
                        src={activePhoto}
                        alt={product.name}
                        fill
                        sizes="64px"
                        className="object-contain p-1"
                      />
                    </div>
                    <div>
                      <h3 className="font-heading text-sm font-bold text-[#08264D]">
                        {product.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Costo mayorista ref.: $
                        {product.commercial.merchantPrice.toFixed(2)} c/u
                      </p>
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#08264D] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={cfg.selected}
                      onChange={(e) =>
                        setItemsConfig((prev) => ({
                          ...prev,
                          [product.id]: {
                            ...prev[product.id],
                            selected: e.target.checked,
                          },
                        }))
                      }
                      className="w-4 h-4 accent-[#104F91]"
                    />
                    <span>Incluir</span>
                  </label>
                </div>

                {/* Selector de fotografía */}
                {product.images.gallery.length > 1 && (
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <ImageIcon className="w-3.5 h-3.5 text-[#104F91]" />
                      <span>Fotografía principal para tu catálogo:</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {product.images.gallery.map((img, idx) => (
                        <button
                          key={img}
                          type="button"
                          onClick={() =>
                            setItemsConfig((prev) => ({
                              ...prev,
                              [product.id]: {
                                ...prev[product.id],
                                photoIndex: idx,
                              },
                            }))
                          }
                          className={`relative w-11 h-11 rounded-sm border bg-white overflow-hidden ${
                            cfg.photoIndex === idx
                              ? 'border-[#FF9417] ring-1 ring-[#FF9417]'
                              : 'border-slate-200'
                          }`}
                        >
                          <Image
                            src={img}
                            alt={`Foto ${idx + 1}`}
                            fill
                            sizes="44px"
                            className="object-contain p-1"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Precio de venta y promoción personalizada */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Tu precio de venta ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={cfg.customPrice}
                      onChange={(e) =>
                        setItemsConfig((prev) => ({
                          ...prev,
                          [product.id]: {
                            ...prev[product.id],
                            customPrice: e.target.value,
                          },
                        }))
                      }
                      className="w-full px-3 py-2 text-xs font-bold text-[#08264D] bg-[#F7F9FC] border border-slate-300 rounded-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Etiqueta o promoción
                    </label>
                    <input
                      type="text"
                      value={cfg.customPromo}
                      onChange={(e) =>
                        setItemsConfig((prev) => ({
                          ...prev,
                          [product.id]: {
                            ...prev[product.id],
                            customPromo: e.target.value,
                          },
                        }))
                      }
                      placeholder="Ej. Envío disponible"
                      className="w-full px-3 py-2 text-xs text-[#08264D] bg-[#F7F9FC] border border-slate-300 rounded-sm"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

