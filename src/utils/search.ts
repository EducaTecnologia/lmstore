import { Product } from '../types';

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const CONSTRUCTION_SYNONYMS: Record<string, string[]> = {
  cano: ['tubo', 'pvc', 'tigre', 'hidraulica', 'esgoto', 'soldavel'],
  canos: ['tubo', 'tubos', 'pvc', 'tigre', 'hidraulica'],
  tubo: ['cano', 'pvc', 'tigre', 'soldavel'],
  fio: ['cabo', 'flexivel', 'eletrica', 'sil', '750v'],
  fios: ['cabo', 'cabos', 'flexivel', 'eletrica', 'sil'],
  cabo: ['fio', 'flexivel', 'sil', '750v'],
  azulejo: ['porcelanato', 'revestimento', 'piso', 'eliane', 'portobello'],
  ceramica: ['porcelanato', 'piso', 'revestimento', 'portobello'],
  piso: ['porcelanato', 'revestimento', 'vinilico', 'cortag', 'nivelador'],
  massa: ['argamassa', 'rejunte', 'selante', 'quartzolit', 'ac-iii'],
  cimento: ['argamassa', 'votoran', 'cp-ii', 'concreto'],
  ferro: ['vergalhao', 'aco', 'gerdau', 'ca-50'],
  aco: ['vergalhao', 'gerdau', 'ca-50'],
  tinta: ['acrilica', 'suvinil', 'coral', 'pintura', 'seda'],
  pintura: ['tinta', 'acrilica', 'suvinil', 'selante'],
  luz: ['led', 'plafon', 'refletor', 'ourolux', 'iluminacao'],
  lampada: ['led', 'plafon', 'refletor', 'ourolux', 'iluminacao'],
  chuveiro: ['ducha', 'lorenzetti', 'aquecimento'],
  pia: ['torneira', 'docol', 'monocomando', 'sifao'],
  torneira: ['docol', 'monocomando', 'gourmet', 'misturador'],
  tomada: ['disjuntor', 'schneider', 'eletrica', 'cabo'],
  furadeira: ['parafusadeira', 'bosch', 'dewalt', 'makita', 'martelete'],
  parafusadeira: ['furadeira', 'bosch', 'dewalt', 'makita'],
  impermeabilizante: ['vedacit', 'manta', 'selante', 'umidade'],
  telha: ['brasilit', 'cobertura', 'caixa'],
  seguranca: ['epi', '3m', 'protecao', 'luva', 'capacete'],
  epi: ['3m', 'protecao', 'seguranca'],
};

function getTokenVariants(token: string): string[] {
  const variants = new Set<string>([token]);
  if (token.length > 3 && token.endsWith('s')) {
    variants.add(token.slice(0, -1));
  }
  const directSynonyms = CONSTRUCTION_SYNONYMS[token];
  if (directSynonyms) {
    directSynonyms.forEach((s) => variants.add(s));
  }
  return Array.from(variants);
}

export function searchProducts(
  products: Product[],
  query: string,
  categoryId?: string | null
): Product[] {
  const clean = normalizeSearchText(query.trim());
  const scoped = categoryId ? products.filter((p) => p.categoryId === categoryId) : products;

  if (!clean) return scoped;

  const tokens = clean.split(/\s+/).filter(Boolean);

  const scored: Array<{ product: Product; score: number }> = [];

  for (const product of scoped) {
    const nameNorm = normalizeSearchText(product.name);
    const brandNorm = normalizeSearchText(`${product.brand || ''} ${product.producer || ''}`);
    const catNorm = normalizeSearchText(`${product.categoryName} ${product.subcategory}`);
    const skuNorm = normalizeSearchText(`${product.sku} ${product.barcode || ''}`);
    const descNorm = normalizeSearchText(product.description || '');
    const fullHaystack = `${nameNorm} ${brandNorm} ${catNorm} ${skuNorm} ${descNorm}`;

    let matchedAllTokens = true;
    let score = 0;

    if (nameNorm === clean || skuNorm === clean) {
      score += 120;
    } else if (nameNorm.includes(clean)) {
      score += 65;
    }

    for (const token of tokens) {
      const variants = getTokenVariants(token);
      const exactMatch = fullHaystack.includes(token);
      const synonymMatch = !exactMatch && variants.some((v) => fullHaystack.includes(v));

      if (!exactMatch && !synonymMatch) {
        matchedAllTokens = false;
        break;
      }

      if (exactMatch) {
        if (nameNorm.includes(token)) score += 30;
        else if (brandNorm.includes(token) || skuNorm.includes(token)) score += 22;
        else if (catNorm.includes(token)) score += 14;
        else score += 8;
      } else if (synonymMatch) {
        score += 10;
      }
    }

    if (matchedAllTokens) {
      if (product.stock > 0) score += 5;
      if (product.isPromo) score += 2;
      scored.push({ product, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.product);
}

export function getHighlightParts(
  text: string,
  query: string
): Array<{ text: string; highlight: boolean }> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [{ text, highlight: false }];

  const tokens = cleanQuery
    .split(/\s+/)
    .map((t) => normalizeSearchText(t))
    .filter((t) => t.length >= 2);

  if (tokens.length === 0) return [{ text, highlight: false }];

  // Match on normalized string positions, then slice original text accurately
  const normText = normalizeSearchText(text);
  const ranges: Array<[number, number]> = [];

  for (const token of tokens) {
    let idx = normText.indexOf(token);
    while (idx !== -1) {
      ranges.push([idx, idx + token.length]);
      idx = normText.indexOf(token, idx + token.length);
    }
  }

  if (ranges.length === 0) return [{ text, highlight: false }];

  ranges.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (!last || r[0] > last[1]) {
      merged.push([...r]);
    } else {
      last[1] = Math.max(last[1], r[1]);
    }
  }

  const parts: Array<{ text: string; highlight: boolean }> = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) {
      parts.push({ text: text.slice(cursor, start), highlight: false });
    }
    parts.push({ text: text.slice(start, end), highlight: true });
    cursor = end;
  }
  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), highlight: false });
  }

  return parts;
}
