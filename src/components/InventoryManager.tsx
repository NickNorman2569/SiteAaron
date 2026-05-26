/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Plus, Edit, Trash2, Filter, Grid, List, AlertTriangle, Scan, MoreVertical, X, Check } from 'lucide-react';
import { Product, Category } from '../types';
import { PRODUCT_UNITS } from '../data/mockData';

interface InventoryManagerProps {
  products: Product[];
  categories: Category[];
  onAddProduct: (prod: Omit<Product, 'id' | 'updatedAt'>) => void;
  onEditProduct: (id: string, updated: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
  onOpenScan: (onScanSuccess: (barcode: string) => void) => void;
}

export default function InventoryManager({
  products,
  categories,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onOpenScan
}: InventoryManagerProps) {
  // Search and filter state
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [stockStatusFilter, setStockStatusFilter] = useState<'all' | 'low' | 'normal'>('all');

  // Modal State for Add & Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formBarcode, setFormBarcode] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formQuantity, setFormQuantity] = useState(0);
  const [formMinStock, setFormMinStock] = useState(5);
  const [formPriceIn, setFormPriceIn] = useState(0);
  const [formPriceOut, setFormPriceOut] = useState(0);
  const [formUnit, setFormUnit] = useState('Unidade');
  const [formLocation, setFormLocation] = useState('');
  const [formSupplier, setFormSupplier] = useState('');

  // Form errors
  const [formError, setFormError] = useState<string | null>(null);

  // Filter products based on search inputs
  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchText.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchText.toLowerCase()) ||
      p.barcode.includes(searchText);
    
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    
    const isLow = p.quantity <= p.minStock;
    const matchesStockFilter = 
      stockStatusFilter === 'all' || 
      (stockStatusFilter === 'low' && isLow) || 
      (stockStatusFilter === 'normal' && !isLow);

