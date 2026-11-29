import React, { useState } from 'react';
import {
  Layers,
  Plus,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  TrendingDown,
  Building,
  Search,
  Filter,
  X,
  FileText,
  Trash2,
  BellRing,
  PackagePlus
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { OptimizedImage } from '../OptimizedImage';

export const StockManagementView: React.FC = () => {
  const { products, addInventoryLot, deleteInventoryLot, openReportModal, showToast, stockAlerts } = useApp();

  const [searchFilter, setSearchFilter] = useState('');
  const [selectedProductForLot, setSelectedProductForLot] = useState<Product | null>(null);
  const [manageLotsProductId, setManageLotsProductId] = useState<string | null>(null);
  const [deleteLotTarget, setDeleteLotTarget] = useState<{ productId: string; lotId: string; lotNumber: string } | null>(null);
  const manageLotsProduct = products.find((p) => p.id === manageLotsProductId) || null;

  // New lot intake modal form
  const [lotNumber, setLotNumber] = useState(`LT-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
  const [lotQuantity, setLotQuantity] = useState(25);
  const [lotUnitCost, setLotUnitCost] = useState(6.50);
  const [lotExpiration, setLotExpiration] = useState('2026-11-15');
  const [lotSupplier, setLotSupplier] = useState('Votorantim / Fornecedor Homologado');

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    p.categoryName.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const handleOpenLotModal = (product: Product) => {
    setSelectedProductForLot(product);
    setLotNumber(`LT-${new Date().getFullYear()}-${product.sku.slice(0, 4)}-${Math.floor(10 + Math.random() * 90)}`);
  };

  const handleSaveLot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductForLot) return;

    addInventoryLot(selectedProductForLot.id, {
      lotNumber,
      quantity: Number(lotQuantity),
      unitCost: Number(lotUnitCost),
      expirationDate: lotExpiration,
      supplier: lotSupplier,
    });

    setSelectedProductForLot(null);
  };

  const handleConfirmDeleteLot = () => {
    if (deleteLotTarget) {
      deleteInventoryLot(deleteLotTarget.productId, deleteLotTarget.lotId);
      setDeleteLotTarget(null);
    }
  };

  const handleExportStockPdf = () => {
    const totalPhysicalUnits = products.reduce((sum, p) => sum + p.stock, 0);
    const criticalCount = products.filter(p => p.stock <= p.minStock).length;

    openReportModal(
      'Relatório de Posição de Estoque & Validades FEFO',
      'Inventário físico auditado, saldos por SKU e monitoramento de lotes perecíveis.',
      'stock',
      {
        metrics: [
          { label: 'Unidades Físicas', value: `${totalPhysicalUnits} un` },
          { label: 'SKUs Cadastrados', value: `${products.length} itens` },
          { label: 'Abaixo do Mínimo', value: `${criticalCount} SKUs` },
          { label: 'Acurácia FEFO', value: '99.8%' },
        ],
        headers: ['SKU', 'Produto', 'Saldo', 'Lote Ativo', 'Validade', 'Fornecedor'],
        items: products.map((p) => [
          p.sku,
          p.name,
          `${p.stock} ${p.unit}`,
          p.lots[0]?.lotNumber || 'LT-01',
          p.lots[0]?.expirationDate || 'N/A',
          p.lots[0]?.supplier || p.producer,
        ]),
        summary: 'Todos os lotes de cimento, argamassas, pisos e materiais estruturais foram conferidos no recebimento do almoxarifado LM Store. Não há lotes vencidos ou avariados presentes no pátio.',
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
            Gestão de Estoque & Almoxarifado LM Store
          </span>
          <h1 className="font-display font-extrabold text-2xl text-slate-900 mt-0.5">
            Controle de Saldo & Lotes de Materiais
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitoramento de paletes, sacaria, validades de cimentos/tintas e alertas automáticos de reposição.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar material, SKU ou depto..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-amber-500"
            />
          </div>
          <button
            type="button"
            onClick={handleExportStockPdf}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-amber-400" />
            <span>Relatório FEFO (PDF)</span>
          </button>
        </div>
      </div>

      {/* Products & Lots Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
          <span className="font-bold text-slate-900">
            Estoque Físico de Materiais ({filteredProducts.length} itens)
          </span>
          <span className="text-slate-500 text-[11px]">
            Clique em "Receber Lote" para dar entrada de carga
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-100">
            <thead className="bg-slate-50/60 text-slate-500 uppercase text-[10px] font-bold">
              <tr>
                <th className="py-3 px-4">Material & Departamento</th>
                <th className="py-3 px-4">Saldo Atual</th>
                <th className="py-3 px-4">Status do Estoque</th>
                <th className="py-3 px-4">Lote Ativo</th>
                <th className="py-3 px-4">Validade / Garantia</th>
                <th className="py-3 px-4">Fabricante / Fornecedor</th>
                <th className="py-3 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredProducts.map((p) => {
                const activeLot = p.lots[0];
                const isCritical = p.stock <= p.minStock;
                const isExcess = p.stock >= p.maxStock;
                const pendingAlertsCount = stockAlerts.filter(
                  (a) => a.productId === p.id && !a.notified
                ).length;

                return (
                  <tr key={p.id} className="hover:bg-stone-50/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <OptimizedImage
                          src={p.image}
                          alt={p.name}
                          width={96}
                          height={96}
                          quality={72}
                          categoryHint={p.categoryId}
                          className="w-10 h-10 rounded-lg shrink-0"
                        />
                        <div>
                          <p className="font-bold text-stone-900">{p.name}</p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] text-stone-400">
                              {p.categoryName} · SKU: {p.sku}
                            </span>
                            {pendingAlertsCount > 0 && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold">
                                <BellRing className="w-2.5 h-2.5 text-amber-700" />
                                {pendingAlertsCount} aguardando aviso
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 font-mono-numbers font-bold text-stone-900">
                      {p.stock} {p.unit}
                    </td>

                    <td className="py-3 px-4">
                      {p.stock <= 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">
                          Esgotado (0 {p.unit})
                        </span>
                      ) : isCritical ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
                          Abaixo do Mín ({p.minStock})
                        </span>
                      ) : isExcess ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          Excesso (&gt; {p.maxStock})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                          Saldo Ideal
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 font-mono text-[11px] text-slate-700 font-semibold">
                      {activeLot?.lotNumber || 'SEM LOTE'}
                    </td>

                    <td className="py-3 px-4 text-slate-600 font-mono-numbers">
                      {activeLot ? (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {activeLot.expirationDate}
                        </span>
                      ) : (
                        'N/A'
                      )}
                    </td>

                    <td className="py-3 px-4 text-slate-600 truncate max-w-[150px]">
                      {activeLot?.supplier || p.producer}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {p.stock <= 0 && (
                          <button
                            onClick={() =>
                              addInventoryLot(p.id, {
                                lotNumber: `LT-${new Date().getFullYear()}-REP-${Math.floor(10 + Math.random() * 89)}`,
                                quantity: 20,
                                unitCost: Math.round((p.salePrice ?? p.price) * 0.65 * 100) / 100,
                                expirationDate: '2027-06-30',
                                supplier: p.brand || p.producer || 'Fornecedor Homologado',
                              })
                            }
                            className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-amber-400 font-bold rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                            title="Repor +20 unidades e disparar avisos Push/E-mail automáticos"
                          >
                            <PackagePlus className="w-3.5 h-3.5" />
                            <span>Repor +20</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setManageLotsProductId(p.id)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                          title="Visualizar ou remover lotes FEFO deste material"
                        >
                          <Layers className="w-3.5 h-3.5 text-slate-600" />
                          <span>Lotes ({p.lots.length})</span>
                        </button>
                        <button
                          onClick={() => handleOpenLotModal(p)}
                          className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Receber Lote</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Lot Modal */}
      {selectedProductForLot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-2xl border border-slate-200 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] text-amber-700 uppercase font-bold tracking-wider">
                  Entrada de Mercadoria LM Store
                </span>
                <h3 className="font-display font-bold text-base text-slate-900">
                  {selectedProductForLot.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedProductForLot(null)}
                className="p-1 text-stone-400 hover:text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveLot} className="py-4 space-y-3 text-xs">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Número do Lote</label>
                <input
                  type="text"
                  required
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-semibold mb-1">Quantidade Recebida ({selectedProductForLot.unit})</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={lotQuantity}
                    onChange={(e) => setLotQuantity(Number(e.target.value))}
                    className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg font-mono-numbers"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-semibold mb-1">Custo Unitário (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    required
                    value={lotUnitCost}
                    onChange={(e) => setLotUnitCost(Number(e.target.value))}
                    className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg font-mono-numbers"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Data de Validade (Regra FEFO)</label>
                <input
                  type="date"
                  required
                  value={lotExpiration}
                  onChange={(e) => setLotExpiration(e.target.value)}
                  className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Fornecedor / Cooperativa</label>
                <input
                  type="text"
                  required
                  value={lotSupplier}
                  onChange={(e) => setLotSupplier(e.target.value)}
                  className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-stone-100 flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedProductForLot(null)}
                  className="flex-1 py-2 bg-stone-100 text-stone-700 font-semibold rounded-xl text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-lg text-xs shadow-xs transition-colors cursor-pointer"
                >
                  Confirmar Entrada no Estoque
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Manage Product Lots Modal */}
      {manageLotsProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl border border-slate-200 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] text-amber-700 uppercase font-bold tracking-wider">
                  Rastreabilidade de Lotes FEFO
                </span>
                <h3 className="font-display font-bold text-base text-slate-900">
                  {manageLotsProduct.name}
                </h3>
              </div>
              <button
                onClick={() => setManageLotsProductId(null)}
                className="p-1 text-stone-400 hover:text-stone-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-2.5 max-h-[60vh] overflow-y-auto text-xs">
              {manageLotsProduct.lots.length === 0 ? (
                <div className="py-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
                  Nenhum lote ativo em estoque. Use &ldquo;Receber Lote&rdquo; para dar entrada.
                </div>
              ) : (
                manageLotsProduct.lots.map((lot) => (
                  <div
                    key={lot.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-mono font-bold text-slate-900">{lot.lotNumber}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Saldo: <strong className="text-slate-800">{lot.quantity} {manageLotsProduct.unit}</strong> · Validade: {lot.expirationDate}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Fornecedor: {lot.supplier} · Custo: R$ {lot.unitCost.toFixed(2).replace('.', ',')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteLotTarget({
                          productId: manageLotsProduct.id,
                          lotId: lot.id,
                          lotNumber: lot.lotNumber,
                        })
                      }
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Dar baixa / remover lote"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
              <button
                type="button"
                onClick={() => {
                  const prod = manageLotsProduct;
                  setManageLotsProductId(null);
                  handleOpenLotModal(prod);
                }}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Novo Lote</span>
              </button>
              <button
                type="button"
                onClick={() => setManageLotsProductId(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Lot Modal */}
      {deleteLotTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 text-center space-y-4">
            <div className="w-10 h-10 rounded-full bg-red-100 text-red-700 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-base text-slate-900">
                Remover Lote {deleteLotTarget.lotNumber}?
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                O saldo físico vinculado a este lote será deduzido do estoque do produto.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDeleteLotTarget(null)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteLot}
                className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Confirmar Baixa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
