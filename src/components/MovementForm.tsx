/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowDownLeft, Scan, Search, CornerDownRight, Check, AlertTriangle, User, MessageSquare } from 'lucide-react';
import { Product, Movement } from '../types';
import { MOVEMENT_REASONS } from '../data/mockData';

interface MovementFormProps {
  products: Product[];
  onAddMovement: (mov: Omit<Movement, 'id' | 'date'>) => void;
  onOpenScan: (onScanSuccess: (barcode: string) => void) => void;
}

export default function MovementForm({ products, onAddMovement, onOpenScan }: MovementFormProps) {
  // Core parameters
  const [movementType, setMovementType] = useState<'entrada' | 'saida'>('entrada');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [qty, setQty] = useState<number | ''>('');
  const [operator, setOperator] = useState<string>('Nícolas Pão');
  const [reason, setReason] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Search autocomplete helper
  const [prodSearch, setProdSearch] = useState<string>('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Status message controls
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Fetch the selected product details
  const selectedProduct = products.find(p => p.id === selectedProductId);

  // Pre-select first reason based on type
  useEffect(() => {
    const reasons = MOVEMENT_REASONS[movementType];
    if (reasons && reasons.length > 0) {
      setReason(reasons[0]);
    }
  }, [movementType]);

  // If search matches. Let user select
  const filteredSearchList = products.filter(p => 
    p.name.toLowerCase().includes(prodSearch.toLowerCase()) ||
    p.sku.toLowerCase().includes(prodSearch.toLowerCase()) ||
    p.barcode.includes(prodSearch)
  ).slice(0, 5);

  const handleBarcodeScan = () => {
    onOpenScan((scannedBarcode) => {
      // Find matching product
      const match = products.find(p => p.barcode === scannedBarcode || p.sku === scannedBarcode);
      if (match) {
        setSelectedProductId(match.id);
        setProdSearch(match.name);
        setShowSearchResults(false);
        setStatusMsg({
          type: 'success',
          text: `Leitor de Código: "${match.name}" carregado com sucesso!`
        });
      } else {
        setStatusMsg({
          type: 'error',
          text: `Leitor de Código: Nenhum material associado ao código "${scannedBarcode}" no inventário.`
        });
      }
    });
  };

  const selectProductFromSearch = (prod: Product) => {
    setSelectedProductId(prod.id);
    setProdSearch(prod.name);
    setShowSearchResults(false);
    setStatusMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!selectedProductId) {
      setStatusMsg({ type: 'error', text: 'Você deve selecionar um produto no inventário antes de registrar a movimentação.' });
      return;
    }

    if (!qty || Number(qty) <= 0) {
      setStatusMsg({ type: 'error', text: 'Insira uma quantidade física superior a zero.' });
      return;
    }

    const qtyNum = Number(qty);

    if (movementType === 'saida' && selectedProduct && selectedProduct.quantity < qtyNum) {
      const remaining = selectedProduct.quantity - qtyNum;
      if (!confirm(`Aviso de Estoque Insuficiente:\n\nEste produto possui apenas ${selectedProduct.quantity} ${selectedProduct.unit}(s) em estoque.\nRegistrar esta saída fará a quantidade física ficar NEGATIVA: ${remaining} ${selectedProduct.unit}(s).\n\nDeseja confirmar este lançamento mesmo assim?`)) {
        return;
      }
    }

    if (!operator.trim()) {
      setStatusMsg({ type: 'error', text: 'Defina o nome do operador responsável.' });
      return;
    }

    // Call state update
    onAddMovement({
      productId: selectedProductId,
      productName: selectedProduct?.name || 'Desconhecido',
      productSku: selectedProduct?.sku || 'N/A',
      type: movementType,
      quantity: qtyNum,
      reason: reason || 'Ajuste manual',
      operator: operator,
      notes: notes.trim() ? notes : undefined
    });

    setStatusMsg({
      type: 'success',
      text: `Movimentação de ${movementType === 'entrada' ? 'Entrada' : 'Saída'} gravada para "${selectedProduct?.name}" com sucesso!`
    });

    // Reset fields except operator
    setSelectedProductId('');
    setProdSearch('');
    setQty('');
    setNotes('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in text-slate-200">
      
      {/* Transaction Control Form */}
      <div className="lg:col-span-8 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-5">
        
        {/* Toggle Headless Switcher */}
        <div className="flex p-1 bg-slate-950 rounded-xl border border-slate-800">
          <button
            type="button"
            id="type-entrada-btn"
            onClick={() => { setMovementType('entrada'); setStatusMsg(null); }}
            className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
              movementType === 'entrada' 
                ? 'bg-slate-800 text-emerald-400 shadow-md border border-slate-705' 
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <ArrowUpRight size={15} />
            Entrada de Material (Abastecer)
          </button>
          <button
            type="button"
            id="type-saida-btn"
            onClick={() => { setMovementType('saida'); setStatusMsg(null); }}
            className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
              movementType === 'saida' 
                ? 'bg-slate-800 text-rose-400 shadow-md border border-slate-705' 
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <ArrowDownLeft size={15} />
            Saída de Material (Retirar/Venda)
          </button>
        </div>

        {/* Info alerts */}
        {statusMsg && (
          <div className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2.5 ${
            statusMsg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-450' : 'bg-rose-500/10 border-rose-500/20 text-rose-450'
          }`}>
            {statusMsg.type === 'success' ? <Check size={16} className="shrink-0" /> : <AlertTriangle size={16} className="shrink-0" />}
            <p>{statusMsg.text}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Product Auto-complete Search input */}
          <div className="relative">
            <label className="block text-slate-350 text-xs font-semibold mb-1">Selecionar Material no Estoque *</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                  <Search size={14} />
                </span>
                <input
                  type="text"
                  placeholder="Pesquise por nome, SKU ou digite o código de barras..."
                  value={prodSearch}
                  onChange={(e) => {
                    setProdSearch(e.target.value);
                    setShowSearchResults(true);
                  }}
                  onFocus={() => setShowSearchResults(true)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl ps-10 pe-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                />
                
                {/* Visual dropdown search list */}
                {showSearchResults && prodSearch && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-slate-950 border border-slate-800 rounded-xl shadow-lg z-20 overflow-hidden max-h-56 divide-y divide-slate-850">
                    {filteredSearchList.length > 0 ? (
                      filteredSearchList.map(prod => {
                        const isNegative = prod.quantity < 0;
                        return (
                          <button
                            key={prod.id}
                            type="button"
                            id={`search-result-row-${prod.sku}`}
                            onClick={() => selectProductFromSearch(prod)}
                            className="w-full text-left px-4 py-2.5 text-xs hover:bg-slate-850 flex items-center justify-between"
                          >
                            <div className="truncate max-w-xs">
                              <p className="font-bold text-slate-200 truncate">{prod.name}</p>
                              <p className="text-[10px] text-slate-500 font-mono">SKU: {prod.sku} • Cód: {prod.barcode || 'N/A'}</p>
                            </div>
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                              isNegative 
                                ? 'bg-red-500/15 text-red-400' 
                                : prod.quantity <= prod.minStock 
                                  ? 'bg-amber-500/15 text-amber-400' 
                                  : 'bg-slate-800 text-slate-350'
                            }`}>
                              Qtd: {prod.quantity}
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="p-4 text-xs text-slate-500 text-center font-mono">
                        Nenhum produto correspondente encontrado.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Barcode scanner action trigger */}
              <button
                type="button"
                id="form-scan-button"
                onClick={handleBarcodeScan}
                className="px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-950/10"
                title="Ativar câmera de códigos de barras para preencher formulário"
              >
                <Scan size={14} />
                Escanear Câmera
              </button>
            </div>
            {selectedProductId && (
              <div className="mt-1 flex items-center gap-1.5 text-slate-400 text-[11px] font-medium font-mono">
                <CornerDownRight size={12} className="text-slate-500" />
                <span>Selecionado: </span>
                <span className="text-emerald-405 font-bold">{selectedProduct?.name}</span>
                <span className="text-slate-500">({selectedProduct?.sku})</span>
              </div>
            )}
          </div>

          {/* Row: Quantity and Reason selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-350 text-xs font-semibold mb-1">Quantidade Física *</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="Ex: 10"
                  value={qty}
                  onChange={(e) => setQty(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                />
                {selectedProduct && (
                  <span className={`inline-flex items-center text-[10px] border px-3.5 rounded-xl font-mono shrink-0 whitespace-nowrap ${
                    selectedProduct.quantity < 0 
                      ? 'bg-red-500/15 border-red-500/20 text-red-400' 
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}>
                    Em estoque: {selectedProduct.quantity} {selectedProduct.unit}s
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-slate-355 text-xs font-semibold mb-1">Motivo da Movimentação *</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              >
                {MOVEMENT_REASONS[movementType].map(re => (
                  <option key={re} value={re}>{re}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row: Operator info */}
          <div>
            <label className="block text-slate-350 text-xs font-semibold mb-1">Operador Responsável *</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                <User size={14} />
              </span>
              <input
                type="text"
                required
                placeholder="Nome do responsável pelo lançamento"
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl ps-10 pe-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Row: Additional Logs Notes */}
          <div>
            <label className="block text-slate-350 text-xs font-semibold mb-1">Observações Adicionais (Opcional)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-3.5 text-slate-500">
                <MessageSquare size={14} />
              </span>
              <textarea
                placeholder="Detalhes adicionais, número da nota fiscal ou observações operacionais..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl ps-10 pe-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 h-20"
              />
            </div>
          </div>

          {/* Submit Action Block */}
          <div className="pt-2">
            <button
              id="confirm-movement-submit-btn"
              type="submit"
              className={`w-full py-3 text-xs font-bold text-white rounded-xl shadow-lg transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                movementType === 'entrada' 
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/10' 
                  : 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/10'
              }`}
            >
              <Check size={15} />
              {movementType === 'entrada' ? 'Gravar Entrada em Estoque' : 'Gravar Saída de Estoque'}
            </button>
          </div>

        </form>

      </div>

      {/* Instructional Sidebar Guidelines */}
      <div className="lg:col-span-4 space-y-4">
        
        <div className="bg-slate-900 p-4 border border-slate-800 rounded-2xl">
          <h4 className="font-bold text-slate-300 text-xs tracking-wide uppercase mb-3 text-slate-400">Fluxo de Validação</h4>
          <ul className="space-y-3.5 text-[11px] text-slate-400">
            <li className="flex gap-2 items-start">
              <div className="p-1 bg-emerald-950/40 border border-emerald-905 text-emerald-400 rounded mt-0.5 shrink-0 text-[10px] font-bold font-mono">01</div>
              <p className="leading-relaxed"><strong>Escanear ou Pesquisar:</strong> Utilize o leitor de código de barras ou pesquise o nome do material para localizá-lo no cadastro.</p>
            </li>
            <li className="flex gap-2 items-start">
              <div className="p-1 bg-slate-950 border border-slate-800 text-slate-300 rounded mt-0.5 shrink-0 text-[10px] font-bold font-mono">02</div>
              <p className="leading-relaxed"><strong>Defina o Tipo:</strong> O sistema recalcula o inventário na hora: <strong>Entradas</strong> somam e <strong>Saídas</strong> subtraem do estoque físico.</p>
            </li>
            <li className="flex gap-2 items-start">
              <div className="p-1 bg-red-950/40 border border-red-900/50 text-red-400 rounded mt-0.5 shrink-0 text-[10px] font-bold font-mono">03</div>
              <p className="leading-relaxed"><strong>Verificação Integrada:</strong> O sistema sinaliza saídas superiores ao volume atual físico disponível, mas permite furos com autorização de estoque deficitário.</p>
            </li>
          </ul>
        </div>

        <div className="bg-slate-900 p-4 border border-slate-800 rounded-2xl flex flex-col items-center text-center">
          <Scan size={32} className="text-emerald-500 mb-2 animate-pulse" />
          <h4 className="font-bold text-slate-300 text-xs">Escanear com Teclado USB</h4>
          <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
            Se possuir um leitor de código de barras USB de mesa conectado, basta posicionar o cursor no campo de busca de produto correspondente e realizar o disparo do laser.
          </p>
        </div>

      </div>

    </div>
  );
}
