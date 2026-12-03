import React, { useMemo, useState, useRef } from 'react';
import {
  Barcode,
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  CheckCircle2,
  Store,
  CreditCard,
  QrCode,
  Banknote,
  Building2,
  Truck,
  ArrowLeft,
  LayoutDashboard,
  Receipt,
  ShoppingBag,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Order, Product } from '../types';
import { BrandLogoSVG } from './BrandLogos';
import { OptimizedImage } from './OptimizedImage';
import {
  COMPANY_DIRECTORY,
  getProductsForCompany,
  resolveCompanyBySlugOrName,
  resolveCompanyFromProduct
} from '../utils/companyDirectory';
import {
  PIX_DISCOUNT_RATE,
  formatBRL,
  getB2BUnitPrice,
  getPixPrice,
  getVolumeDiscountRate
} from '../utils/pricing';

interface PosTicketItem {
  product: Product;
  quantity: number;
}

type PosPaymentType = 'pix' | 'credit_card' | 'debit_card' | 'money' | 'faturado_pj';

export const StorePOSView: React.FC = () => {
  const {
    products,
    categories,
    orders,
    posCompanySlug,
    setPosCompanySlug,
    openCompanyStore,
    setActiveView,
    createPosSale,
    currentUser,
    shippingQuote,
    showToast
  } = useApp();

  const [catalogScope, setCatalogScope] = useState<'company' | 'all'>(
    posCompanySlug ? 'company' : 'all'
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [scannerInput, setScannerInput] = useState('');
  const [ticketItems, setTicketItems] = useState<PosTicketItem[]>([]);

  // Counter customer & fulfillment state
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [customerMode, setCustomerMode] = useState<'balcao' | 'identificado'>('balcao');
  const [customerName, setCustomerName] = useState('');
  const [customerDoc, setCustomerDoc] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  // Discount & payment state
  const [manualDiscountPct, setManualDiscountPct] = useState<number>(0);
  const [paymentType, setPaymentType] = useState<PosPaymentType>('pix');
  const [creditInstallments, setCreditInstallments] = useState<number>(1);
  const [cashReceivedInput, setCashReceivedInput] = useState<string>('');
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  const scannerRef = useRef<HTMLInputElement | null>(null);

  const activeCompany = useMemo(
    () => (posCompanySlug ? resolveCompanyBySlugOrName(posCompanySlug) : null),
    [posCompanySlug]
  );

  // Sync scope default if operator switches store
  const handleSelectCompany = (slugValue: string) => {
    if (slugValue === 'lmstore') {
      setPosCompanySlug(null);
      setCatalogScope('all');
    } else {
      setPosCompanySlug(slugValue);
      setCatalogScope('company');
    }
    setSelectedCategoryId('all');
  };

  // Filtered POS product catalog
  const scopedProducts = useMemo(() => {
    if (activeCompany && catalogScope === 'company') {
      return getProductsForCompany(products, activeCompany);
    }
    return products;
  }, [products, activeCompany, catalogScope]);

  const filteredProducts = useMemo(() => {
    let list = [...scopedProducts];
    if (selectedCategoryId !== 'all') {
      list = list.filter((p) => p.categoryId === selectedCategoryId);
    }
    if (scannerInput.trim()) {
      const q = scannerInput
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      list = list.filter((p) =>
        `${p.name} ${p.sku} ${p.barcode} ${p.brand || ''} ${p.subcategory}`
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .includes(q)
      );
    }
    return list;
  }, [scopedProducts, selectedCategoryId, scannerInput]);

  // Daily POS Register Stats
  const posOrders = useMemo(
    () => orders.filter((o) => o.posChannel === 'pdv_loja_fisica'),
    [orders]
  );

  const posTodayRevenue = useMemo(
    () => posOrders.reduce((sum, o) => sum + o.total, 0),
    [posOrders]
  );

  // Add item to POS ticket respecting real inventory stock
  const addItemToTicket = (product: Product, qtyToAdd = 1) => {
    if (product.stock <= 0) {
      showToast(`"${product.name}" está sem estoque no momento.`, 'warning');
      return;
    }

    setTicketItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        if (existing.quantity + qtyToAdd > product.stock) {
          showToast(`Estoque máximo disponível: ${product.stock} ${product.unit}`, 'warning');
          return prev;
        }
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + qtyToAdd } : i
        );
      }
      return [...prev, { product, quantity: Math.min(qtyToAdd, product.stock) }];
    });
  };

  const updateTicketQty = (productId: string, nextQty: number) => {
    if (nextQty <= 0) {
      setTicketItems((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setTicketItems((prev) =>
      prev.map((i) => {
        if (i.product.id !== productId) return i;
        const capped = Math.min(nextQty, Math.max(1, i.product.stock));
        return { ...i, quantity: capped };
      })
    );
  };

  // Barcode / SKU Enter-to-add scanner handler
  const handleScannerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = scannerInput.trim();
    if (!raw) return;

    const exactMatch =
      products.find(
        (p) =>
          p.barcode === raw ||
          p.sku.toLowerCase() === raw.toLowerCase()
      ) || (filteredProducts.length === 1 ? filteredProducts[0] : undefined);

    if (exactMatch) {
      addItemToTicket(exactMatch, 1);
      showToast(`+1 ${exactMatch.name} adicionado ao cupom.`, 'success');
      setScannerInput('');
      scannerRef.current?.focus();
    } else if (filteredProducts.length === 0) {
      showToast(`Nenhum produto com código ou nome "${raw}" encontrado.`, 'warning');
    }
  };

  // Ticket totals calculation
  const ticketSubtotal = useMemo(
    () =>
      Math.round(
        ticketItems.reduce((sum, item) => {
          const base = item.product.salePrice ?? item.product.price;
          return sum + base * item.quantity;
        }, 0) * 100
      ) / 100,
    [ticketItems]
  );

  const ticketVolumeDiscount = useMemo(
    () =>
      Math.round(
        ticketItems.reduce((sum, item) => {
          const base = item.product.salePrice ?? item.product.price;
          const b2bUnit = getB2BUnitPrice(base, item.quantity);
          return sum + Math.max(0, (base - b2bUnit) * item.quantity);
        }, 0) * 100
      ) / 100,
    [ticketItems]
  );

  const netAfterVolume = Math.max(0, ticketSubtotal - ticketVolumeDiscount);
  const manualDiscountAmount =
    Math.round(netAfterVolume * (manualDiscountPct / 100) * 100) / 100;
  const netAfterManual = Math.max(0, netAfterVolume - manualDiscountAmount);
  const pixDiscountAmount =
    paymentType === 'pix'
      ? Math.round(netAfterManual * PIX_DISCOUNT_RATE * 100) / 100
      : 0;
  const deliveryFee =
    ticketItems.length > 0 && fulfillment === 'delivery' ? shippingQuote.standardFee : 0;

  const finalTotal = Math.max(
    0,
    Math.round((netAfterManual - pixDiscountAmount + deliveryFee) * 100) / 100
  );

  const parsedCashReceived = parseFloat(cashReceivedInput.replace(',', '.'));
  const cashReceivedValid = !Number.isNaN(parsedCashReceived) ? parsedCashReceived : finalTotal;
  const cashChange =
    paymentType === 'money' ? Math.max(0, Math.round((cashReceivedValid - finalTotal) * 100) / 100) : 0;

  const handleFinalizeSale = () => {
    if (ticketItems.length === 0) {
      showToast('Adicione pelo menos 1 produto ao cupom antes de finalizar.', 'warning');
      return;
    }

    if (paymentType === 'money' && cashReceivedInput && parsedCashReceived < finalTotal) {
      showToast('Valor recebido em dinheiro é menor que o total da venda.', 'warning');
      return;
    }

    const mappedPaymentMethod: 'pix' | 'credit_card' | 'money' =
      paymentType === 'pix'
        ? 'pix'
        : paymentType === 'credit_card' || paymentType === 'debit_card'
        ? 'credit_card'
        : 'money';

    const paymentLabel =
      paymentType === 'pix'
        ? 'Pix Balcão (5% OFF)'
        : paymentType === 'credit_card'
        ? `Cartão de Crédito (${creditInstallments}x)`
        : paymentType === 'debit_card'
        ? 'Cartão de Débito'
        : paymentType === 'money'
        ? 'Dinheiro em Espécie'
        : 'Boleto / Faturado PJ 28 dias';

    const createdOrder = createPosSale({
      items: ticketItems,
      paymentMethod: mappedPaymentMethod,
      paymentLabel,
      fulfillment,
      companySlug: activeCompany?.slug || null,
      companyName: activeCompany ? activeCompany.name : 'LM Store Matriz',
      customerName: customerMode === 'identificado' ? customerName : 'Consumidor Balcão',
      customerDoc: customerMode === 'identificado' ? customerDoc : undefined,
      customerPhone: customerMode === 'identificado' ? customerPhone : undefined,
      manualDiscountRate: manualDiscountPct,
      amountReceived: paymentType === 'money' ? cashReceivedValid : undefined,
      cashierName: currentUser.name,
    });

    setReceiptOrder(createdOrder);
    setTicketItems([]);
    setManualDiscountPct(0);
    setCashReceivedInput('');
    setCustomerName('');
    setCustomerDoc('');
    setCustomerPhone('');
  };

  return (
    <div className="min-h-screen bg-[#EBEBEB] text-slate-900 flex flex-col">
      {/* POS Top Terminal Bar */}
      <header className="sticky top-0 z-30 bg-slate-950 text-white border-b-2 border-b-amber-500 px-3 sm:px-6 py-2.5 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-white rounded-lg px-2.5 py-1.5 border border-slate-200 shrink-0">
              <BrandLogoSVG
                type={activeCompany ? activeCompany.svgIcon : 'lmstore'}
                className="h-6 w-auto max-w-[115px]"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold text-sm sm:text-base text-white truncate">
                  {activeCompany ? activeCompany.name : 'LM Store Matriz'}
                </span>
                <span className="text-[10px] font-bold text-slate-950 bg-amber-500 px-2 py-0.5 rounded uppercase tracking-wide shrink-0">
                  PDV Loja Física
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                Caixa Balcão Integrado · Operador: {currentUser.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Switch Store Operating the POS */}
            <select
              value={activeCompany ? activeCompany.slug : 'lmstore'}
              onChange={(e) => handleSelectCompany(e.target.value)}
              aria-label="Selecionar empresa operadora do PDV"
              className="bg-slate-900 border border-slate-700 hover:border-amber-500 text-xs font-semibold text-white rounded-lg px-2.5 py-1.5 focus:outline-none cursor-pointer"
            >
              <option value="lmstore">LM Store Matriz (Todas as Marcas)</option>
              {COMPANY_DIRECTORY.map((c) => (
                <option key={c.slug} value={c.slug}>
                  Loja {c.name} ({getProductsForCompany(products, c).length} itens)
                </option>
              ))}
            </select>

            {activeCompany && (
              <button
                type="button"
                onClick={() => openCompanyStore(activeCompany.slug)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Store className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Página da Empresa</span>
              </button>
            )}

            {currentUser.role !== 'customer' && (
              <button
                type="button"
                onClick={() => setActiveView('admin_dashboard')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Gestão</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveView('ecommerce')}
              className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Loja Online</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 space-y-4 flex-1">
        {/* Daily Counter KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Vendas PDV Hoje
              </span>
              <strong className="text-lg font-extrabold text-slate-950 font-mono-numbers">
                {posOrders.length}
              </strong>
            </div>
            <ShoppingBag className="w-5 h-5 text-amber-500" />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Faturamento Balcão
              </span>
              <strong className="text-lg font-extrabold text-emerald-700 font-mono-numbers">
                R$ {formatBRL(posTodayRevenue)}
              </strong>
            </div>
            <Banknote className="w-5 h-5 text-emerald-600" />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Catálogo Ativo no Caixa
              </span>
              <strong className="text-lg font-extrabold text-slate-950 font-mono-numbers">
                {scopedProducts.length} SKUs
              </strong>
            </div>
            <Store className="w-5 h-5 text-slate-700" />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Último Cupom
              </span>
              {posOrders[0] ? (
                <button
                  type="button"
                  onClick={() => setReceiptOrder(posOrders[0])}
                  className="text-sm font-extrabold text-amber-700 hover:underline font-mono-numbers cursor-pointer truncate block"
                >
                  #{posOrders[0].code} · R$ {formatBRL(posOrders[0].total)}
                </button>
              ) : (
                <span className="text-xs font-semibold text-slate-500">Caixa aberto</span>
              )}
            </div>
            <Receipt className="w-5 h-5 text-amber-600 shrink-0" />
          </div>
        </section>

        {/* 2-Column POS Terminal */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT: Scanner, Categories & Product Selection Grid */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-3">
            {/* Barcode / SKU Scanner Bar */}
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs space-y-3">
              <form onSubmit={handleScannerSubmit} className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Barcode className="w-4 h-4 text-amber-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    ref={scannerRef}
                    type="text"
                    value={scannerInput}
                    onChange={(e) => setScannerInput(e.target.value)}
                    placeholder="Bipe código de barras (EAN), SKU (ex: EST-CIM-01) ou digite o produto..."
                    className="w-full pl-9 pr-8 py-2.5 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-xs sm:text-sm text-slate-900 focus:outline-none"
                  />
                  {scannerInput && (
                    <button
                      type="button"
                      onClick={() => setScannerInput('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Limpar leitor"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-amber-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Bipar / Adicionar</span>
                </button>
              </form>

              {/* Scope Toggle (Company items vs All Store items) + Category Filter Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryId('all')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold border whitespace-nowrap cursor-pointer ${
                      selectedCategoryId === 'all'
                        ? 'bg-slate-950 text-amber-400 border-slate-950'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400'
                    }`}
                  >
                    Todos ({scopedProducts.length})
                  </button>
                  {categories.map((cat) => {
                    const countInCat = scopedProducts.filter((p) => p.categoryId === cat.id).length;
                    if (countInCat === 0) return null;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border whitespace-nowrap cursor-pointer ${
                          selectedCategoryId === cat.id
                            ? 'bg-amber-500 text-slate-950 border-amber-500 font-bold'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-amber-400'
                        }`}
                      >
                        {cat.name.split(',')[0].split(' e ')[0]} ({countInCat})
                      </button>
                    );
                  })}
                </div>

                {activeCompany && (
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] shrink-0">
                    <button
                      type="button"
                      onClick={() => setCatalogScope('company')}
                      className={`px-2.5 py-1 rounded-md font-bold cursor-pointer transition-colors ${
                        catalogScope === 'company'
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Só {activeCompany.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCatalogScope('all')}
                      className={`px-2.5 py-1 rounded-md font-bold cursor-pointer transition-colors ${
                        catalogScope === 'all'
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Toda a Loja
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* POS Product Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {filteredProducts.map((product) => {
                const company = resolveCompanyFromProduct(product);
                const price = product.salePrice ?? product.price;
                const pixPrice = getPixPrice(price);
                const inTicket = ticketItems.find((i) => i.product.id === product.id);
                const isOutOfStock = product.stock <= 0;

                return (
                  <article
                    key={product.id}
                    className={`bg-white rounded-xl border p-2.5 flex flex-col justify-between transition-all ${
                      inTicket
                        ? 'border-amber-500 ring-1 ring-amber-500/50'
                        : 'border-slate-200 hover:border-amber-400'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <button
                          type="button"
                          onClick={() => openCompanyStore(company.slug)}
                          title={`Ver loja da empresa ${company.name}`}
                          className="inline-flex items-center gap-1 min-w-0 hover:underline cursor-pointer"
                        >
                          <BrandLogoSVG type={company.svgIcon} className="h-3.5 w-auto max-w-[42px] shrink-0" />
                          <span className="text-[10px] font-bold text-slate-700 truncate">
                            {company.name}
                          </span>
                        </button>
                        <span className="text-[10px] font-mono-numbers text-slate-400 shrink-0">
                          {product.sku}
                        </span>
                      </div>

                      <div className="flex gap-2 items-start">
                        <OptimizedImage
                          src={product.image}
                          alt={product.name}
                          width={120}
                          height={120}
                          quality={70}
                          categoryHint={product.categoryId}
                          className="w-12 h-12 rounded-lg border border-slate-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <h3 className="text-xs font-semibold text-slate-900 line-clamp-2 leading-snug">
                            {product.name}
                          </h3>
                          <span
                            className={`text-[10px] font-mono-numbers font-semibold block mt-0.5 ${
                              isOutOfStock ? 'text-red-600' : 'text-slate-500'
                            }`}
                          >
                            {isOutOfStock ? 'Sem estoque' : `Est: ${product.stock} ${product.unit}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-extrabold text-slate-950 font-mono-numbers block leading-none">
                          R$ {formatBRL(price)}
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-700 font-mono-numbers">
                          Pix R$ {formatBRL(pixPrice)}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() => addItemToTicket(product, 1)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
                          inTicket
                            ? 'bg-slate-950 text-amber-400 hover:bg-slate-800'
                            : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{inTicket ? `${inTicket.quantity}x` : 'Add'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Cupom de Balcão / Checkout Caixa */}
          <aside className="lg:col-span-5 xl:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-[70px]">
            <div className="bg-slate-950 text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-amber-400" />
                <span className="font-display font-bold text-sm">Cupom de Balcão (PDV)</span>
              </div>
              {ticketItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTicketItems([])}
                  className="text-[11px] text-slate-300 hover:text-amber-400 underline cursor-pointer"
                >
                  Limpar caixa
                </button>
              )}
            </div>

            <div className="p-4 space-y-3.5">
              {/* Fulfillment Mode */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => setFulfillment('pickup')}
                  className={`py-1.5 px-2 rounded-md font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    fulfillment === 'pickup'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Store className="w-3.5 h-3.5 text-amber-600" />
                  <span>Retirada Balcão</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillment('delivery')}
                  className={`py-1.5 px-2 rounded-md font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    fulfillment === 'delivery'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5 text-amber-600" />
                  <span>Entrega na Obra</span>
                </button>
              </div>

              {/* Customer Identification */}
              <div className="space-y-2 pt-1 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">Cliente / CPF-CNPJ na Nota</span>
                  <div className="flex items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setCustomerMode('balcao')}
                      className={`cursor-pointer font-semibold ${
                        customerMode === 'balcao' ? 'text-amber-700 underline' : 'text-slate-400'
                      }`}
                    >
                      Consumidor Balcão
                    </button>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={() => setCustomerMode('identificado')}
                      className={`cursor-pointer font-semibold ${
                        customerMode === 'identificado' ? 'text-amber-700 underline' : 'text-slate-400'
                      }`}
                    >
                      Identificar
                    </button>
                  </div>
                </div>

                {customerMode === 'identificado' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nome / Razão Social"
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-amber-500"
                    />
                    <input
                      type="text"
                      value={customerDoc}
                      onChange={(e) => setCustomerDoc(e.target.value)}
                      placeholder="CPF ou CNPJ"
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono-numbers focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}
              </div>

              {/* Ticket Items List */}
              <div className="border-t border-b border-slate-200 py-2 max-h-56 overflow-y-auto divide-y divide-slate-100">
                {ticketItems.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 space-y-1">
                    <Barcode className="w-7 h-7 mx-auto text-slate-300" />
                    <p className="text-xs font-semibold text-slate-600">Cupom vazio</p>
                    <p className="text-[11px]">
                      Bipe um código de barras ou clique em + Add nos produtos ao lado.
                    </p>
                  </div>
                ) : (
                  ticketItems.map((item) => {
                    const base = item.product.salePrice ?? item.product.price;
                    const volumeRate = getVolumeDiscountRate(item.quantity);
                    const unitEffective = getB2BUnitPrice(base, item.quantity);
                    const lineTotal = Math.round(unitEffective * item.quantity * 100) / 100;

                    return (
                      <div key={item.product.id} className="py-2 flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {item.product.name}
                          </p>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono-numbers">
                            <span>R$ {formatBRL(unitEffective)}/{item.product.unit}</span>
                            {volumeRate > 0 && (
                              <span className="text-amber-700 font-bold">
                                (-{Math.round(volumeRate * 100)}% atacado)
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <div className="flex items-center border border-slate-200 rounded-md bg-slate-50">
                            <button
                              type="button"
                              onClick={() => updateTicketQty(item.product.id, item.quantity - 1)}
                              className="w-6 h-6 flex items-center justify-center text-slate-700 hover:bg-white cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-bold font-mono-numbers">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateTicketQty(item.product.id, item.quantity + 1)}
                              className="w-6 h-6 flex items-center justify-center text-slate-700 hover:bg-white cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="w-16 text-right text-xs font-extrabold text-slate-950 font-mono-numbers">
                            R$ {formatBRL(lineTotal)}
                          </span>

                          <button
                            type="button"
                            onClick={() => updateTicketQty(item.product.id, 0)}
                            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label="Remover item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Manual Cashier Discount Presets */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-700">Desconto Balcão:</span>
                <div className="flex items-center gap-1">
                  {[0, 3, 5, 10].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setManualDiscountPct(pct)}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold font-mono-numbers border cursor-pointer ${
                        manualDiscountPct === pct
                          ? 'bg-slate-950 text-amber-400 border-slate-950'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-amber-400'
                      }`}
                    >
                      {pct === 0 ? 'Sem desc.' : `${pct}%`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-700 block">Forma de Pagamento</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPaymentType('pix')}
                    className={`p-2 rounded-lg border font-bold flex items-center justify-center gap-1 cursor-pointer ${
                      paymentType === 'pix'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Pix (5% OFF)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentType('credit_card')}
                    className={`p-2 rounded-lg border font-bold flex items-center justify-center gap-1 cursor-pointer ${
                      paymentType === 'credit_card'
                        ? 'bg-amber-50 border-amber-500 text-slate-950'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Crédito</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentType('debit_card')}
                    className={`p-2 rounded-lg border font-bold flex items-center justify-center gap-1 cursor-pointer ${
                      paymentType === 'debit_card'
                        ? 'bg-amber-50 border-amber-500 text-slate-950'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Débito</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentType('money')}
                    className={`p-2 rounded-lg border font-bold flex items-center justify-center gap-1 cursor-pointer ${
                      paymentType === 'money'
                        ? 'bg-amber-50 border-amber-500 text-slate-950'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <Banknote className="w-3.5 h-3.5" />
                    <span>Dinheiro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentType('faturado_pj')}
                    className={`p-2 rounded-lg border font-bold flex items-center justify-center gap-1 cursor-pointer col-span-2 sm:col-span-2 ${
                      paymentType === 'faturado_pj'
                        ? 'bg-slate-950 border-slate-950 text-amber-400'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Faturado PJ (28 dias)</span>
                  </button>
                </div>

                {/* Credit Installments */}
                {paymentType === 'credit_card' && (
                  <div className="flex items-center justify-between gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200 text-xs">
                    <span className="font-semibold text-slate-700">Parcelas:</span>
                    <select
                      value={creditInstallments}
                      onChange={(e) => setCreditInstallments(Number(e.target.value))}
                      className="px-2 py-1 rounded border border-slate-300 bg-white font-mono-numbers font-bold text-slate-900"
                    >
                      {[1, 2, 3, 4, 6, 10, 12].map((n) => (
                        <option key={n} value={n}>
                          {n}x de R$ {formatBRL(finalTotal / n)} sem juros
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Cash Change Calculator */}
                {paymentType === 'money' && (
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <label className="font-semibold text-slate-700">Valor Recebido (R$):</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={cashReceivedInput}
                        onChange={(e) => setCashReceivedInput(e.target.value)}
                        placeholder={finalTotal.toFixed(2)}
                        className="w-28 px-2.5 py-1 rounded border border-slate-300 bg-white text-right font-mono-numbers font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200">
                      <span className="text-slate-600 font-semibold">Troco ao cliente:</span>
                      <span className="font-extrabold text-emerald-700 font-mono-numbers text-sm">
                        R$ {formatBRL(cashChange)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Totals Summary */}
              <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 space-y-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Itens</span>
                  <span className="font-mono-numbers">R$ {formatBRL(ticketSubtotal)}</span>
                </div>
                {ticketVolumeDiscount > 0 && (
                  <div className="flex justify-between text-amber-700 font-semibold">
                    <span>Desconto Atacado Progressivo</span>
                    <span className="font-mono-numbers">- R$ {formatBRL(ticketVolumeDiscount)}</span>
                  </div>
                )}
                {manualDiscountAmount > 0 && (
                  <div className="flex justify-between text-amber-700 font-semibold">
                    <span>Desconto Balcão ({manualDiscountPct}%)</span>
                    <span className="font-mono-numbers">- R$ {formatBRL(manualDiscountAmount)}</span>
                  </div>
                )}
                {pixDiscountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Desconto Pix (5% OFF)</span>
                    <span className="font-mono-numbers">- R$ {formatBRL(pixDiscountAmount)}</span>
                  </div>
                )}
                {deliveryFee > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Frete Obra</span>
                    <span className="font-mono-numbers">R$ {formatBRL(deliveryFee)}</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 text-slate-950">
                  <span className="font-extrabold text-sm">Total PDV</span>
                  <span className="font-extrabold text-xl font-mono-numbers">
                    R$ {formatBRL(finalTotal)}
                  </span>
                </div>
              </div>

              {/* Finalize Sale CTA */}
              <button
                type="button"
                disabled={ticketItems.length === 0}
                onClick={handleFinalizeSale}
                className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 text-xs sm:text-sm font-black shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Finalizar Venda PDV & Emitir Cupom</span>
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* Printable Counter Receipt Modal */}
      {receiptOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <BrandLogoSVG
                  type={
                    receiptOrder.posCompanySlug
                      ? resolveCompanyBySlugOrName(receiptOrder.posCompanySlug).svgIcon
                      : 'lmstore'
                  }
                  className="h-6 w-auto max-w-[100px]"
                />
                <div>
                  <span className="text-[10px] font-bold uppercase text-amber-700 block">
                    Comprovante PDV Loja Física
                  </span>
                  <h3 className="font-display font-extrabold text-base text-slate-950">
                    Cupom #{receiptOrder.code}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Fechar comprovante"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 text-xs space-y-1">
              <p className="font-bold text-slate-900">
                Unidade: {receiptOrder.posCompanyName || 'LM Store Matriz'}
              </p>
              <p className="text-slate-600">
                Cliente: <strong className="text-slate-900">{receiptOrder.customerName}</strong>
              </p>
              <p className="text-slate-600">
                Atendimento: <strong className="text-slate-900">{receiptOrder.posCashierName || currentUser.name}</strong> ·{' '}
                {receiptOrder.status === 'entregue' ? 'Retirada imediata no balcão' : 'Entrega na obra'}
              </p>
            </div>

            <div className="border-t border-b border-dashed border-slate-300 py-2.5 space-y-1.5 text-xs">
              {receiptOrder.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="flex justify-between gap-2">
                  <span className="text-slate-800 truncate">
                    {item.quantity}x {item.productName}
                  </span>
                  <span className="font-mono-numbers font-bold text-slate-950 shrink-0">
                    R$ {formatBRL(item.total)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Forma de Pagamento</span>
                <span className="font-semibold text-slate-900">
                  {receiptOrder.posPaymentLabel || receiptOrder.paymentMethod.toUpperCase()}
                </span>
              </div>
              {receiptOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Descontos Aplicados</span>
                  <span className="font-mono-numbers font-bold">
                    - R$ {formatBRL(receiptOrder.discount)}
                  </span>
                </div>
              )}
              {receiptOrder.posAmountReceived !== undefined && (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>Valor Recebido</span>
                    <span className="font-mono-numbers">
                      R$ {formatBRL(receiptOrder.posAmountReceived)}
                    </span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Troco Devolvido</span>
                    <span className="font-mono-numbers">
                      R$ {formatBRL(receiptOrder.posChange || 0)}
                    </span>
                  </div>
                </>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 text-sm font-extrabold text-slate-950">
                <span>TOTAL PAGO</span>
                <span className="font-mono-numbers text-lg">R$ {formatBRL(receiptOrder.total)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Cupom</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setReceiptOrder(null);
                  scannerRef.current?.focus();
                }}
                className="flex-1 py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black cursor-pointer"
              >
                Nova Venda PDV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
