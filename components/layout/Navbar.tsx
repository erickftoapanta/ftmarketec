'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, MessageSquare, ArrowUpRight } from 'lucide-react';
import { BUSINESS_CONFIG } from '@/config/business';
import { getGeneralInquiryUrl } from '@/lib/utils/whatsapp';

const NAV_ITEMS = [
  { href: '/', label: 'Inicio' },
  { href: '/catalogo', label: 'Catálogo' },
  { href: '/ofertas', label: 'Ofertas' },
  { href: '/comerciantes', label: 'Comerciantes' },
  { href: '/crear-catalogo', label: 'Crear mi catálogo' },
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/contacto', label: 'Contacto' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-[0_2px_12px_rgba(8,38,77,0.05)]'
          : 'bg-white border-b border-slate-200'
      }`}
    >
      {/* Barra superior institucional */}
      <div className="bg-[#08264D] text-slate-200 text-[11px] sm:text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4">
          <p className="truncate font-medium">
            {BUSINESS_CONFIG.tagline} · Envíos seguros a todo el Ecuador
          </p>
          <a
            href={getGeneralInquiryUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1 text-white hover:text-[#FF9417] font-semibold transition-colors shrink-0"
          >
            <span>Atención directa: {BUSINESS_CONFIG.whatsappDisplay}</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Navegación principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {/* Logotipo oficial sin deformaciones */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0 group focus:outline-none"
          >
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 bg-white border border-slate-200/80 rounded-sm overflow-hidden shrink-0">
              <Image
                src="/logo.png"
                alt="FT Market EC"
                fill
                priority
                sizes="44px"
                className="object-contain p-1"
              />
            </div>
            <div className="leading-tight">
              <span className="block font-heading text-base sm:text-lg font-extrabold tracking-tight text-[#08264D] group-hover:text-[#104F91] transition-colors">
                FT Market EC
              </span>
              <span className="block text-[10px] sm:text-[11px] font-medium text-slate-500 tracking-wide">
                Tu tienda de confianza en Ecuador
              </span>
            </div>
          </Link>

          {/* Enlaces escritorio */}
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-1 xl:gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3 py-2 text-[13px] xl:text-sm font-semibold rounded-sm transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#104F91] bg-[#F7F9FC]'
                      : 'text-slate-700 hover:text-[#08264D] hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#FF9417]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Acciones derecha (WhatsApp + Toggle móvil) */}
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={getGeneralInquiryUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 bg-[#FF9417] hover:bg-[#E57F06] text-white font-bold text-xs sm:text-sm px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-sm transition-colors shrink-0"
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span className="hidden xs:inline sm:inline">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm border border-slate-200 text-[#08264D] hover:bg-[#F7F9FC] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menú móvil desplegable compacto y elegante */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white shadow-lg">
          <nav
            aria-label="Navegación móvil"
            className="max-w-7xl mx-auto px-4 py-3 grid grid-cols-1 divide-y divide-slate-100"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`py-3 px-2 flex items-center justify-between text-sm font-semibold transition-colors ${
                    isActive
                      ? 'text-[#104F91] bg-[#F7F9FC]'
                      : 'text-[#08264D] hover:text-[#104F91]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF9417]" />
                  )}
                </Link>
              );
            })}

            <div className="pt-3 pb-1">
              <a
                href={getGeneralInquiryUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#08264D] hover:bg-[#104F91] text-white font-bold text-sm py-3 px-4 rounded-sm transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-[#FF9417]" />
                <span>Consultar por WhatsApp ({BUSINESS_CONFIG.whatsappDisplay})</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

