export const PIX_DISCOUNT_RATE = 0.05;
export const MIN_INSTALLMENT_VALUE = 20;

export function formatBRL(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function getPixPrice(amount: number): number {
  const safe = Math.max(0, Number.isFinite(amount) ? amount : 0);
  return Math.round(safe * (1 - PIX_DISCOUNT_RATE) * 100) / 100;
}

export function getPixDiscountAmount(amount: number): number {
  const safe = Math.max(0, Number.isFinite(amount) ? amount : 0);
  return Math.round(safe * PIX_DISCOUNT_RATE * 100) / 100;
}

export interface InstallmentOption {
  count: number;
  installmentValue: number;
  totalAmount: number;
  interestFree: boolean;
  label: string;
}

export interface DynamicInstallmentsResult {
  maxInterestFree: number;
  bestInstallmentValue: number;
  options: InstallmentOption[];
}

export function getDynamicInstallments(amount: number): DynamicInstallmentsResult {
  const safeAmount = Math.max(0, Number.isFinite(amount) ? amount : 0);

  let maxInterestFree = 1;
  if (safeAmount >= 1000) {
    maxInterestFree = 12;
  } else if (safeAmount >= 300) {
    maxInterestFree = Math.max(4, Math.min(10, Math.floor(safeAmount / 35)));
  } else if (safeAmount >= 100) {
    maxInterestFree = Math.max(2, Math.min(6, Math.floor(safeAmount / 25)));
  } else if (safeAmount >= 40) {
    maxInterestFree = Math.max(1, Math.min(3, Math.floor(safeAmount / MIN_INSTALLMENT_VALUE)));
  }

  const candidateCounts = [1, 2, 3, 4, 5, 6, 8, 10, 12];
  const counts = Array.from(
    new Set([
      ...candidateCounts.filter((n) => n <= maxInterestFree),
      maxInterestFree,
    ])
  ).sort((a, b) => a - b);

  const options: InstallmentOption[] = counts.map((count) => {
    const installmentValue = Math.round((safeAmount / count) * 100) / 100;
    return {
      count,
      installmentValue,
      totalAmount: safeAmount,
      interestFree: true,
      label: `${count}x de R$ ${formatBRL(installmentValue)} (sem juros)`,
    };
  });

  // Offer 12x with transparent low monthly rate for orders >= R$ 300 when 12x isn't already interest-free
  if (safeAmount >= 300 && maxInterestFree < 12) {
    const extraMonths = 12 - maxInterestFree;
    const totalWithInterest = Math.round(safeAmount * (1 + 0.0149 * extraMonths) * 100) / 100;
    const installmentValue = Math.round((totalWithInterest / 12) * 100) / 100;
    options.push({
      count: 12,
      installmentValue,
      totalAmount: totalWithInterest,
      interestFree: false,
      label: `12x de R$ ${formatBRL(installmentValue)} (Total R$ ${formatBRL(totalWithInterest)} · 1,49% a.m.)`,
    });
  }

  const bestInstallmentValue =
    Math.round((safeAmount / Math.max(1, maxInterestFree)) * 100) / 100;

  return {
    maxInterestFree,
    bestInstallmentValue,
    options,
  };
}
