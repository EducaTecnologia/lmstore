import React, { useState } from 'react';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Tag,
  Truck,
  Check,
  X,
  ChevronLeft,
  Award,
  MapPin,
  QrCode
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OptimizedImage } from './OptimizedImage';
import {
  formatBRL,
  getB2BUnitPrice,
  getDynamicInstallments,
  getLoyaltyTier,
  getVolumeDiscountRate,
} from '../utils/pricing';
import { FREE_SHIPPING_THRESHOLD, formatCep, isValidCep } from '../utils/shipping';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    cartSubtotal,
    cartVolumeDiscount,
    cartDiscount,
    cartDeliveryFee,
    cartTotal,
    cartPixDiscount,
    cartPixTotal,
    shippingCep,
    setShippingCep,
    selectedShippingMethod,
    setSelectedShippingMethod,
    shippingQuote,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    setActiveView,
    setSelectedCategorySlug,
    isLoggedIn,
    setPostLoginRedirect,
    showToast,
    redeemedCoupons,
    loyaltyPoints,
    loyaltyRewardsCatalog,
    redeemLoyaltyReward,
    currentUser,
    t
  } = useApp();

  const [showLoyaltyRedeem, setShowLoyaltyRedeem] = useState(false);
  const tierInfo = getLoyaltyTier(loyaltyPoints);

  const [couponCode, setCouponCode] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [cepDraft, setCepDraft] = useState(shippingCep || '01451-000');

  const freeShippingThreshold = FREE_SHIPPING_THRESHOLD;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);
  const freeShippingPercent = Math.min(100, Math.round((cartSubtotal / freeShippingThreshold) * 100));
  const { maxInterestFree, bestInstallmentValue } = getDynamicInstallments(cartTotal);

  const handleApplyCep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidCep(cepDraft)) {
      showToast('Informe um CEP válido com 8 dígitos.', 'warning');
      return;
    }
    const formatted = formatCep(cepDraft);
    setCepDraft(formatted);
    setShippingCep(formatted);
    showToast(`Frete recalculado para o CEP ${formatted}!`, 'success');
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode) return;
    const res = applyCoupon(couponCode);
    setCouponFeedback(res.message);
    if (res.success) {
      setCouponCode('');
    }
  };

  const handleProceedToCheckout = () => {
    if (!isLoggedIn) {
      showToast('Faça login ou crie sua conta para continuar sua compra e ter acesso aos dados e histórico.', 'info');
      setPostLoginRedirect('checkout');
      setActiveView('login');
      return;
    }
    setActiveView('checkout');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-1 sm:gap-4 pb-4 border-b border-stone-200">
        <button
          onClick={() => setActiveView('ecommerce')}
          className="inline-flex items-center gap-1 text-xs sm:text-sm text-stone-600 hover:text-amber-600 font-medium cursor-pointer transition-colors shrink-0"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Continuar Comprando</span>
          <span className="sm:hidden">Voltar</span>
        </button>

        <h1 className="font-display font-extrabold text-base sm:text-2xl text-stone-900 text-center flex-1 whitespace-nowrap px-1">
          Meu Carrinho de Compras
        </h1>

        <div className="shrink-0 text-right min-w-[50px] sm:w-28">
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs sm:text-sm text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
            >
              Esvaziar
            </button>
          )}
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="py-16 text-center max-w-sm mx-auto">
          <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4 border border-amber-200">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h2 className="font-display font-bold text-lg text-stone-900">
            Seu carrinho está vazio
          </h2>
          <p className="text-xs text-stone-500 mt-1 leading-relaxed">
            Adicione cimentos, aços, tintas, pisos e ferramentas para iniciar sua compra.
          </p>
          <button
            onClick={() => {
              setSelectedCategorySlug('estrutura-alvenaria');
              setActiveView('category');
            }}
            className="mt-6 px-6 py-3 rounded-full bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-md shadow-amber-500/20 transition-all cursor-pointer active:scale-95"
          >
            Explorar Materiais de Construção
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Items List (Left Column) */}
          <div className="lg:col-span-8 space-y-4">
            {/* Free Shipping Progress Banner */}
            <div className="p-4 bg-amber-50/70 border border-amber-200/90 rounded-2xl">
              <div className="flex items-center justify-between text-xs sm:text-sm text-slate-900 font-medium mb-2">
                <span className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-amber-600 shrink-0" />
                  {remainingForFreeShipping > 0
                    ? `Falta apenas R$ ${formatBRL(remainingForFreeShipping)} para FRETE GRÁTIS na Grande SP!`
                    : shippingQuote.isGrandeSp
                    ? 'Parabéns! Você ganhou Frete Grátis na entrega padrão para sua região!'
                    : 'Você atingiu o valor mínimo! Confira a tarifa reduzida para seu CEP abaixo.'}
                </span>
                <span className="font-mono-numbers font-semibold text-amber-900">{freeShippingPercent}%</span>
              </div>
              <div className="w-full h-2 bg-amber-200/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-500"
                  style={{ width: `${freeShippingPercent}%` }}
                />
              </div>
            </div>

            {/* Cart Items Cards */}
            <div className="space-y-3">
              {cart.map((item) => {
                const currentPrice = item.product.salePrice ?? item.product.price;
                const volumeRate = getVolumeDiscountRate(item.quantity);
                const b2bUnitPrice = getB2BUnitPrice(currentPrice, item.quantity);
                const itemTotal = b2bUnitPrice * item.quantity;

                return (
                  <div
                    key={item.product.id}
                    className="p-4 sm:p-5 bg-white rounded-2xl border border-stone-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      {/* Thumbnail */}
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-stone-100 shrink-0 border border-stone-100">
                        <OptimizedImage
                          src={item.product.image}
                          alt={item.product.name}
                          width={180}
                          height={180}
                          quality={75}
                          categoryHint={item.product.categoryId}
                          className="w-full h-full"
                          imgClassName="w-full h-full object-cover object-center"
                        />
                      </div>

                      {/* Details */}
                      <div className="min-w-0">
                        <span className="text-[10px] sm:text-[11px] text-amber-700 font-bold uppercase tracking-wider block">
                          {item.product.brand || item.product.producer}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-stone-900 truncate">
                          {item.product.name}
                        </h4>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 mt-0.5">
                          <span>{item.product.weightValue} ·</span>
                          {volumeRate > 0 ? (
                            <>
                              <span className="line-through text-stone-400 font-mono-numbers">
                                R$ {formatBRL(currentPrice)}
                              </span>
                              <span className="font-bold text-emerald-700 font-mono-numbers">
                                R$ {formatBRL(b2bUnitPrice)}/{item.product.unit}
                              </span>
                              <span className="text-[10px] font-extrabold bg-slate-950 text-amber-400 px-1.5 py-0.5 rounded">
                                Atacado -{Math.round(volumeRate * 100)}%
                              </span>
                            </>
                          ) : (
                            <span className="font-mono-numbers">
                              R$ {formatBRL(currentPrice)} /{item.product.unit}
                            </span>
                          )}
                        </div>
                        {volumeRate === 0 && item.quantity >= 3 && item.product.stock >= 5 && (
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.product.id, 5)}
                            className="mt-1 text-[10px] font-bold text-amber-700 hover:text-amber-800 underline cursor-pointer"
                          >
                            + Adicione {5 - item.quantity} para ganhar 3% OFF Atacado
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Stepper + Item Total + Trash */}
                    <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-stone-200 rounded-xl px-2 py-1 bg-stone-50/70">
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                          className="w-6 h-6 flex items-center justify-center text-stone-500 hover:text-stone-900 transition-colors"
                          aria-label="Diminuir"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs sm:text-sm font-semibold text-stone-800 font-mono-numbers">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                          className="w-6 h-6 flex items-center justify-center text-stone-500 hover:text-stone-900 transition-colors"
                          aria-label="Aumentar"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Total Price and Remove */}
                      <div className="flex flex-col items-end min-w-[80px]">
                        <span className="font-bold text-sm sm:text-base text-stone-900 font-mono-numbers">
                          R$ {formatBRL(itemTotal)}
                        </span>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-stone-300 hover:text-red-600 transition-colors mt-1 p-0.5 cursor-pointer"
                          title="Remover produto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order Summary (Right Column) */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm p-5 sm:p-6 sticky top-24">
              <h3 className="font-display font-bold text-base sm:text-lg text-stone-900 pb-4 border-b border-stone-100">
                Resumo do Pedido
              </h3>

              {/* Coupon Field */}
              <div className="mt-4 pb-4 border-b border-stone-100">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Cupom de desconto"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs uppercase placeholder:normal-case placeholder:text-stone-400 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Aplicar
                  </button>
                </form>

                {couponFeedback && (
                  <p className="mt-2 text-xs text-stone-500">{couponFeedback}</p>
                )}

                {appliedCoupon && (
                  <div className="mt-2.5 flex items-center justify-between text-xs text-amber-900 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Check className="w-3.5 h-3.5 text-amber-600" />
                      Cupom ativo: {appliedCoupon}
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-stone-400 hover:text-stone-600 p-0.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Clickable Loyalty & Available Coupons Strip */}
                {(redeemedCoupons.length > 0 || (currentUser.coupons && currentUser.coupons.length > 0)) && (
                  <div className="mt-3 space-y-1.5">
                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
                      <Award className="w-3 h-3 text-amber-600" />
                      Seus Cupons & Resgates Fidelidade LM:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        ...redeemedCoupons,
                        ...(currentUser.coupons || []).filter(
                          (uc) => !redeemedCoupons.some((rc) => rc.code === uc.code)
                        ),
                      ].map((c) => {
                        const isActive = appliedCoupon === c.code;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              const res = applyCoupon(c.code);
                              setCouponFeedback(res.message);
                            }}
                            className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-slate-950 text-amber-400 border-slate-950'
                                : 'bg-stone-50 hover:bg-amber-50 text-stone-800 border-stone-200 hover:border-amber-300'
                            }`}
                            title={c.description}
                          >
                            {c.code}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                {/* Inline Loyalty Quick-Redeem Panel */}
                <div className="mt-3 pt-3 border-t border-stone-100 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-stone-800 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-600" />
                      <span>Saldo Fidelidade ({tierInfo.tierName}):</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowLoyaltyRedeem((v) => !v)}
                      className="font-extrabold text-amber-700 hover:text-amber-800 underline cursor-pointer font-mono-numbers"
                    >
                      {loyaltyPoints.toLocaleString('pt-BR')} pts · {showLoyaltyRedeem ? 'Ocultar' : 'Resgatar'}
                    </button>
                  </div>

                  {showLoyaltyRedeem && (
                    <div className="space-y-1.5 bg-stone-50 p-2 rounded-xl border border-stone-200">
                      {loyaltyRewardsCatalog.map((rew) => {
                        const canRedeem = loyaltyPoints >= rew.pointsCost;
                        return (
                          <div
                            key={rew.id}
                            className="flex items-center justify-between gap-2 text-[10px] bg-white p-2 rounded-lg border border-stone-200"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-stone-900 block truncate">{rew.title}</span>
                              <span className="text-stone-500 font-mono-numbers">
                                {rew.pointsCost} pts · mín. R$ {rew.minOrder}
                              </span>
                            </div>
                            <button
                              type="button"
                              disabled={!canRedeem}
                              onClick={() => {
                                const res = redeemLoyaltyReward(rew.id);
                                if (res.success && res.coupon) {
                                  const applyRes = applyCoupon(res.coupon.code);
                                  setCouponFeedback(applyRes.message);
                                  setShowLoyaltyRedeem(false);
                                }
                              }}
                              className={`px-2.5 py-1 rounded-md font-extrabold shrink-0 cursor-pointer ${
                                canRedeem
                                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                  : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                              }`}
                            >
                              {canRedeem ? 'Trocar e Aplicar' : 'Insuficiente'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Inline CEP Shipping Estimator */}
              <div className="mt-4 pb-4 border-b border-stone-100 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-stone-800 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-600" />
                    <span>Calcular Frete na Obra</span>
                  </span>
                  <span className="text-[11px] font-semibold text-amber-800">
                    {shippingQuote.regionName}
                  </span>
                </div>

                <form onSubmit={handleApplyCep} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="00000-000"
                    value={cepDraft}
                    onChange={(e) => setCepDraft(formatCep(e.target.value))}
                    className="flex-1 px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-semibold text-stone-800 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    Calcular
                  </button>
                </form>

                <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setSelectedShippingMethod('standard')}
                    className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                      selectedShippingMethod === 'standard'
                        ? 'border-amber-500 bg-amber-50 text-slate-950 font-bold'
                        : 'border-stone-200 bg-stone-50 text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    <span className="block truncate">Canteiro</span>
                    <span className="font-mono-numbers font-extrabold block mt-0.5">
                      {shippingQuote.standardFee === 0 ? 'Grátis' : `R$ ${formatBRL(shippingQuote.standardFee)}`}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={!shippingQuote.expressAvailable}
                    onClick={() => setSelectedShippingMethod('express')}
                    className={`p-2 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      selectedShippingMethod === 'express'
                        ? 'border-amber-500 bg-amber-50 text-slate-950 font-bold'
                        : 'border-stone-200 bg-stone-50 text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    <span className="block truncate">Expressa</span>
                    <span className="font-mono-numbers font-extrabold block mt-0.5">
                      {shippingQuote.expressAvailable
                        ? `R$ ${formatBRL(shippingQuote.options.find((o) => o.id === 'express')?.fee || 39.9)}`
                        : 'Indisponível'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedShippingMethod('pickup')}
                    className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                      selectedShippingMethod === 'pickup'
                        ? 'border-amber-500 bg-amber-50 text-slate-950 font-bold'
                        : 'border-stone-200 bg-stone-50 text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    <span className="block truncate">Retira CD 2h</span>
                    <span className="font-mono-numbers font-extrabold text-emerald-700 block mt-0.5">
                      Grátis
                    </span>
                  </button>
                </div>
              </div>

              {/* Price Details */}
              <div className="mt-4 space-y-2.5 text-xs sm:text-sm">
                <div className="flex items-center justify-between text-stone-600">
                  <span>Subtotal de produtos</span>
                  <span className="font-mono-numbers text-stone-800">R$ {formatBRL(cartSubtotal)}</span>
                </div>

                {cartVolumeDiscount > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 font-semibold">
                    <span>Desconto Atacado B2B</span>
                    <span className="font-mono-numbers">- R$ {formatBRL(cartVolumeDiscount)}</span>
                  </div>
                )}

                {cartDiscount > 0 && (
                  <div className="flex items-center justify-between text-amber-600 font-medium">
                    <span>Desconto de cupom</span>
                    <span className="font-mono-numbers">- R$ {formatBRL(cartDiscount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-stone-600">
                  <span>
                    Frete ({selectedShippingMethod === 'pickup' ? 'Retira CD' : shippingQuote.cep})
                  </span>
                  <span className="font-mono-numbers text-stone-800">
                    {cartDeliveryFee === 0 ? (
                      <strong className="text-emerald-700 font-bold uppercase text-[11px]">Grátis</strong>
                    ) : (
                      `R$ ${formatBRL(cartDeliveryFee)}`
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-amber-800 bg-amber-50/70 border border-amber-200/80 px-2.5 py-1.5 rounded-lg font-semibold">
                  <span className="flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    Fidelidade LM ({tierInfo.pointsMultiplier}x):
                  </span>
                  <span className="font-mono-numbers font-extrabold">
                    +{Math.max(10, Math.round((cartTotal / 10) * tierInfo.pointsMultiplier))} pts
                  </span>
                </div>

                <div className="pt-4 border-t border-stone-200 flex items-baseline justify-between">
                  <div>
                    <span className="text-sm sm:text-base font-bold text-stone-900 block">Total no Cartão</span>
                    <span className="text-[11px] text-stone-500">
                      {maxInterestFree > 1
                        ? `Em até ${maxInterestFree}x de R$ ${formatBRL(bestInstallmentValue)} sem juros`
                        : 'Em 1x sem juros no cartão'}
                    </span>
                  </div>
                  <span className="text-xl sm:text-2xl font-extrabold text-stone-950 font-mono-numbers">
                    R$ {formatBRL(cartTotal)}
                  </span>
                </div>

                {/* Real Pix 5% OFF Highlight Box */}
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <QrCode className="w-4 h-4 text-emerald-700 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-extrabold text-emerald-900 block">
                        À vista no Pix (5% OFF)
                      </span>
                      <span className="text-[10px] text-emerald-700 font-medium block">
                        Economize R$ {formatBRL(cartPixDiscount)} no fechamento
                      </span>
                    </div>
                  </div>
                  <span className="text-base font-black text-emerald-800 font-mono-numbers shrink-0">
                    R$ {formatBRL(cartPixTotal)}
                  </span>
                </div>
              </div>

              {/* Checkout CTA */}
              <button
                onClick={handleProceedToCheckout}
                className="mt-6 w-full py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
              >
                <span>Finalizar Compra</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-stone-400">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Ambiente Seguro SSL 256-bit</span>
              </div>

            </div>
          </div>

        </div>
      )}
    </div>
  );
};
