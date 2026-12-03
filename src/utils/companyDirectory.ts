import { Category, Product } from '../types';

export interface CompanyDirectoryEntry {
  slug: string;
  name: string;
  legalName: string;
  cnpj: string;
  svgIcon: string;
  segment: string;
  originLocation: string;
  storeAddress: string;
  description: string;
  aliases: string[];
}

const normalizeKey = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export const COMPANY_DIRECTORY: CompanyDirectoryEntry[] = [
  {
    slug: 'votoran',
    name: 'Votoran',
    legalName: 'Votorantim Cimentos S/A',
    cnpj: '01.637.895/0001-32',
    svgIcon: 'votoran',
    segment: 'Cimentos, Argamassas & Cal',
    originLocation: 'Salto de Pirapora / SP',
    storeAddress: 'Loja Fábrica & Balcão Votoran · Av. dos Estados, 4200 - Santo André/SP',
    description: 'Linha completa de cimentos CP-II, CP-III e CP-V ARI, cal hidratada e argamassas estruturais com certificação ABNT.',
    aliases: ['votoran', 'votorantim', 'votorantim cimentos', 'votorantim cimentos s/a'],
  },
  {
    slug: 'quartzolit',
    name: 'Quartzolit',
    legalName: 'Saint-Gobain do Brasil · Produtos Industriais',
    cnpj: '61.064.838/0001-33',
    svgIcon: 'quartzolit',
    segment: 'Argamassas, Rejuntes & Impermeabilizantes',
    originLocation: 'Jandira / SP',
    storeAddress: 'Centro Técnico Quartzolit · Rod. Castello Branco, Km 32 - Jandira/SP',
    description: 'Argamassas colantes AC-I, AC-II e AC-III, rejuntes flexíveis e acrílicos e mantas impermeabilizantes de alto desempenho.',
    aliases: ['quartzolit', 'saint gobain', 'quartzolit saint gobain'],
  },
  {
    slug: 'csn-cimentos',
    name: 'CSN Cimentos',
    legalName: 'Companhia Siderúrgica Nacional · Unidade Cimentos',
    cnpj: '33.042.730/0001-04',
    svgIcon: 'csn',
    segment: 'Alvenaria Estrutural & Cimentos',
    originLocation: 'Campinas / SP',
    storeAddress: 'Balcão Construtor CSN · Av. Anhanguera, 1890 - Campinas/SP',
    description: 'Blocos de concreto estrutural, cimentos de alta resistência inicial e insumos para fundação e alvenaria armada.',
    aliases: ['csn', 'csn cimentos', 'csn blocos brasil', 'blocos brasil'],
  },
  {
    slug: 'gerdau',
    name: 'Gerdau',
    legalName: 'Gerdau Aços Longos S/A',
    cnpj: '07.358.761/0001-69',
    svgIcon: 'gerdau',
    segment: 'Aços Longos, Vergalhões & Telas',
    originLocation: 'Araçariguama / SP',
    storeAddress: 'Pátio de Aço Gerdau · Rod. Raposo Tavares, Km 48 - Araçariguama/SP',
    description: 'Vergalhões CA-50 e CA-60, treliças nervuradas, telas soldadas e arames recozidos para estruturas de concreto.',
    aliases: ['gerdau', 'gerdau acos longos'],
  },
  {
    slug: 'arcelormittal',
    name: 'ArcelorMittal',
    legalName: 'ArcelorMittal Brasil S/A',
    cnpj: '17.469.701/0001-77',
    svgIcon: 'arcelor',
    segment: 'Aços Longos, Treliças & Malhas',
    originLocation: 'Piracicaba / SP',
    storeAddress: 'Loja Express ArcelorMittal · Av. Industrial, 910 - Piracicaba/SP',
    description: 'Aços para construção civil, colunas prontas, estribos e treliças dimensionadas para lajes e sapatas.',
    aliases: ['arcelormittal', 'arcelor', 'arcelormittal brasil'],
  },
  {
    slug: 'vedacit',
    name: 'Vedacit',
    legalName: 'Otto Baumgart Indústria e Comércio S/A',
    cnpj: '60.851.615/0001-53',
    svgIcon: 'vedacit',
    segment: 'Impermeabilizantes & Químicos',
    originLocation: 'São Paulo / SP',
    storeAddress: 'Loja Especializada Vedacit · Av. Coronel Sezefredo Fagundes, 880 - São Paulo/SP',
    description: 'Aditivos impermeabilizantes para concreto, mantas asfálticas, vedatopos e soluções contra umidade e infiltrações.',
    aliases: ['vedacit', 'otto baumgart'],
  },
  {
    slug: 'tigre',
    name: 'Tigre',
    legalName: 'Tigre Materiais e Soluções para Construção Ltda',
    cnpj: '84.684.455/0001-63',
    svgIcon: 'tigre',
    segment: 'Tubos, Conexões & Pintura',
    originLocation: 'Rio Claro / SP',
    storeAddress: 'Showroom & Balcão Tigre · Av. Paulista, 2100 - São Paulo/SP',
    description: 'Tubulações em PVC soldável, esgoto reforçado, CPVC água quente, caixas sifonadas, adesivos plásticos e rolos de pintura.',
    aliases: ['tigre', 'tigre s a', 'tigre tubos'],
  },
  {
    slug: 'amanco',
    name: 'Amanco Wavin',
    legalName: 'Mexichem Brasil Indústria de Transformação Plástica Ltda',
    cnpj: '47.624.847/0001-40',
    svgIcon: 'amanco',
    segment: 'Soluções Hidráulicas & Drenagem',
    originLocation: 'Sumaré / SP',
    storeAddress: 'Balcão Hidráulico Amanco Wavin · Av. Rebouças, 1540 - Sumaré/SP',
    description: 'Tubos e conexões prediais, linhas silenciadas para esgoto, registros e conexões de alta estanqueidade.',
    aliases: ['amanco', 'amanco wavin', 'wavin'],
  },
  {
    slug: 'deca',
    name: 'Deca',
    legalName: 'Dexco S/A · Divisão Louças e Metais Deca',
    cnpj: '97.837.181/0001-47',
    svgIcon: 'deca',
    segment: 'Louças, Registros & Metais Sanitários',
    originLocation: 'Jundiaí / SP',
    storeAddress: 'Espaço Deca Oficial · Alameda Gabriel Monteiro da Silva, 1450 - São Paulo/SP',
    description: 'Bacias com caixa acoplada, registros de gaveta e pressão, torneiras e misturadores com garantia de 10 anos.',
    aliases: ['deca', 'dexco', 'deca metais'],
  },
  {
    slug: 'fortlev',
    name: 'Fortlev',
    legalName: 'Fortlev Indústria e Comércio Ltda',
    cnpj: '02.075.157/0001-44',
    svgIcon: 'fortlev',
    segment: 'Reservatórios & Armazenamento de Água',
    originLocation: 'Araquari / SC · CD SP',
    storeAddress: 'Distribuidora Fortlev · Rod. Anhanguera, Km 26 - São Paulo/SP',
    description: 'Caixas d’água em polietileno com proteção UV, cisternas enterráveis e filtros de linha hidráulica.',
    aliases: ['fortlev'],
  },
  {
    slug: 'lorenzetti',
    name: 'Lorenzetti',
    legalName: 'Lorenzetti S/A Indústrias Brasileiras Eletrometalúrgicas',
    cnpj: '61.413.282/0001-43',
    svgIcon: 'lorenzetti',
    segment: 'Duchas Elétricas, Aquecedores & Metais',
    originLocation: 'Mooca / São Paulo - SP',
    storeAddress: 'Loja Conceito Lorenzetti · Av. Presidente Wilson, 1230 - Mooca/SP',
    description: 'Duchas eletrônicas, torneiras elétricas, resistências originais e purificadores de água.',
    aliases: ['lorenzetti'],
  },
  {
    slug: 'sil',
    name: 'SIL',
    legalName: 'SIL Fios e Cabos Elétricos Ltda',
    cnpj: '47.624.830/0001-01',
    svgIcon: 'sil',
    segment: 'Fios, Cabos & Condutores Elétricos',
    originLocation: 'Guarulhos / SP',
    storeAddress: 'Centro Elétrico SIL · Rod. Presidente Dutra, Km 215 - Guarulhos/SP',
    description: 'Cabos flexíveis BWF antichama 750V, cabos rígidos e condutores em cobre eletrolítico certificado INMETRO.',
    aliases: ['sil', 'sil fios e cabos', 'sil fios'],
  },
  {
    slug: 'schneider-electric',
    name: 'Schneider Electric',
    legalName: 'Schneider Electric Brasil Ltda',
    cnpj: '82.743.287/0001-04',
    svgIcon: 'schneider',
    segment: 'Disjuntores, Quadros & Automação',
    originLocation: 'Guararema / SP',
    storeAddress: 'Showroom Elétrico Schneider · Av. Nações Unidas, 14401 - São Paulo/SP',
    description: 'Disjuntores termomagnéticos DIN, dispositivos DR/DPS, quadros de distribuição e tomadas residenciais.',
    aliases: ['schneider', 'schneider electric'],
  },
  {
    slug: 'ourolux',
    name: 'Ourolux',
    legalName: 'Ourolux Comercial Importadora e Exportadora Ltda',
    cnpj: '00.464.318/0001-99',
    svgIcon: 'ourolux',
    segment: 'Iluminação LED & Refletores',
    originLocation: 'São Paulo / SP',
    storeAddress: 'Loja Luminotécnica Ourolux · Rua Santa Ifigênia, 412 - São Paulo/SP',
    description: 'Refletores LED IP66 para canteiros e fachadas, painéis de embutir, lâmpadas tubulares e luminárias comerciais.',
    aliases: ['ourolux'],
  },
  {
    slug: 'portobello',
    name: 'Portobello',
    legalName: 'Portobello S/A',
    cnpj: '83.475.913/0001-91',
    svgIcon: 'portobello',
    segment: 'Porcelanatos & Revestimentos',
    originLocation: 'Tijucas / SC · CD SP',
    storeAddress: 'Portobello Shop & Balcão · Av. Brasil, 620 - São Paulo/SP',
    description: 'Porcelanatos retificados grandes formatos, linhas amadeiradas, rodapés e revestimentos para áreas internas e externas.',
    aliases: ['portobello', 'portobello s a'],
  },
  {
    slug: 'eliane',
    name: 'Eliane Revestimentos',
    legalName: 'Mohawk Brasil / Eliane S/A',
    cnpj: '83.880.179/0001-24',
    svgIcon: 'eliane',
    segment: 'Porcelanatos Técnicos & Revestimentos',
    originLocation: 'Criciúma / SC · CD SP',
    storeAddress: 'Galeria Eliane Oficial · Av. Pacaembu, 980 - São Paulo/SP',
    description: 'Revestimentos cerâmicos e porcelanatos técnicos de alta resistência para áreas comerciais e residenciais.',
    aliases: ['eliane', 'eliane revestimentos', 'eliane pisos'],
  },
  {
    slug: 'cortag',
    name: 'Cortag',
    legalName: 'Cortag Indústria e Comércio Ltda',
    cnpj: '00.411.572/0001-76',
    svgIcon: 'cortag',
    segment: 'Cortadores de Piso, Niveladores & Ferramentas',
    originLocation: 'Mogi Mirim / SP',
    storeAddress: 'Loja do Azulejista Cortag · Av. das Nações, 540 - Mogi Mirim/SP',
    description: 'Sistemas niveladores de piso, cortadores manuais e elétricos de porcelanato, discos diamantados e espaçadores.',
    aliases: ['cortag'],
  },
  {
    slug: 'suvinil',
    name: 'Suvinil',
    legalName: 'BASF S/A · Tintas Suvinil',
    cnpj: '48.539.407/0001-18',
    svgIcon: 'suvinil',
    segment: 'Tintas Imobiliárias, Massas & Seladores',
    originLocation: 'São Bernardo do Campo / SP',
    storeAddress: 'Boutique de Cores Suvinil · Av. Kennedy, 720 - São Bernardo do Campo/SP',
    description: 'Tintas acrílicas laváveis Fosco Completo e Toque de Seda, seladores acrílicos, massas corridas e vernizes.',
    aliases: ['suvinil', 'basf suvinil'],
  },
  {
    slug: 'coral',
    name: 'Coral',
    legalName: 'AkzoNobel Ltda · Tintas Coral',
    cnpj: '60.561.719/0001-17',
    svgIcon: 'coral',
    segment: 'Tintas Decorativas & Proteção',
    originLocation: 'Mauá / SP',
    storeAddress: 'Estúdio Coral Oficial · Av. Queirós Filho, 1520 - Santo André/SP',
    description: 'Tintas Rende Muito, Decora Matte, esmaltes sintéticos e protetores de parede antimofo.',
    aliases: ['coral', 'akzonobel', 'tintas coral'],
  },
  {
    slug: 'tekbond',
    name: 'Tekbond',
    legalName: 'Tekbond Saint-Gobain Adesivos Ltda',
    cnpj: '05.331.490/0001-18',
    svgIcon: 'tekbond',
    segment: 'Selantes PU40, Silicones & Adesivos',
    originLocation: 'Embu das Artes / SP',
    storeAddress: 'Balcão Químico Tekbond · Rod. Régis Bittencourt, Km 279 - Embu/SP',
    description: 'Selantes PU40 para juntas de dilatação, silicones acéticos e neutros, espumas expansivas de poliuretano e fixadores.',
    aliases: ['tekbond', 'tekbond saint gobain'],
  },
  {
    slug: 'brasilit',
    name: 'Brasilit',
    legalName: 'Saint-Gobain do Brasil · Brasilit',
    cnpj: '61.064.838/0030-78',
    svgIcon: 'brasilit',
    segment: 'Telhas Onduladas, Placas Cimentícias & Cumeeiras',
    originLocation: 'Capivari / SP',
    storeAddress: 'Pátio de Coberturas Brasilit · Av. Giovanni Gronchi, 3400 - São Paulo/SP',
    description: 'Telhas onduladas sem amianto 6mm, placas cimentícias para drywall externo, cumeeiras e kits de fixação.',
    aliases: ['brasilit', 'brasilit saint gobain'],
  },
  {
    slug: 'sasazaki',
    name: 'Sasazaki',
    legalName: 'Sasazaki Indústria e Comércio Ltda',
    cnpj: '52.044.918/0001-09',
    svgIcon: 'sasazaki',
    segment: 'Portas, Janelas & Esquadrias',
    originLocation: 'Marília / SP',
    storeAddress: 'Showroom Esquadrias Sasazaki · Av. Santo Amaro, 2890 - São Paulo/SP',
    description: 'Janelas venezianas e vitrôs em alumínio anodizado, portas balcão e esquadrias prontas para instalação.',
    aliases: ['sasazaki'],
  },
  {
    slug: 'pado',
    name: 'Pado',
    legalName: 'Pado S/A Industrial, Comercial e Importadora',
    cnpj: '75.084.644/0001-13',
    svgIcon: 'pado',
    segment: 'Fechaduras, Cadeados & Ferragens',
    originLocation: 'Cambé / PR · CD SP',
    storeAddress: 'Loja de Ferragens Pado · Rua do Gasômetro, 610 - São Paulo/SP',
    description: 'Fechaduras residenciais em aço inox, fechaduras digitais, dobradiças reforçadas e cadeados de latão maciço.',
    aliases: ['pado'],
  },
  {
    slug: 'bosch',
    name: 'Bosch',
    legalName: 'Robert Bosch Ltda · Ferramentas Elétricas',
    cnpj: '45.990.181/0001-89',
    svgIcon: 'bosch',
    segment: 'Ferramentas Elétricas & Medição a Laser',
    originLocation: 'Campinas / SP',
    storeAddress: 'Bosch Heavy Duty Center · Av. Robert Bosch, 1450 - Campinas/SP',
    description: 'Parafusadeiras Brushless 18V, marteletes SDS-Plus, esmerilhadeiras angulares, trenas a laser e brocas profissionais.',
    aliases: ['bosch', 'robert bosch'],
  },
  {
    slug: 'dewalt',
    name: 'DeWalt',
    legalName: 'Stanley Black & Decker Brasil · DeWalt',
    cnpj: '53.296.273/0001-91',
    svgIcon: 'dewalt',
    segment: 'Ferramentas Pesadas & Bateria 20V MAX',
    originLocation: 'Uberaba / MG · CD SP',
    storeAddress: 'DeWalt Pro Store · Av. das Nações Unidas, 9800 - São Paulo/SP',
    description: 'Serras circulares, esmerilhadeiras industriais, parafusadeiras de impacto e acessórios para obra pesada.',
    aliases: ['dewalt', 'stanley black decker'],
  },
  {
    slug: 'makita',
    name: 'Makita',
    legalName: 'Makita do Brasil Ferramentas Elétricas Ltda',
    cnpj: '45.865.920/0001-61',
    svgIcon: 'makita',
    segment: 'Ferramentas Profissionais & Serras Mármore',
    originLocation: 'Ponta Grossa / PR · CD SP',
    storeAddress: 'Centro Técnico Makita · Rua Domingos de Morais, 1890 - São Paulo/SP',
    description: 'Serras mármore, marteletes combinados, lixadeiras orbitais e linhas 18V LXT com baterias de recarga rápida.',
    aliases: ['makita', 'makita do brasil'],
  },
  {
    slug: 'vonder',
    name: 'Vonder',
    legalName: 'O.V.D. Importadora e Distribuidora Ltda · Vonder',
    cnpj: '76.635.689/0001-92',
    svgIcon: 'vonder',
    segment: 'Ferramentas Manuais, Maletas & Equipamentos',
    originLocation: 'Curitiba / PR · CD SP',
    storeAddress: 'Casa do Profissional Vonder · Av. Estado, 3300 - São Paulo/SP',
    description: 'Jogos de ferramentas Cromo-Vanádio, misturadores de argamassa, serras copo e equipamentos auxiliares de obra.',
    aliases: ['vonder', 'ovd vonder'],
  },
  {
    slug: '3m',
    name: '3M',
    legalName: '3M do Brasil Ltda',
    cnpj: '45.985.371/0001-08',
    svgIcon: '3m',
    segment: 'EPIs Certificados, Fitas & Abrasivos',
    originLocation: 'Sumaré / SP',
    storeAddress: 'Centro de Segurança & Pintura 3M · Via Anhanguera, Km 110 - Sumaré/SP',
    description: 'Capacetes, respiradores PFF2, óculos de proteção, fitas crepe profissionais para pintura e discos abrasivos.',
    aliases: ['3m', '3m do brasil'],
  },
];

