import { DeliveryZone } from '../types';

export const FREE_SHIPPING_THRESHOLD = 250;

export function normalizeCepDigits(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 8);
}

export function formatCep(raw: string): string {
  const digits = normalizeCepDigits(raw);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5, 8)}`;
}

export function isValidCep(raw: string): boolean {
  return normalizeCepDigits(raw).length === 8;
}

export interface ShippingOption {
  id: 'munck' | 'vuc' | 'express' | 'pickup';
  label: string;
  vehicle: string;
  fee: number;
  estimatedWindow: string;
  isFree: boolean;
  recommended?: boolean;
}

export interface CepShippingQuote {
  cep: string;
  valid: boolean;
  regionName: string;
  isCapitalSp: boolean;
  isGrandeSp: boolean;
  freeShippingEligible: boolean;
  remainingForFreeShipping: number;
  standardFee: number;
  standardEta: string;
  expressAvailable: boolean;
  options: ShippingOption[];
}

export function calculateCepShipping({
  cep,
  subtotal,
  zones = [],
  isBulkyOrHeavy = false,
}: {
  cep: string;
  subtotal: number;
  zones?: DeliveryZone[];
  isBulkyOrHeavy?: boolean;
}): CepShippingQuote {
  const digits = normalizeCepDigits(cep);
  const formattedCep = digits.length === 8 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : cep || '01451-000';
  const prefix2 = Number((digits || '01451000').slice(0, 2));

  const isCapitalSp = prefix2 >= 1 && prefix2 <= 5;
  const isGrandeSp = prefix2 >= 1 && prefix2 <= 9;
  const isInteriorSp = prefix2 >= 11 && prefix2 <= 19;
  const isSudeste = prefix2 >= 20 && prefix2 <= 39;

  let regionName = 'Demais Regiões (Brasil)';
  let baseVucFee = 89.9;
  let baseMunckFee = 139.9;
  let baseExpressFee = 0;
  let standardEta = '5 a 8 dias úteis';
  let munckEta = '6 a 9 dias úteis';
  let expressEta = '';
  let expressAvailable = false;

  if (isCapitalSp) {
    regionName = 'São Paulo · Capital';
    const zoneMatch = zones.find((z) => z.active && z.radiusKm <= 10);
    baseVucFee = zoneMatch ? Math.max(19.9, zoneMatch.baseFee + zoneMatch.perKmFee * 4) : 24.9;
    baseMunckFee = 34.9;
    baseExpressFee = 39.9;
    standardEta = '1 dia útil';
    munckEta = '1 dia útil (agendado)';
    expressEta = 'Hoje (3 a 5 horas)';
    expressAvailable = true;
  } else if (isGrandeSp) {
    regionName = 'Grande São Paulo & ABCD';
    const zoneMatch = zones.find((z) => z.active && z.radiusKm > 10 && z.radiusKm <= 25);
    baseVucFee = zoneMatch ? Math.max(24.9, zoneMatch.baseFee + zoneMatch.perKmFee * 6) : 29.9;
    baseMunckFee = 39.9;
    baseExpressFee = 49.9;
    standardEta = '1 a 2 dias úteis';
    munckEta = '1 a 2 dias úteis (agendado)';
    expressEta = 'Hoje (4 a 6 horas)';
    expressAvailable = true;
  } else if (isInteriorSp) {
    regionName = 'Interior & Litoral de SP';
    baseVucFee = 44.9;
    baseMunckFee = 64.9;
    baseExpressFee = 79.9;
    standardEta = '2 a 3 dias úteis';
    munckEta = '2 a 4 dias úteis (agendado)';
    expressEta = 'Próximo dia útil';
    expressAvailable = true;
  } else if (isSudeste) {
    regionName = 'Sudeste (RJ · MG · ES)';
    baseVucFee = 69.9;
    baseMunckFee = 99.9;
    standardEta = '3 a 5 dias úteis';
    munckEta = '4 a 6 dias úteis';
  }

  const freeShippingEligible = isGrandeSp && subtotal >= FREE_SHIPPING_THRESHOLD;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const vucFee = freeShippingEligible ? 0 : Math.round(baseVucFee * 100) / 100;
  const munckFee = freeShippingEligible ? 0 : Math.round(baseMunckFee * 100) / 100;

  const standardFee = isBulkyOrHeavy ? munckFee : vucFee;
  const standardDisplayEta = isBulkyOrHeavy ? munckEta : standardEta;

  const options: ShippingOption[] = [
    {
      id: isBulkyOrHeavy ? 'munck' : 'vuc',
      label: isBulkyOrHeavy ? 'Entrega Munck Canteiro' : 'Entrega Padrão Canteiro (VUC)',
      vehicle: isBulkyOrHeavy ? 'Caminhão Munck 14T (c/ Guindaste)' : 'Caminhão VUC / Toco Urbano',
      fee: standardFee,
      estimatedWindow: standardDisplayEta,
      isFree: standardFee === 0,
      recommended: true,
    },
    ...(isBulkyOrHeavy
      ? [
          {
            id: 'vuc' as const,
            label: 'Entrega Padrão (VUC)',
            vehicle: 'Caminhão VUC Urbano',
            fee: vucFee,
            estimatedWindow: standardEta,
            isFree: vucFee === 0,
          },
        ]
      : [
          {
            id: 'munck' as const,
            label: 'Caminhão Munck com Descarga',
            vehicle: 'Munck 14T com braço articulado',
            fee: munckFee,
            estimatedWindow: munckEta,
            isFree: munckFee === 0,
          },
        ]),
    ...(expressAvailable
      ? [
          {
            id: 'express' as const,
            label: 'Entrega Expressa Obra',
            vehicle: 'Utilitário / Picape Dedicada',
            fee: baseExpressFee,
            estimatedWindow: expressEta,
            isFree: false,
          },
        ]
      : []),
    {
      id: 'pickup',
      label: 'Retirada Expressa no Balcão do CD',
      vehicle: 'CD Matriz Jaguaré ou Santo André',
      fee: 0,
      estimatedWindow: 'Pronto em até 2 horas',
      isFree: true,
    },
  ];

  return {
    cep: formattedCep,
    valid: isValidCep(digits),
    regionName,
    isCapitalSp,
    isGrandeSp,
    freeShippingEligible,
    remainingForFreeShipping,
    standardFee,
    standardEta: standardDisplayEta,
    expressAvailable,
    options,
  };
}
