import React, { useMemo, useState, useEffect } from 'react';
import {
  ChevronRight,
  Store,
  Search,
  MapPin,
  ShieldCheck,
  Share2,
  Package,
  MonitorSmartphone,
  Building2,
  ChevronDown,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogoSVG } from './BrandLogos';
import { ProductCard } from './ProductCard';
import {
  COMPANY_DIRECTORY,
  getProductsForCompany,
  groupProductsByCategory,
  resolveCompanyBySlugOrName
} from '../utils/companyDirectory';

export const CompanyStoreView: React.FC = () => {
  const {
    products,
    categories,
    selectedCompanySlug,
    openCompanyStore,
    openCompanyPOS,
    setActiveView,
    setSelectedCategorySlug,
    setSearchQuery,
    showToast,
  } = useApp();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [localSearch, setLocalSearch] = useState('');
  const [sortOption, setSortOption] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [showAllCompaniesDrawer, setShowAllCompaniesDrawer] = useState(false);

  const company = useMemo(
    () => resolveCompanyBySlugOrName(selectedCompanySlug),
    [selectedCompanySlug]
  );

  // Reset category/search filters when changing company
  useEffect(() => {
    setSelectedCategoryId('all');
    setSelectedSubcategory('all');
    setLocalSearch('');
  }, [company.slug]);

  const companyProducts = useMemo(
    () => getProductsForCompany(products, company),
    [products, company]
  );

  const rawCategoryGroups = useMemo(
    () => groupProductsByCategory(companyProducts, categories),
    [companyProducts, categories]
  );

  const filteredProducts = useMemo(() => {
    let list = [...companyProducts];

    if (selectedCategoryId !== 'all') {
      list = list.filter((p) => p.categoryId === selectedCategoryId);
    }
    if (selectedSubcategory !== 'all') {
      list = list.filter((p) => p.subcategory === selectedSubcategory);
    }
    if (localSearch.trim()) {
      const q = localSearch
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      list = list.filter((p) =>
        `${p.name} ${p.sku} ${p.categoryName} ${p.subcategory} ${p.description}`
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .includes(q)
      );
    }

    if (sortOption === 'price_asc') {
      list.sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
    } else if (sortOption === 'price_desc') {
      list.sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
    }

    return list;
  }, [companyProducts, selectedCategoryId, selectedSubcategory, localSearch, sortOption]);

  const visibleCategoryGroups = useMemo(
    () => groupProductsByCategory(filteredProducts, categories),
    [filteredProducts, categories]
  );

  const activeCategorySubcategories = useMemo(() => {
    if (selectedCategoryId === 'all') return [];
    const group = rawCategoryGroups.find((g) => g.category.id === selectedCategoryId);
    return group ? group.subcategories : [];
  }, [rawCategoryGroups, selectedCategoryId]);

  const totalUnitsInStock = useMemo(
    () => companyProducts.reduce((sum, p) => sum + p.stock, 0),
    [companyProducts]
  );

  const handleShareCompany = async () => {
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/?empresa=${encodeURIComponent(company.slug)}`
        : `/?empresa=${encodeURIComponent(company.slug)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(`Link da loja oficial ${company.name} copiado!`, 'success');
    } catch {
      showToast(`Link da empresa: ${shareUrl}`, 'info');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 space-y-4">
      {/* Breadcrumb & Quick Company Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <nav className="flex items-center flex-wrap gap-1.5 text-xs text-slate-500">
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategorySlug(null);
              setActiveView('ecommerce');
            }}
            className="hover:text-amber-700 transition-colors cursor-pointer font-medium"
          >
            Início
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <button
            type="button"
            onClick={() => setShowAllCompaniesDrawer((prev) => !prev)}
            className="hover:text-amber-700 transition-colors cursor-pointer font-medium"
          >
            Empresas & Lojas Oficiais
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-slate-900">{company.name}</span>
        </nav>

        <button
          type="button"
          onClick={() => setShowAllCompaniesDrawer((prev) => !prev)}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-amber-500 text-xs font-semibold text-slate-800 cursor-pointer transition-colors"
        >
          <Building2 className="w-3.5 h-3.5 text-amber-600" />
          <span>Trocar Empresa ({COMPANY_DIRECTORY.length})</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
              showAllCompaniesDrawer ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* Expandable Partner Companies Directory Grid */}
      {showAllCompaniesDrawer && (
        <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
            <div>
              <h2 className="font-display font-bold text-sm text-slate-900">
                Diretório de Empresas & Lojas Oficiais
              </h2>
              <p className="text-[11px] text-slate-500">
                Selecione uma empresa para navegar no catálogo por categoria ou operar seu PDV físico
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllCompaniesDrawer(false)}
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Fechar diretório"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
            {COMPANY_DIRECTORY.map((entry) => {
              const count = getProductsForCompany(products, entry).length;
              const isCurrent = entry.slug === company.slug;
              return (
                <button
                  key={entry.slug}
                  type="button"
                  onClick={() => {
                    openCompanyStore(entry.slug);
                    setShowAllCompaniesDrawer(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                    isCurrent
                      ? 'bg-amber-50 border-amber-500 ring-1 ring-amber-500'
                      : 'bg-slate-50/70 hover:bg-white border-slate-200 hover:border-amber-400'
                  }`}
                >
                  <div className="h-6 flex items-center">
                    <BrandLogoSVG type={entry.svgIcon} className="h-5 w-auto max-w-[100px]" />
                  </div>
                  <div className="pt-1 border-t border-slate-200/70">
                    <span className="text-[11px] font-bold text-slate-900 block truncate">
                      {entry.name}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono-numbers">
                      {count} {count === 1 ? 'produto' : 'produtos'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Company Branded Hero Storefront Header */}
      <section className="rounded-2xl bg-slate-950 text-white p-5 sm:p-6 border border-slate-800 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
            {/* Crisp White Logo Pedestal */}
            <div className="bg-white rounded-xl px-4 py-3.5 border border-slate-200 shrink-0 flex items-center justify-center self-start sm:self-auto shadow-xs">
              <BrandLogoSVG type={company.svgIcon} className="h-9 sm:h-11 w-auto max-w-[170px]" />
            </div>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-amber-400 font-bold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Loja Oficial Homologada</span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-300 font-mono-numbers normal-case">CNPJ {company.cnpj}</span>
              </div>

              <h1 className="font-display font-extrabold text-xl sm:text-2xl text-white tracking-tight">
                {company.name}
              </h1>

              <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                {company.description}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 pt-1">
                <span className="inline-flex items-center gap-1 text-slate-200 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  {company.storeAddress}
                </span>
                <span>·</span>
                <span>{company.segment}</span>
              </div>
            </div>
          </div>

          {/* Right: Store Metrics & Physical Store POS Launch */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-3 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800">
            <div className="flex items-center gap-4 text-xs text-slate-300 font-mono-numbers">
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Produtos</span>
                <strong className="text-base font-extrabold text-white">{companyProducts.length}</strong>
              </div>
              <div className="h-7 w-px bg-slate-800" />
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Categorias</span>
                <strong className="text-base font-extrabold text-white">{rawCategoryGroups.length}</strong>
              </div>
              <div className="h-7 w-px bg-slate-800" />
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Estoque</span>
                <strong className="text-base font-extrabold text-amber-400">{totalUnitsInStock} un</strong>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleShareCompany}
                className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5 text-amber-400" />
                <span>Compartilhar</span>
              </button>

              <button
                type="button"
                onClick={() => openCompanyPOS(company.slug)}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs whitespace-nowrap"
              >
                <MonitorSmartphone className="w-4 h-4" />
                <span>Abrir PDV Loja Física ({company.name})</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Physical Store POS Callout Strip for the Company */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-slate-950 text-amber-400 flex items-center justify-center shrink-0">
            <Store className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900">
              Sistema Integrado Loja Online + Caixa Balcão (PDV)
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              A {company.name} pode operar vendas presenciais no balcão usando este mesmo estoque em tempo real.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => openCompanyPOS(company.slug)}
          className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors shrink-0"
        >
          Acessar Caixa PDV
        </button>
      </div>

      {/* Category Filter Tabs + Store Search Bar */}
      <section className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Interactive Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCategoryId('all');
                setSelectedSubcategory('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                selectedCategoryId === 'all'
                  ? 'bg-slate-950 text-amber-400 border-slate-950'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400'
              }`}
            >
              Todas as Categorias ({companyProducts.length})
            </button>

            {rawCategoryGroups.map((group) => {
              const isSelected = selectedCategoryId === group.category.id;
              return (
                <button
                  key={group.category.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId(group.category.id);
                    setSelectedSubcategory('all');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 border-amber-500 font-bold'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-amber-400'
                  }`}
                >
                  {group.category.name} ({group.products.length})
                </button>
              );
            })}
          </div>

          {/* Search & Sort inside Company Store */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder={`Buscar na ${company.name}...`}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as 'default' | 'price_asc' | 'price_desc')}
              aria-label="Ordenar produtos da empresa"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="default">Por Categoria</option>
              <option value="price_asc">Menor Preço</option>
              <option value="price_desc">Maior Preço</option>
            </select>
          </div>
        </div>

        {/* Subcategory filter row when a category is selected */}
        {activeCategorySubcategories.length > 1 && (
          <div className="flex items-center flex-wrap gap-1.5 pt-2 border-t border-slate-100 text-[11px]">
            <span className="text-slate-400 font-semibold mr-1">Subcategorias:</span>
            <button
              type="button"
              onClick={() => setSelectedSubcategory('all')}
              className={`px-2.5 py-1 rounded-md border cursor-pointer transition-colors ${
                selectedSubcategory === 'all'
                  ? 'bg-amber-50 border-amber-400 text-amber-900 font-bold'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              Todas
            </button>
            {activeCategorySubcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSubcategory(sub)}
                className={`px-2.5 py-1 rounded-md border cursor-pointer transition-colors ${
                  selectedSubcategory === sub
                    ? 'bg-amber-50 border-amber-400 text-amber-900 font-bold'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Products Grouped Cleanly by Categories */}
      {visibleCategoryGroups.length > 0 ? (
        <div className="space-y-5">
          {visibleCategoryGroups.map((group) => (
            <section
              key={group.category.id}
              className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 tracking-tight">
                      {group.category.name}
                    </h2>
                    <span className="text-xs font-mono-numbers text-slate-400">
                      · {group.products.length} {group.products.length === 1 ? 'item' : 'itens'}
                    </span>
                  </div>
                  {group.subcategories.length > 0 && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      {group.subcategories.join(' · ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {selectedCategoryId === 'all' && rawCategoryGroups.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategoryId(group.category.id)}
                      className="text-xs font-semibold text-amber-700 hover:text-amber-900 cursor-pointer"
                    >
                      Filtrar só esta categoria
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategorySlug(group.category.slug);
                      setSearchQuery('');
                      setActiveView('category');
                    }}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-950 cursor-pointer"
                  >
                    Ver departamento completo
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                {group.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3">
          <Package className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-display font-bold text-base text-slate-900">
            Nenhum produto encontrado com esses filtros na loja {company.name}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Limpe a busca ou troque de categoria para visualizar todos os itens disponíveis desta empresa.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setSelectedCategoryId('all');
                setSelectedSubcategory('all');
                setLocalSearch('');
              }}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
            >
              Mostrar todos da {company.name}
            </button>
            <button
              type="button"
              onClick={() => setShowAllCompaniesDrawer(true)}
              className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
            >
              Ver outras empresas
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