export const resolveCompanyBySlugOrName = (slugOrName?: string | null): CompanyDirectoryEntry => {
  if (!slugOrName) return COMPANY_DIRECTORY[0];
  const norm = normalizeKey(slugOrName);

  const exactSlug = COMPANY_DIRECTORY.find((c) => c.slug === slugOrName.toLowerCase());
  if (exactSlug) return exactSlug;

  const aliasMatch = COMPANY_DIRECTORY.find(
    (c) => normalizeKey(c.name) === norm || c.aliases.some((a) => normalizeKey(a) === norm)
  );
  if (aliasMatch) return aliasMatch;

  const partialMatch = COMPANY_DIRECTORY.find(
    (c) =>
      norm.includes(normalizeKey(c.name)) ||
      normalizeKey(c.name).includes(norm) ||
      c.aliases.some((a) => norm.includes(normalizeKey(a)))
  );
  if (partialMatch) return partialMatch;

  return COMPANY_DIRECTORY[0];
};

export const resolveCompanyFromProduct = (product: Pick<Product, 'brand' | 'producer' | 'originLocation'>): CompanyDirectoryEntry => {
  const candidate = product.brand || product.producer || 'Votoran';
  const resolved = resolveCompanyBySlugOrName(candidate);
  if (resolved) return resolved;

  return {
    slug: normalizeKey(candidate).replace(/\s+/g, '-') || 'lmstore',
    name: candidate,
    legalName: product.producer || candidate,
    cnpj: '12.345.678/0001-90',
    svgIcon: normalizeKey(candidate).split(' ')[0] || 'lmstore',
    segment: 'Materiais de Construção',
    originLocation: product.originLocation || 'Brasil',
    storeAddress: 'Loja Oficial · Centro de Distribuição LM Store',
    description: `Catálogo oficial de produtos ${candidate} homologados para entrega direta ou retirada em loja.`,
    aliases: [normalizeKey(candidate)],
  };
};

