import { BUSINESS_CONFIG } from '@/config/business';

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encoded}`;
}

export function getGeneralInquiryUrl(): string {
  return buildWhatsAppUrl(
    'Hola FT Market EC, me gustaría recibir asesoría sobre los productos y precios disponibles.'
  );
}

export function getWholesaleInquiryUrl(): string {
  return buildWhatsAppUrl(
    'Hola FT Market EC, soy comerciante / emprendedor y me interesa comprar a precios mayoristas. ¿Podrían confirmarme disponibilidad?'
  );
}

export function buildComboOrderUrl(params: {
  comboName: string;
  itemsSummary: string;
  comboPrice: number;
}): string {
  const message = [
    'Hola FT Market EC, deseo solicitar una promoción en combo:',
    `• Promoción: ${params.comboName}`,
    `• Detalle: ${params.itemsSummary}`,
    `• Precio promocional: $${params.comboPrice.toFixed(2)}`,
    '¿Me confirman disponibilidad y envío?',
  ].join('\n');

  return buildWhatsAppUrl(message);
}

export function buildProductOrderUrl(params: {
  productName: string;
  sku: string;
  quantity: number;
  customerType: string;
  estimatedTotal?: string;
  productUrl?: string;
}): string {
  const lines = [
    'Hola FT Market EC, deseo consultar / realizar el siguiente pedido:',
    `• Producto: ${params.productName} (${params.sku})`,
    `• Modalidad: ${params.customerType}`,
    `• Cantidad: ${params.quantity} ${params.quantity === 1 ? 'unidad' : 'unidades'}`,
  ];

  if (params.estimatedTotal) {
    lines.push(`• Valor estimado: ${params.estimatedTotal}`);
  }

  if (params.productUrl) {
    lines.push(`• Referencia: ${params.productUrl}`);
  }

  return buildWhatsAppUrl(lines.join('\n'));
}
