import React, { useState } from 'react';
import {
  ListChecks,
  Plus,
  Trash2,
  ShoppingCart,
  Sparkles,
  Minus,
  AlertTriangle,
  HardHat
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { OptimizedImage } from './OptimizedImage';

export const ShoppingListsView: React.FC = () => {
  const {
    shoppingLists,
    createShoppingList,
    deleteShoppingList,
    addItemToShoppingList,
    removeItemFromShoppingList,
    addListToCart,
    products,
  } = useApp();

  const [activeListId, setActiveListId] = useState<string>(shoppingLists[0]?.id || '');
  const [newListTitle, setNewListTitle] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deleteConfirmList, setDeleteConfirmList] = useState<{ id: string; title: string } | null>(null);

  const activeList = shoppingLists.find((l) => l.id === activeListId) || shoppingLists[0];

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;
    const created = createShoppingList(newListTitle.trim());
    setActiveListId(created.id);
    setNewListTitle('');
    setShowCreateModal(false);
  };

  // Recommended construction materials in stock
  const recommendedProducts: Product[] = products
    .filter((p) => p.stock > 0 && (p.isPromo || p.rating >= 4.9))
    .slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <span className="text-xs font-bold text-amber-700 uppercase tracking-wider flex items-center gap-1.5">
            <HardHat className="w-3.5 h-3.5 text-amber-600" />
            Planejamento & Orçamento de Obra
          </span>
          <h1 className="font-display font-extrabold text-2xl text-slate-900 mt-0.5">
            Minhas Listas de Materiais
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Organize insumos por etapa da construção (fundação, hidráulica, elétrica ou acabamento) e envie tudo ao carrinho com um clique.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-extrabold shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Lista da Obra</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Lists selector */}
        <div className="space-y-3">
          <h3 className="font-display font-bold text-sm text-slate-900 px-1">
            Suas Listas ({shoppingLists.length})
          </h3>

          <div className="space-y-2">
            {shoppingLists.map((list) => {
              const isActive = list.id === activeList?.id;
              const validCount = list.items.filter((it) => products.some((p) => p.id === it.productId)).length;

              return (
                <div
                  key={list.id}
                  onClick={() => setActiveListId(list.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                    isActive
                      ? 'bg-amber-50/80 border-amber-400 shadow-xs'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 font-bold text-xs"
                      style={{ backgroundColor: list.color || '#0f172a' }}
                    >
                      <ListChecks className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                        {list.title}
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        {validCount} {validCount === 1 ? 'material salvo' : 'materiais salvos'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteConfirmList({ id: list.id, title: list.title });
                    }}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                    title="Excluir lista"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Quick Stats Box */}
          <div className="p-4 bg-slate-950 text-white rounded-2xl border border-slate-800 text-xs space-y-2">
            <span className="font-bold text-amber-400 block">Dica LM Store</span>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              Listas salvas atualizam preços e estoque em tempo real conforme lotes disponíveis no CD e ofertas vigentes da semana.
            </p>
          </div>
        </div>

        {/* Center / Right Column: Active list contents */}
        <div className="lg:col-span-2 space-y-6">
          {activeList ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
              {/* Active List Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="font-display font-bold text-lg text-slate-900">
                    {activeList.title}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Criada em {activeList.createdAt} · Atualizada em {activeList.updatedAt}
                  </p>
                </div>

                {activeList.items.some((it) => products.some((p) => p.id === it.productId)) && (
                  <button
                    onClick={() => addListToCart(activeList.id)}
                    className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Adicionar Lista Inteira ao Carrinho</span>
                  </button>
                )}
              </div>

              {/* Items in active list */}
              {activeList.items.some((it) => products.some((p) => p.id === it.productId)) ? (
                <div className="divide-y divide-slate-100">
                  {activeList.items.map((item) => {
                    const prod = products.find((p) => p.id === item.productId);
                    if (!prod) return null;
                    const price = prod.salePrice ?? prod.price;

                    return (
                      <div key={item.productId} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <OptimizedImage
                            src={prod.image}
                            alt={prod.name}
                            width={112}
                            height={112}
                            quality={72}
                            categoryHint={prod.categoryId}
                            className="w-12 h-12 rounded-xl shrink-0 border border-slate-200"
                          />
                          <div className="truncate">
                            <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wider block">
                              {prod.brand || prod.producer}
                            </span>
                            <h4 className="text-xs font-semibold text-slate-900 truncate">
                              {prod.name}
                            </h4>
                            <span className="text-[11px] text-slate-500 font-mono-numbers">
                              R$ {price.toFixed(2).replace('.', ',')} /{prod.unit}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50 text-xs">
                            <button
                              onClick={() => {
                                if (item.quantity <= 1) {
                                  removeItemFromShoppingList(activeList.id, item.productId);
                                } else {
                                  addItemToShoppingList(activeList.id, item.productId, -1);
                                }
                              }}
                              className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
                              aria-label="Diminuir quantidade"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center font-bold font-mono-numbers">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => addItemToShoppingList(activeList.id, item.productId, 1)}
                              className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
                              aria-label="Aumentar quantidade"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="font-extrabold text-xs font-mono-numbers text-slate-900 min-w-[70px] text-right">
                            R$ {(price * item.quantity).toFixed(2).replace('.', ',')}
                          </span>

                          <button
                            onClick={() => removeItemFromShoppingList(activeList.id, item.productId)}
                            className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                            title="Remover da lista"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 text-center text-slate-400 text-xs space-y-2">
                  <ListChecks className="w-10 h-10 mx-auto text-slate-300" />
                  <p className="font-semibold text-slate-700">Esta lista está vazia</p>
                  <p>Adicione materiais recomendados abaixo ou adicione direto da página do produto.</p>
                </div>
              )}

              {/* Recommended construction materials */}
              <div className="pt-6 border-t border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>Materiais Recomendados para sua Obra</span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">Ofertas & Mais Vendidos</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {recommendedProducts.map((prod) => (
                    <div
                      key={prod.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <OptimizedImage
                          src={prod.image}
                          alt={prod.name}
                          width={96}
                          height={96}
                          quality={72}
                          categoryHint={prod.categoryId}
                          className="w-10 h-10 rounded-lg shrink-0 border border-slate-200"
                        />
                        <div className="truncate">
                          <p className="text-xs font-semibold text-slate-900 truncate">{prod.name}</p>
                          <span className="text-[11px] font-mono-numbers text-slate-600 font-bold">
                            R$ {(prod.salePrice ?? prod.price).toFixed(2).replace('.', ',')} /{prod.unit}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => addItemToShoppingList(activeList.id, prod.id, 1)}
                        className="px-2.5 py-1.5 bg-white hover:bg-amber-50 text-slate-900 border border-slate-200 hover:border-amber-400 rounded-lg text-xs font-bold shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Adicionar a esta lista"
                      >
                        <Plus className="w-3 h-3 text-amber-600" />
                        <span>Adicionar</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-8 rounded-3xl text-center border border-slate-200">
              <p className="text-xs text-slate-500">Crie sua primeira lista de materiais para começar.</p>
            </div>
          )}
        </div>
      </div>

      {/* Create List Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="font-display font-bold text-base text-slate-900">
              Nova Lista de Materiais
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Dê um nome para organizar os insumos da sua obra por ambiente ou etapa.
            </p>

            <form onSubmit={handleCreateList} className="mt-4 space-y-3">
              <input
                type="text"
                required
                autoFocus
                placeholder="Ex: Elétrica da Cozinha, Reboco Área Externa..."
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
              />

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  Criar Lista
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete List Confirmation Modal */}
      {deleteConfirmList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 text-center space-y-4">
            <div className="w-11 h-11 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-base text-slate-900">
                Excluir "{deleteConfirmList.title}"?
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Os materiais salvos nesta lista serão removidos permanentemente.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmList(null)}
                className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteShoppingList(deleteConfirmList.id);
                  setDeleteConfirmList(null);
                }}
                className="py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Excluir Lista
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