export const getProductsForCompany = (products: Product[], company: CompanyDirectoryEntry): Product[] => {
  return products.filter((p) => {
    const resolved = resolveCompanyFromProduct(p);
    return resolved.slug === company.slug;
  });
};

export interface CompanyCategoryGroup {
  category: Category;
  products: Product[];
  subcategories: string[];
}

export const groupProductsByCategory = (
  companyProducts: Product[],
  categories: Category[]
): CompanyCategoryGroup[] => {
  const groups: CompanyCategoryGroup[] = [];

  for (const cat of categories) {
    const matching = companyProducts.filter((p) => p.categoryId === cat.id);
    if (matching.length > 0) {
      const subcategories = Array.from(new Set(matching.map((p) => p.subcategory).filter(Boolean)));
      groups.push({
        category: cat,
        products: matching,
        subcategories,
      });
    }
  }

  // Catch any uncategorized product safely
  const knownIds = new Set(categories.map((c) => c.id));
  const others = companyProducts.filter((p) => !knownIds.has(p.categoryId));
  if (others.length > 0) {
    groups.push({
      category: {
        id: 'cat-outros',
        name: 'Outros Materiais',
        slug: 'outros-materiais',
        description: 'Itens complementares da loja.',
        iconName: 'Package',
        image: others[0].image,
        itemCount: others.length,
        subcategories: [],
      },
      products: others,
      subcategories: Array.from(new Set(others.map((p) => p.subcategory).filter(Boolean))),
    });
  }

  return groups;
};
