/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Package, AlertTriangle, ArrowUpRight, ArrowDownLeft, TrendingUp, DollarSign, Calendar, Flame } from 'lucide-react';
import { Product, Movement } from '../types';

interface DashboardProps {
  products: Product[];
  movements: Movement[];
  onNavigate: (tab: 'inventory' | 'movements') => void;
  onOpenQuickScan: () => void;
}

export default function Dashboard({ products, movements, onNavigate, onOpenQuickScan }: DashboardProps) {
  // Stats calculations
  const totalProducts = products.length;
  const totalStockCount = products.reduce((acc, p) => acc + p.quantity, 0);
  
  const totalValueIn = products.reduce((acc, p) => acc + (p.quantity * p.priceIn), 0);
  const totalValueOut = products.reduce((acc, p) => acc + (p.quantity * p.priceOut), 0);
  const potentialProfit = totalValueOut - totalValueIn;

  // Alerts: Stock below minimum threshold
  const lowStockProducts = products.filter(p => p.quantity <= p.minStock);
  const lowStockCount = lowStockProducts.length;

  // Recent movements (last 5)
  const recentMovements = [...movements]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // Stats on Movements (this month)
  const currentMonthMovements = movements.filter(m => {
    const movementDate = new Date(m.date);
    const today = new Date();
    return movementDate.getMonth() === today.getMonth() && movementDate.getFullYear() === today.getFullYear();
  });

  const currentMonthEntries = currentMonthMovements
    .filter(m => m.type === 'entrada')
    .reduce((acc, m) => acc + m.quantity, 0);

  const currentMonthExits = currentMonthMovements
    .filter(m => m.type === 'saida')
    .reduce((acc, m) => acc + m.quantity, 0);

  // Group movements by categories for an elegant SVG concentric donut or bar distribution
  const categoryQtyMap: { [key: string]: number } = {};
  products.forEach(p => {
    categoryQtyMap[p.category] = (categoryQtyMap[p.category] || 0) + p.quantity;
  });

  const categoriesData = Object.keys(categoryQtyMap).map(catName => ({
    name: catName,
    value: categoryQtyMap[catName]
  })).sort((a, b) => b.value - a.value);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 text-white p-6 rounded-2xl shadow-md border border-slate-800">
        <div>
          <span className="bg-emerald-500/20 text-emerald-400 text-xs px-2.5 py-1 rounded-full font-mono uppercase font-bold tracking-wider">
            Painel Real-Time Ativo
          </span>
          <h2 className="text-xl font-bold mt-1.5 md:text-2xl tracking-tight">Painel Administrativo</h2>
          <p className="text-xs text-slate-300 mt-1 max-w-lg leading-relaxed">
            Bem-vindo ao gestor de estoque. Controle entradas, saídas, cadastre novos produtos e acompanhe movimentações mensais de forma descomplicada.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            id="dash-scan-btn"
            onClick={onOpenQuickScan}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-xl shadow-lg shadow-emerald-950/20 transition-all active:scale-95"
          >
            <Flame size={14} className="animate-bounce" />
            Scanner de Câmera
          </button>
          <button
            id="dash-inventory-btn"
            onClick={() => onNavigate('inventory')}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-xs rounded-xl transition-all"
          >
            Ver Inventário
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total items registered */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm flex items-start justify-between min-h-32 transition-all">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Materiais Registrados</p>
            <h3 className="text-2xl font-bold text-slate-100 tracking-tight">{totalProducts}</h3>
            <p className="text-[10px] text-slate-500 font-mono">Diferentes skus cadastrados</p>
          </div>
          <div className="p-3 bg-slate-950 text-slate-300 rounded-xl border border-slate-850">
            <Package size={20} />
          </div>
        </div>

        {/* Total stock physical */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm flex items-start justify-between min-h-32 transition-all">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Volume em Estoque</p>
            <h3 className={`text-2xl font-bold tracking-tight ${totalStockCount < 0 ? 'text-red-500' : 'text-slate-100'}`}>{totalStockCount}</h3>
            <p className="text-[10px] text-slate-505 font-mono">Total de unidades físicas prontas</p>
          </div>
          <div className="p-3 bg-slate-950 text-emerald-400 rounded-xl border border-slate-850">
            <TrendingUp size={20} />
          </div>
        </div>

        {/* Valuation Total */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm flex items-start justify-between min-h-32 transition-all">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Valor Patrimonial</p>
            <h3 className="text-2xl font-bold text-slate-100 tracking-tight">R$ {totalValueIn.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p className="text-[10px] text-emerald-400 font-semibold font-mono">R$ {totalValueOut.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} em potencial venda</p>
          </div>
          <div className="p-3 bg-slate-950 text-blue-400 rounded-xl border border-slate-850">
            <DollarSign size={20} />
          </div>
        </div>

        {/* Active Stock Warnings */}
        <div className={`p-5 rounded-2xl border shadow-sm flex items-start justify-between min-h-32 transition-all ${
          lowStockCount > 0 ? 'bg-amber-500/5 border-amber-500/20 text-amber-250' : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Alertas de Reposição</p>
            <h3 className={`text-2xl font-bold tracking-tight ${lowStockCount > 0 ? 'text-amber-500' : 'text-slate-100'}`}>
              {lowStockCount}
            </h3>
            <p className="text-[10px] text-slate-500 font-mono">Estoque menor ou igual ao mínimo</p>
          </div>
          <div className={`p-3 rounded-xl border ${
            lowStockCount > 0 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse' : 'bg-slate-950 text-slate-500 border-slate-850'
          }`}>
            <AlertTriangle size={20} />
          </div>
        </div>

      </div>

      {/* Analytics Rows */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Real-time Movement Progress (Custom SVG Graphics) */}
        <div className="lg:col-span-7 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-semibold text-slate-200 text-sm">Resumo Mensal de Movimentações</h4>
              <p className="text-[11px] text-slate-400">Fluxo agregativo de entradas e saídas físicas deste mês</p>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded text-[11px] font-mono text-slate-400 tracking-tight select-none border border-slate-800">
              <Calendar size={12} />
              {new Date().toLocaleString('pt-BR', { month: 'long', year: 'numeric' })}
            </div>
          </div>

          {/* Quick Metrics display inside charts */}
          <div className="grid grid-cols-2 gap-4 py-2 border-b border-dashed border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-950 text-emerald-400 rounded-lg border border-slate-800">
                <ArrowUpRight size={16} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Total Entradas</p>
                <p className="text-sm font-bold text-slate-200 font-mono">+{currentMonthEntries} un</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-955 text-rose-450 rounded-lg border border-slate-800">
                <ArrowDownLeft size={16} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Total Saídas</p>
                <p className="text-sm font-bold text-slate-200 font-mono">-{currentMonthExits} un</p>
              </div>
            </div>
          </div>

          {/* High quality responsive custom SVG graph representing comparative volume */}
          <div className="w-full h-44 flex flex-col justify-end pt-4">
            <div className="flex-1 flex items-end gap-1.5 justify-around px-2 relative">
              {/* Background gridlines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[8px] font-mono text-slate-800">
                <div className="border-b border-slate-800/60 w-full pt-1"></div>
                <div className="border-b border-slate-800/60 w-full"></div>
                <div className="border-b border-slate-800/60 w-full"></div>
                <div className="border-b border-slate-800/60 w-full"></div>
              </div>

              {/* Entries Bar */}
              <div className="flex flex-col items-center w-1/3 z-10">
                <div className="text-[11px] font-semibold text-emerald-400 mb-1.5 font-mono">+{currentMonthEntries}</div>
                {/* SVG Bar */}
                <div 
                  className="w-16 bg-emerald-500 rounded-t-lg transition-all duration-1000 shadow-lg shadow-emerald-500/20 hover:opacity-90 cursor-help"
                  style={{ height: `${Math.max(15, Math.min(130, (currentMonthEntries / (currentMonthEntries + currentMonthExits || 1)) * 130))}px` }}
                  title="Produtos Adicionados ao Estoque"
                />
                <div className="text-[10px] text-slate-300 font-medium mt-2 font-sans flex items-center gap-0.5">
                  <ArrowUpRight size={10} className="text-emerald-500" />
                  Entradas Físicas
                </div>
              </div>

              {/* Exits Bar */}
              <div className="flex flex-col items-center w-1/3 z-10">
                <div className="text-[11px] font-semibold text-rose-455 mb-1.5 font-mono">-{currentMonthExits}</div>
                {/* SVG Bar */}
                <div 
                  className="w-16 bg-rose-500 rounded-t-lg transition-all duration-1000 shadow-lg shadow-rose-500/20 hover:opacity-90 cursor-help"
                  style={{ height: `${Math.max(15, Math.min(130, (currentMonthExits / (currentMonthEntries + currentMonthExits || 1)) * 130))}px` }}
                  title="Produtos Retirados / Vendidos"
                />
                <div className="text-[10px] text-slate-300 font-medium mt-2 font-sans flex items-center gap-0.5">
                  <ArrowDownLeft size={10} className="text-rose-500" />
                  Saídas Físicas
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[10px] text-slate-400 md:text-[11px] leading-relaxed">
            💡 <strong>Dica de Giro de Estoque:</strong> O saldo de movimentação líquida deste mês foi de {' '}
            <span className={`font-semibold ${currentMonthEntries - currentMonthExits >= 0 ? 'text-emerald-450' : 'text-rose-450'}`}>
              {(currentMonthEntries - currentMonthExits) >= 0 ? `+${currentMonthEntries - currentMonthExits}` : currentMonthEntries - currentMonthExits} unidades
            </span>
            . Certifique-se de manter estoque estável para suprir suas demandas diárias.
          </div>
        </div>

        {/* Real-time Logs List / Last 5 Movements */}
        <div className="lg:col-span-12 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm flex flex-col h-full min-h-[300px]">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h4 className="font-semibold text-slate-205 text-sm">Movimentações Recentes</h4>
              <p className="text-[11px] text-slate-400">Últimos registros de movimentação operacional</p>
            </div>
            <button
              id="dash-view-movements-btn"
              onClick={() => onNavigate('movements')}
              className="text-[11px] text-emerald-400 hover:text-emerald-305 font-medium font-sans"
            >
              Ver Tudo →
            </button>
          </div>

          <div id="recent-movements-dashboard-list" className="flex-1 space-y-3 overflow-y-auto pr-1">
            {recentMovements.length > 0 ? (
              recentMovements.map((mov) => (
                <div 
                  key={mov.id} 
                  className="flex items-center justify-between p-2.5 rounded-xl border border-slate-800 hover:bg-slate-950 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-2 rounded-lg shrink-0 border border-slate-800 bg-slate-955 ${
                      mov.type === 'entrada' ? 'text-emerald-450' : 'text-rose-450'
                    }`}>
                      {mov.type === 'entrada' ? <ArrowUpRight size={14} /> : <ArrowDownLeft size={14} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-200 truncate" title={mov.productName}>
                        {mov.productName}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono flex items-center gap-1 divide-x divide-slate-805">
                        <span>SKU: {mov.productSku}</span>
                        <span className="ps-1">{mov.reason}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-2">
                    <p className={`text-xs font-bold font-mono ${
                      mov.type === 'entrada' ? 'text-emerald-400' : 'text-rose-450'
                    }`}>
                      {mov.type === 'entrada' ? '+' : '-'}{mov.quantity}
                    </p>
                    <p className="text-[9px] text-slate-500 font-mono">
                      {new Date(mov.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 p-4 py-8 text-center">
                <Package size={28} className="text-slate-600 mb-1.5" />
                <p className="text-xs font-medium">Nenhuma movimentação</p>
                <p className="text-[10px] text-slate-505 mt-1">Inscreva novas entradas ou saídas de materiais.</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Critical Stock list alert (underlined bottom alert list) */}
      {lowStockCount > 0 && (
        <div id="low-stock-alert-box" className="bg-amber-500/5 rounded-2xl border border-amber-500/20 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-amber-500 shrink-0" size={18} />
            <h4 className="font-semibold text-amber-205 text-sm">Alerta: Materiais abaixo do Estoque Mínimo! ({lowStockCount})</h4>
          </div>
          <p className="text-xs text-amber-350">
            Os seguintes itens do banco de inventário alcançaram níveis críticos de armazenamento e precisam ser reabastecidos:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockProducts.slice(0, 6).map((prod) => (
              <div 
                key={prod.id} 
                className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center justify-between shadow-sm hover:shadow transition-shadow"
              >
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-bold text-slate-205 truncate" title={prod.name}>{prod.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">Mínimo cadastrado: {prod.minStock}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className={`inline-block text-[10px] font-bold font-mono rounded-full px-2.5 py-0.5 border ${
                    prod.quantity < 0 
                      ? 'text-red-400 bg-red-500/10 border-red-500/30' 
                      : 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                  }`}>
                    {prod.quantity} {prod.unit}s
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
