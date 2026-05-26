/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, Calendar, Search, ArrowUpRight, ArrowDownLeft, FileSpreadsheet, Filter, RefreshCw, BarChart2 } from 'lucide-react';
import { Movement, Product } from '../types';

interface ReportsProps {
  movements: Movement[];
  products: Product[];
}

export default function Reports({ movements, products }: ReportsProps) {
  // Filters configuration
  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(today.getMonth()); // 0-11
  const [selectedYear, setSelectedYear] = useState<number>(today.getFullYear());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'entrada' | 'saida'>('all');

  // Available months and years
  const monthsList = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const yearsList = [2026, 2025, 2024];

  // Filter movements based on Month / Year selectors
  const monthlyMovements = movements.filter(mov => {
    const d = new Date(mov.date);
    return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
  });

  // Filter based on search query typing & actions type toggle
  const filteredMovements = monthlyMovements.filter(mov => {
    const matchesSearch = 
      mov.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mov.productSku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mov.operator.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mov.reason.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = filterType === 'all' || mov.type === filterType;

    return matchesSearch && matchesType;
  });

  // Financial and Physical metrics calculations for the selected month
  const totalQtyIn = monthlyMovements
    .filter(m => m.type === 'entrada')
    .reduce((acc, m) => acc + m.quantity, 0);

  const totalQtyOut = monthlyMovements
    .filter(m => m.type === 'saida')
    .reduce((acc, m) => acc + m.quantity, 0);

  // Financial pricing mappings (how much was the cash value of items based on current prices)
  const financialCostIn = monthlyMovements
    .filter(m => m.type === 'entrada')
    .reduce((acc, m) => {
      const prod = products.find(p => p.id === m.productId);
      return acc + (m.quantity * (prod?.priceIn || 0));
    }, 0);

  const financialRevenueOut = monthlyMovements
    .filter(m => m.type === 'saida')
    .reduce((acc, m) => {
      const prod = products.find(p => p.id === m.productId);
      return acc + (m.quantity * (prod?.priceOut || 0));
    }, 0);

  // Growth performance
  const netMovementQuantity = totalQtyIn - totalQtyOut;

  // CSV Generator/Exporter
  const handleExportCSV = () => {
    if (filteredMovements.length === 0) {
      alert('Controle de Estoque: Não há dados de movimentação para exportar neste período.');
      return;
    }

    // Build standard CSV file rows with UTF-8 annotation for spreadsheet compatibility (Excel, Sheets)
    const headers = ['ID', 'Data', 'Tipo', 'Produto', 'SKU', 'Quantidade', 'Motivo', 'Operador', 'Observacoes'];
    const csvRows = [
      headers.join(';'), // Use semi-colon for direct formatting in double-click excel files in pt-BR OS
      ...filteredMovements.map(m => {
        const typeStr = m.type === 'entrada' ? 'ENTRADA' : 'SAIDA';
        const formattedDate = new Date(m.date).toLocaleString('pt-BR');
        return [
          m.id,
          formattedDate,
          typeStr,
          `"${m.productName.replace(/"/g, '""')}"`,
          m.productSku,
          m.quantity,
          `"${m.reason.replace(/"/g, '""')}"`,
          `"${m.operator.replace(/"/g, '""')}"`,
          m.notes ? `"${m.notes.replace(/"/g, '""')}"` : ''
        ].join(';');
      })
    ];

    const csvContent = '\uFEFF' + csvRows.join('\n'); // Add BOM character for Excel accents encoding
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio_estoque_${monthsList[selectedMonth].toLowerCase()}_${selectedYear}.csv`;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-200">
      
      {/* Header and Quick Stats */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight font-sans">Relatórios de Movimentação</h2>
          <p className="text-xs text-slate-400">Examine o histórico auditável de fluxos físicos e financeiros de mercadorias no período.</p>
        </div>

        {/* CSV Export Button */}
        <button
          id="export-csv-btn"
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-505 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-colors shrink-0"
        >
          <FileSpreadsheet size={15} />
          Exportar Relatório (CSV)
        </button>
      </div>

      {/* Selectors and Filtering controls */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Date scope selector */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-950 text-slate-300 px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold border border-slate-850">
            <Calendar size={13} className="text-emerald-500" />
            <span>Escopo Mensal:</span>
          </div>

          {/* Month selector */}
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            {monthsList.map((m, idx) => (
              <option key={m} value={idx}>{m}</option>
            ))}
          </select>

          {/* Year selector */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            {yearsList.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* Audit filter type */}
        <div className="flex bg-slate-950 p-1 border border-slate-800 rounded-xl gap-0.5 max-w-sm">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterType === 'all' 
                ? 'bg-slate-800 text-slate-100 shadow-sm' 
                : 'text-slate-450 hover:text-slate-200'
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setFilterType('entrada')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterType === 'entrada' 
                ? 'bg-slate-800 text-emerald-400 shadow-sm' 
                : 'text-slate-450 hover:text-emerald-400'
            }`}
          >
            Entradas
          </button>
          <button
            onClick={() => setFilterType('saida')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterType === 'saida' 
                ? 'bg-slate-800 text-rose-400 shadow-sm' 
                : 'text-slate-450 hover:text-rose-455'
            }`}
          >
            Saídas
          </button>
        </div>

      </div>

      {/* Aggregate Indicators row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Physics inflow summary */}
        <div className="bg-slate-900 p-4.5 rounded-2xl border border-slate-800 shadow-sm flex flex-col justify-between min-h-24">
          <div className="flex items-center gap-2 justify-between">
            <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Físico Entrada</p>
            <span className="p-1 px-2.5 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-bold font-mono">Entradas</span>
          </div>
          <div className="mt-3">
            <h4 className="text-xl font-bold text-slate-100 font-mono">+{totalQtyIn} un</h4>
            <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold font-mono">Custo Estimado: R$ {financialCostIn.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          </div>
        </div>

        {/* Physics outflow summary */}
        <div className="bg-slate-900 p-4.5 rounded-2xl border border-slate-800 shadow-sm flex flex-col justify-between min-h-24">
          <div className="flex items-center gap-2 justify-between">
            <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Físico Saída</p>
            <span className="p-1 px-2.5 bg-rose-500/10 text-rose-400 rounded text-[9px] font-bold font-mono">Saídas</span>
          </div>
          <div className="mt-3">
            <h4 className="text-xl font-bold text-slate-100 font-mono">-{totalQtyOut} un</h4>
            <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold font-mono">Faturamento Estimado: R$ {financialRevenueOut.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          </div>
        </div>

        {/* Flow balance summary */}
        <div className={`p-4.5 rounded-2xl border shadow-sm flex flex-col justify-between min-h-24 ${
          netMovementQuantity >= 0 ? 'bg-emerald-950/20 border-emerald-900' : 'bg-red-950/30 border-red-900'
        }`}>
          <div className="flex items-center gap-2 justify-between">
            <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Balanço Líquido do Giro</p>
            <span className={`p-1 px-2.5 rounded text-[9px] font-bold font-mono ${
              netMovementQuantity >= 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/20 text-red-400'
            }`}>
              {netMovementQuantity >= 0 ? 'Acúmulo' : 'Déficit'}
            </span>
          </div>
          <div className="mt-3">
            <h4 className={`text-xl font-extrabold font-mono ${netMovementQuantity >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {netMovementQuantity > 0 ? `+${netMovementQuantity}` : netMovementQuantity} un
            </h4>
            <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold font-mono">
              Proporção: {totalQtyIn !== 0 || totalQtyOut !== 0 ? Math.round((totalQtyOut / (totalQtyIn || 1)) * 100) : 0}% de saída ativa
            </p>
          </div>
        </div>

      </div>

      {/* Table search results and listings */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-sm flex flex-col overflow-hidden">
        
        {/* Table inner utilities filter */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative max-w-sm flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
              <Search size={14} />
            </span>
            <input
              type="text"
              placeholder="Pesquise por operador, produto, SKU ou motivo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-805 text-xs rounded-xl ps-9 pe-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-105 font-medium"
            />
          </div>
          <div className="text-[10px] sm:text-xs text-slate-400 text-right leading-normal font-mono">
            Mostrando <strong>{filteredMovements.length}</strong> de <strong>{monthlyMovements.length}</strong> registros do período.
          </div>
        </div>

        {/* Data list rows */}
        <div className="overflow-x-auto scrollbar-thin">
          {filteredMovements.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 text-[10px] font-mono tracking-wider uppercase">
                  <th className="py-3 px-4 font-bold">Data/Hora</th>
                  <th className="py-3 px-4 font-bold">Tipo</th>
                  <th className="py-3 px-4 font-bold">Produto / SKU</th>
                  <th className="py-3 px-4 font-bold text-center">Quantidade</th>
                  <th className="py-3 px-4 font-bold">Motivo</th>
                  <th className="py-3 px-4 font-bold">Operador</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 text-xs">
                {filteredMovements.map(mov => {
                  const d = new Date(mov.date);
                  const formattedDate = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                  const formattedTime = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
                  
                  return (
                    <tr key={mov.id} className="hover:bg-slate-950/30 transition-colors">
                      {/* Timestamp */}
                      <td className="py-3 px-4 text-slate-400 font-mono">
                        <div>
                          <p className="font-semibold text-slate-200">{formattedDate}</p>
                          <p className="text-[9px] text-slate-500 mt-0.5">{formattedTime}</p>
                        </div>
                      </td>

                      {/* Transaction Action type Badge */}
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 text-[9px] font-bold font-mono px-2 py-0.5 rounded-full border ${
                          mov.type === 'entrada' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}>
                          {mov.type === 'entrada' ? <ArrowUpRight size={10} /> : <ArrowDownLeft size={10} />}
                          {mov.type === 'entrada' ? 'ENTRADA' : 'SAÍDA'}
                        </span>
                      </td>

                      {/* Corresponding Material details */}
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-bold text-slate-200 truncate max-w-[200px]" title={mov.productName}>
                            {mov.productName}
                          </p>
                          <p className="text-[9px] text-slate-500 font-mono mt-0.5">SKU: {mov.productSku}</p>
                        </div>
                      </td>

                      {/* Quantidades e medições */}
                      <td className="py-3 px-4 text-center font-bold font-mono text-sm">
                        <span className={`${mov.type === 'entrada' ? 'text-emerald-400' : 'text-red-400'}`}>
                          {mov.type === 'entrada' ? '+' : '-'}{mov.quantity}
                        </span>
                      </td>

                      {/* Reason and notes */}
                      <td className="py-3 px-4">
                        <p className="text-slate-300 font-medium">{mov.reason}</p>
                        {mov.notes && (
                          <div className="text-[10px] text-slate-500 bg-slate-950/40 border border-slate-850 px-1.5 py-0.5 rounded mt-1 inline-block max-w-[150px] truncate" title={mov.notes}>
                            "{mov.notes}"
                          </div>
                        )}
                      </td>

                      {/* Operator registry name */}
                      <td className="py-3 px-4 text-slate-400 font-medium font-sans">
                        {mov.operator}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div id="no-movements-found-period" className="p-12 text-center text-slate-500">
              <BarChart2 className="mx-auto text-slate-600 mb-2" size={32} />
              <p className="text-xs font-semibold text-slate-400">Nenhum registro encontrado no período selecionado</p>
              <p className="text-[10px] text-slate-500 mt-1">
                Tente ajustar os filtros de data, tipo de transação ou a caixa de busca textual.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