    return matchesSearch && matchesCategory && matchesStockFilter;
  });

  const openAddModal = () => {
    setModalMode('add');
    setFormError(null);
    setFormName('');
    // Auto-generate a descriptive template based SKU
    setFormSku(`SKU-${Math.floor(Math.random() * 89999 + 10000)}`);
    setFormBarcode(Math.floor(Math.random() * 899999999999 + 789000000000).toString());
    setFormCategory(categories[0]?.id || 'Outros');
    setFormQuantity(0);
    setFormMinStock(10);
    setFormPriceIn(0);
    setFormPriceOut(0);
    setFormUnit('Unidade');
    setFormLocation('');
    setFormSupplier('');
    setIsModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setModalMode('edit');
    setEditingProductId(prod.id);
    setFormError(null);
    setFormName(prod.name);
    setFormSku(prod.sku);
    setFormBarcode(prod.barcode);
    setFormCategory(prod.category);
    setFormQuantity(prod.quantity);
    setFormMinStock(prod.minStock);
    setFormPriceIn(prod.priceIn);
    setFormPriceOut(prod.priceOut);
    setFormUnit(prod.unit);
    setFormLocation(prod.location);
    setFormSupplier(prod.supplier);
    setIsModalOpen(true);
  };

  const handleBarcodeScanInForm = () => {
    onOpenScan((scannedBarcode) => {
      setFormBarcode(scannedBarcode);
    });
  };

  const handleBarcodeSearchScan = () => {
    onOpenScan((scannedBarcode) => {
      setSearchText(scannedBarcode);
    });
  };

  const cleanSearch = () => {
    setSearchText('');
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formName.trim()) {
      setFormError('O nome do material é obrigatório.');
      return;
    }

    if (!formSku.trim()) {
      setFormError('O código SKU é obrigatório.');
      return;
    }

    // Verify duplicate codes in ADD mode
    if (modalMode === 'add') {
      const skuExists = products.some(p => p.sku === formSku.trim());
      if (skuExists) {
        setFormError('Este código SKU já está em uso.');
        return;
      }
    }

    const priceInNum = Number(formPriceIn);
    const priceOutNum = Number(formPriceOut);

    if (priceOutNum < priceInNum) {
      if (!confirm('Atenção: O preço de venda é menor do que o preço de custo. Deseja prosseguir com essa precificação?')) {
        return;
      }
    }

    const payload = {
      name: formName,
      sku: formSku,
      barcode: formBarcode,
      category: formCategory,
      quantity: Number(formQuantity),
      minStock: Number(formMinStock),
      priceIn: priceInNum,
      priceOut: priceOutNum,
      unit: formUnit,
      location: formLocation,
      supplier: formSupplier
    };

    if (modalMode === 'add') {
      onAddProduct(payload);
    } else if (modalMode === 'edit' && editingProductId) {
      onEditProduct(editingProductId, payload);
    }

    setIsModalOpen(false);
  };

  const handleDeleteClick = (id: string, name: string) => {
    if (confirm(`Tem certeza que deseja excluir permanentemente o produto "${name}" do inventário? Esta ação não poderá ser desfeita.`)) {
      onDeleteProduct(id);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight">Gerenciamento de Inventário</h2>
          <p className="text-xs text-slate-400">Adicione, edite ou gerencie de forma cirúrgica todos os seus materiais cadastrados.</p>
        </div>
        <button
          id="add-product-btn"
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-xl shadow-md cursor-pointer transition-colors shrink-0"
        >
          <Plus size={16} />
          Cadastrar Material
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-850 shadow-sm flex flex-col gap-4">
        
        <div className="flex flex-col lg:flex-row gap-3">
          
          {/* Main search */}
          <div className="flex-1 relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-450">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Pesquisar por nome do material, SKU ou código de barras..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-100 rounded-xl ps-10 pe-16 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
            />
            {searchText && (
              <button 
                onClick={cleanSearch} 
                className="absolute right-12 top-1/2 -translate-y-1/2 text-[10px] bg-slate-800 text-slate-350 px-1.5 py-0.5 rounded font-mono hover:bg-slate-700 cursor-pointer"
              >
                Limpar
              </button>
            )}
            <button
              id="search-scan-btn"
              onClick={handleBarcodeSearchScan}
              title="Acessar câmera para filtrar produto pelo código"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-slate-950 hover:bg-slate-850 text-emerald-400 rounded-lg transition-colors border border-slate-800 cursor-pointer"
            >
              <Scan size={14} />
            </button>
          </div>

          {/* Controls Right */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Category filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-450 font-mono hidden md:inline">Categoria:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="All">Todas Categorias</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Stock status filter */}
            <select
              value={stockStatusFilter}
              onChange={(e) => setStockStatusFilter(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="all">Estoque (Sem filtro)</option>
              <option value="low">🚨 Crítico (Abaixo do Mín.)</option>
              <option value="normal">✓ Normal</option>
            </select>

            {/* Grid/List swap toggles */}
            <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 gap-0.5 ml-auto">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === 'grid' ? 'bg-slate-800 text-slate-100 shadow-sm border border-slate-700' : 'text-slate-400 hover:text-slate-200'}`}
                title="Visualização em Grade"
              >
                <Grid size={15} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === 'list' ? 'bg-slate-800 text-slate-100 shadow-sm border border-slate-700' : 'text-slate-400 hover:text-slate-200'}`}
                title="Visualização em Lista"
              >
                <List size={15} />
              </button>
            </div>

      </div>

        </div>

      </div>

      {/* Products Display Board */}
      {filteredProducts.length > 0 ? (
        viewMode === 'grid' ? (
          /* Bento Grid Mode */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map(prod => {
              const isLow = prod.quantity <= prod.minStock;
              const isNegative = prod.quantity < 0;
              return (
                <div 
                  key={prod.id} 
                  className={`bg-slate-900 rounded-2xl border transition-all hover:translate-y-[-2px] hover:shadow-md flex flex-col p-4 relative ${
                    isNegative 
                      ? 'border-red-500/40 bg-red-500/5' 
                      : isLow 
                        ? 'border-amber-500/30 bg-amber-500/5' 
                        : 'border-slate-800'
                  }`}
                >
                  {/* Category Pill and Alerts */}
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className="text-[9px] uppercase font-bold tracking-wider font-mono bg-slate-950 text-slate-400 px-2 py-0.5 rounded-lg border border-slate-850">
                      {categories.find(c => c.id === prod.category)?.name || prod.category}
                    </span>
                    {isNegative ? (
                      <span className="flex items-center gap-1 text-[9px] font-bold font-mono text-red-400 bg-red-500/10 px-2 py-0.5 rounded-lg border border-red-500/20">
                        <AlertTriangle size={10} className="animate-pulse text-red-500" />
                        ESGOTADO
                      </span>
                    ) : isLow ? (
                      <span className="flex items-center gap-1 text-[9px] font-bold font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                        <AlertTriangle size={10} className="animate-pulse" />
                        CRÍTICO
                      </span>
                    ) : null}
                  </div>

                  {/* Primary Details */}
                  <div className="flex-1 min-w-0 mb-3">
                    <h4 className="font-bold text-slate-205 text-sm line-clamp-1 truncate" title={prod.name}>
                      {prod.name}
                    </h4>
                    <p className="text-[10px] text-slate-450 font-mono mt-0.5">SKU: {prod.sku}</p>
                    {prod.barcode && (
                      <p className="text-[9px] text-slate-455 font-mono flex items-center gap-0.5 mt-0.5">
                        <span>Barcode:</span>
                        <span className="bg-slate-950 text-slate-400 border border-slate-800 px-1 py-0.2 rounded text-[8px] font-semibold">{prod.barcode}</span>
                      </p>
                    )}
                  </div>

                  {/* Pricing Matrix */}
                  <div className="grid grid-cols-2 gap-2 border-t border-b border-dashed border-slate-800 py-2.5 mb-3">
                    <div>
                      <p className="text-[9px] font-medium text-slate-450 uppercase tracking-tight">Compra (Ref.)</p>
                      <p className="text-xs font-bold text-slate-300 font-mono">R$ {prod.priceIn.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-medium text-slate-455 uppercase tracking-tight">Venda (Ref.)</p>
                      <p className="text-xs font-bold text-slate-200 font-mono">R$ {prod.priceOut.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    </div>
                  </div>

                  {/* Stock Metrics and action parameters */}
                  <div className="flex items-center justify-between mt-auto">
                    <div>
                      <p className="text-[8px] font-medium text-slate-450 uppercase tracking-tight">Estoque Total</p>
                      <p className={`text-base font-extrabold font-mono ${isNegative ? 'text-red-500' : isLow ? 'text-amber-500' : 'text-slate-100'}`}>
                        {prod.quantity} <span className={`text-xs font-medium font-sans ${isNegative ? 'text-red-455' : 'text-slate-400'}`}>{prod.unit}</span>
                      </p>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        id={`edit-prod-grid-${prod.sku}`}
                        onClick={() => openEditModal(prod)}
                        className="p-1.5 bg-slate-955 hover:bg-slate-850 border border-slate-800 text-slate-300 rounded-lg transition-colors cursor-pointer"
                        title="Editar Material"
                      >
                        <Edit size={13} />
                      </button>
                      <button
                        id={`delete-prod-grid-${prod.sku}`}
                        onClick={() => handleDeleteClick(prod.id, prod.name)}
                        className="p-1.5 bg-red-955/20 hover:bg-red-900/30 border border-red-900/30 text-red-550 rounded-lg transition-colors cursor-pointer"
                        title="Excluir Material"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          /* List Mode Table (Standard Industrial ERP feeling) */
          <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[10px] font-mono tracking-wider uppercase">
                    <th className="py-3 px-4 font-bold">Material</th>
                    <th className="py-3 px-4 font-bold">Identificadores</th>
                    <th className="py-3 px-4 font-bold">Preço Unit.</th>
                    <th className="py-3 px-4 font-bold">Local físico</th>
                    <th className="py-3 px-4 font-semibold text-center">Quant. Atual</th>
                    <th className="py-3 px-4 font-bold text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredProducts.map(prod => {
                    const isLow = prod.quantity <= prod.minStock;
                    const isNegative = prod.quantity < 0;
                    const catName = categories.find(c => c.id === prod.category)?.name || prod.category;
                    return (
                      <tr 
                        key={prod.id} 
                        className={`hover:bg-slate-850 transition-colors border-b border-slate-805/50 ${
                          isNegative 
                            ? 'bg-red-500/5 hover:bg-red-500/10' 
                            : isLow 
                              ? 'bg-amber-500/5 hover:bg-amber-500/10' 
                              : ''
                        }`}
                      >
                        {/* Name and category */}
                        <td className="py-3.5 px-4">
                          <div>
                            <p className="text-xs font-bold text-slate-100 leading-normal">{prod.name}</p>
                            <span className="inline-block text-[9px] uppercase font-bold tracking-wider font-mono text-slate-450 mt-0.5">
                              {catName}
                            </span>
                          </div>
                        </td>

                        {/* SKUs & Barcode */}
                        <td className="py-3.5 px-4 font-mono text-[10px] text-slate-405">
                          <div>
                            <p><span className="text-[9px] text-slate-500 font-bold">SKU:</span> {prod.sku}</p>
                            {prod.barcode && (
                              <p className="mt-0.5"><span className="text-[9px] text-slate-500 font-bold">BAR:</span> {prod.barcode}</p>
                            )}
                          </div>
                        </td>

                        {/* Pricing values */}
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-350">
                          <div>
                            <p><span className="text-[9px] text-slate-500 font-sans">Comp:</span> R$ {prod.priceIn.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                            <p className="text-slate-205 font-bold"><span className="text-[9px] text-slate-500 font-sans font-normal">Vend:</span> R$ {prod.priceOut.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                          </div>
                        </td>

                        {/* Physical Address of stock location */}
                        <td className="py-3.5 px-4 text-slate-350 text-xs">
                          <p className="truncate max-w-[120px]" title={prod.location || 'Sem localização'}>
                            {prod.location || <span className="text-slate-505 italic">Preencher</span>}
                          </p>
                          <p className="text-[9px] text-slate-500 truncate max-w-[120px]" title={prod.supplier}>
                            {prod.supplier}
                          </p>
                        </td>

                        {/* Total Current Stock volume and minimum flags */}
                        <td className="py-3.5 px-4 text-center">
                          <div className="inline-flex flex-col items-center justify-center">
                            <span className={`text-sm font-bold font-mono ${isNegative ? 'text-red-500' : isLow ? 'text-amber-500' : 'text-slate-200'}`}>
                              {prod.quantity}
                            </span>
                            <span className="text-[9px] text-slate-400 font-medium">
                              {prod.unit}
                            </span>
                            {isNegative ? (
                              <span className="text-[8px] bg-red-500/10 text-red-400 font-extrabold px-1.5 py-0.2 rounded mt-1 border border-red-500/20">
                                ESGOTADO!
                              </span>
                            ) : isLow ? (
                              <span className="text-[8px] bg-amber-500/10 text-amber-400 font-extrabold px-1.5 py-0.2 rounded mt-1 border border-amber-500/20">
                                REPOR! (Mín: {prod.minStock})
                              </span>
                            ) : null}
                          </div>
                        </td>

                        {/* Actions line */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex gap-1.5 justify-end">
                            <button
                              id={`edit-prod-list-${prod.sku}`}
                              onClick={() => openEditModal(prod)}
                              className="p-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-300 rounded-lg transition-colors cursor-pointer"
                              title="Editar Material"
                            >
                              <Edit size={12} />
                            </button>
                            <button
                              id={`delete-prod-list-${prod.sku}`}
                              onClick={() => handleDeleteClick(prod.id, prod.name)}
                              className="p-1.5 bg-red-955/20 hover:bg-red-900/30 border border-red-900/30 text-red-500 rounded-lg transition-colors cursor-pointer"
                              title="Excluir Material"
                            >
                              <Trash2 size={12} />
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
        )
      ) : (
        <div id="no-products-found-card" className="bg-slate-900 rounded-2xl border border-slate-800 shadow-sm p-12 text-center">
          <Search size={40} className="text-slate-650 mx-auto mb-3" />
          <p className="font-semibold text-slate-200">Nenhum produto cadastrado foi encontrado</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
            Nenhum material atende à sua consulta atual. Limpe a busca ou clique no botão para registrar um novo produto.
          </p>
          <button
            onClick={openAddModal}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-xl cursor-pointer"
          >
            <Plus size={14} />
            Criar Primeiro Produto
          </button>
        </div>
      )}

      {/* Cadastro Modal Form overlay */}
      {isModalOpen && (
        <div id="inventory-edit-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-fade-in text-slate-200">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/50">
              <div>
                <h3 className="font-bold text-slate-100 text-sm">
                  {modalMode === 'add' ? 'Cadastrar Novo Material' : 'Editar Informações do Material'}
                </h3>
                <p className="text-xs text-slate-400">Insira as informações técnicas para indexação de estoque em tempo real.</p>
              </div>
              <button 
                id="close-inventory-form-btn"
                onClick={() => setIsModalOpen(false)} 
                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Form content */}
            <form onSubmit={handleSaveProduct} className="p-5 space-y-4">
              
              {formError && (
                <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-lg text-xs font-medium">
                  <AlertTriangle size={15} className="shrink-0 text-rose-505" />
                  <p>{formError}</p>
                </div>
              )}

              {/* Row 1: Name and Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Nome do Material/Produto *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Sabão Limpa Vidros 2 Litros"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-805 rounded-xl px-3 py-2 text-xs text-slate-100 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Categoria *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-805 rounded-xl px-3 py-2 text-xs text-slate-100 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: SKU and Barcode */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">SKU do Produto *</label>
                  <input
                    type="text"
                    required
                    disabled={modalMode === 'edit'}
                    placeholder="Ex: LIM-SAB-03"
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value.toUpperCase())}
                    className="w-full bg-slate-950 disabled:bg-slate-900 disabled:text-slate-500 border border-slate-805 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                  />
                  {modalMode === 'add' && (
                    <p className="text-[10px] text-slate-500 mt-0.5">O código de identificação do produto não pode ser alterado após registro.</p>
                  )}
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Código de Barras (EAS/UPC)</label>
                  <div className="flex gap-1.5 font-mono">
                    <input
                      type="text"
                      placeholder="Ex: 7891234567890"
                      value={formBarcode}
                      onChange={(e) => setFormBarcode(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-805 rounded-xl px-3 py-2 text-xs text-slate-100 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      id="scan-barcode-in-form-btn"
                      onClick={handleBarcodeScanInForm}
                      title="Utilizar câmera para preencher código de barras"
                      className="px-3 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-emerald-450 rounded-xl flex items-center gap-1 text-xs cursor-pointer"
                    >
                      <Scan size={14} />
                      Scan
                    </button>
                  </div>
                </div>
              </div>

              {/* Row 3: Stock Quantity, Min Stock, Unit */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Unidade de Medida</label>
                  <select
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-805 rounded-xl px-3 py-2 text-xs text-slate-100 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  >
                    {PRODUCT_UNITS.map(unit => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Quantidade de Estoque</label>
                  <input
                    type="number"
                    required
                    placeholder="Quantidade Inicial"
                    value={formQuantity}
                    onChange={(e) => setFormQuantity(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-805 rounded-xl px-3 py-2 text-xs text-slate-100 focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Ponto de Alerta Mínimo</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Ex: 10"
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-805 rounded-xl px-3 py-2 text-xs text-slate-100 focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Row 4: Pricing parameters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Preço de Custo (Compra) R$</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Preço de Aquisição"
                    value={formPriceIn}
                    onChange={(e) => setFormPriceIn(Number(e.target.value))}
                    className="w-full bg-slate-955 border border-slate-805 rounded-xl px-3 py-2 text-xs text-slate-100 focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Preço de Venda R$</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Preço Comercial"
                    value={formPriceOut}
                    onChange={(e) => setFormPriceOut(Number(e.target.value))}
                    className="w-full bg-slate-955 border border-slate-805 rounded-xl px-3 py-2 text-xs text-slate-100 focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Row 5: Location and Supplier */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Localização no Depósito / Fábrica</label>
                  <input
                    type="text"
                    placeholder="Ex: Corredor B, Prateleira 4"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-805 rounded-xl px-3 py-2 text-xs text-slate-100 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Distribuidor / Fornecedores</label>
                  <input
                    type="text"
                    placeholder="Ex: Indústria Brasileira Química S/A"
                    value={formSupplier}
                    onChange={(e) => setFormSupplier(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-100 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Modal Footer actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  id="cancel-inventory-form-btn"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-850 border border-slate-850 text-slate-300 font-medium text-xs rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="save-inventory-form-submit-btn"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                >
                  <Check size={14} />
                  Salvar Material
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
