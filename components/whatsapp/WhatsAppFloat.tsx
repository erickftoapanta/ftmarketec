'use client';

import { MessageSquare } from 'lucide-react';
import { getGeneralInquiryUrl } from '@/lib/utils/whatsapp';

export function WhatsAppFloat() {
  return (
    <a
      href={getGeneralInquiryUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Consultar por WhatsApp"
      className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 bg-[#08264D] hover:bg-[#104F91] text-white border border-slate-700/80 px-3.5 py-2.5 rounded-sm shadow-[0_6px_20px_rgba(8,38,77,0.22)] transition-colors"
    >
      <span className="w-2 h-2 rounded-full bg-[#FF9417] shrink-0" />
      <MessageSquare className="w-4 h-4 text-[#FF9417] shrink-0" />
      <span className="text-xs font-bold tracking-wide">Asesoría WhatsApp</span>
    </a>
  );
}

