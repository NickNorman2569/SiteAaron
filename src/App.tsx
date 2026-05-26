/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Package, 
  ClipboardList, 
  LayoutDashboard, 
  FolderLock, 
  User, 
  ShieldCheck, 
  Activity, 
  Scan, 
  LogOut, 
  Menu, 
  X,
  Plus
} from 'lucide-react';
import { Product, Movement, Category, ActiveTab } from './types';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES, INITIAL_MOVEMENTS } from './data/mockData';

// Component imports
import Dashboard from './components/Dashboard';
import InventoryManager from './components/InventoryManager';
import MovementForm from './components/MovementForm';
import Reports from './components/Reports';
import ScannerModal from './components/ScannerModal';

export default function App() {
  // Navigation layout
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // States with LocalStorage backups
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Scanning Modal States
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerCallback, setScannerCallback] = useState<((barcode: string) => void) | null>(null);

  // Load state on mount
  useEffect(() => {
    try {
      const storedProducts = localStorage.getItem('estoque_produtos');
      const storedMovements = localStorage.getItem('estoque_movimentacoes');
      const storedCategories = localStorage.getItem('estoque_categorias');

      if (storedProducts) {
        setProducts(JSON.parse(storedProducts));
      } else {
        setProducts(INITIAL_PRODUCTS);
        localStorage.setItem('estoque_produtos', JSON.stringify(INITIAL_PRODUCTS));
      }

      if (storedMovements) {
        setMovements(JSON.parse(storedMovements));
      } else {
        setMovements(INITIAL_MOVEMENTS);
        localStorage.setItem('estoque_movimentacoes', JSON.stringify(INITIAL_MOVEMENTS));
      }

      if (storedCategories) {
        setCategories(JSON.parse(storedCategories));
      } else {
        setCategories(INITIAL_CATEGORIES);
        localStorage.setItem('estoque_categorias', JSON.stringify(INITIAL_CATEGORIES));
      }
    } catch (e) {
      console.error('Failed to load storage assets, loading fallbacks.', e);
      setProducts(INITIAL_PRODUCTS);
      setMovements(INITIAL_MOVEMENTS);
      setCategories(INITIAL_CATEGORIES);
    }
  }, []);

  // Sync utilities
  const syncProductsToStorage = (updatedProducts: Product[]) => {
    setProducts(updatedProducts);
    localStorage.setItem('estoque_produtos', JSON.stringify(updatedProducts));
  };

  const syncMovementsToStorage = (updatedMovements: Movement[]) => {
    setMovements(updatedMovements);
    localStorage.setItem('estoque_movimentacoes', JSON.stringify(updatedMovements));
  };

  // Callback helper to trigger Barcode Scanner on any field
  const handleOpenScanner = (onScanSuccess: (barcode: string) => void) => {
    setScannerCallback(() => onScanSuccess);
    setIsScannerOpen(true);
  };

  const handleScanDetected = (barcode: string) => {
    if (scannerCallback) {
      scannerCallback(barcode);
    }
    setIsScannerOpen(false);
    setScannerCallback(null);
  };

  // Add Product (Cadastro de novo material)
  const handleAddProduct = (newProd: Omit<Product, 'id' | 'updatedAt'>) => {
    const id = `prod-${Date.now()}`;
    const product: Product = {
      ...newProd,
      id,
      updatedAt: new Date().toISOString()
    };
    
    const updated = [...products, product];
    syncProductsToStorage(updated);
  };

  // Edit Product properties
  const handleEditProduct = (id: string, updatedFields: Partial<Product>) => {
    const updated = products.map(p => {
      if (p.id === id) {
        return {
          ...p,
          ...updatedFields,
          updatedAt: new Date().toISOString()
        };
      }
      return p;
    });
    syncProductsToStorage(updated);
  };

  // Delete Product
  const handleDeleteProduct = (id: string) => {
    const updated = products.filter(p => p.id !== id);
    syncProductsToStorage(updated);
    
    // Alert logs cleanup (Optional: clean movements or let them show in old records)
  };

  // Add Movement (Entrada & Saída logic)
  const handleAddMovement = (newMov: Omit<Movement, 'id' | 'date'>) => {
    const movId = `mov-${Date.now()}`;
    const movement: Movement = {
      ...newMov,
      id: movId,
      date: new Date().toISOString()
    };

    // Update product quantity accordingly (allow negative stock values)
    const updatedProducts = products.map(p => {
      if (p.id === movement.productId) {
        const factor = movement.type === 'entrada' ? 1 : -1;
        const finalQuantity = p.quantity + (movement.quantity * factor);
        return {
          ...p,
          quantity: finalQuantity,
          updatedAt: new Date().toISOString()
        };
      }
      return p;
    });

    // Save movements and products
    syncProductsToStorage(updatedProducts);
    const updatedMovements = [movement, ...movements];
    syncMovementsToStorage(updatedMovements);
  };

  // Reset demo databases to original status
  const handleResetDemoData = () => {
    if (confirm('Deseja realmente restaurar os dados de demonstração originais? Isso apagará todas as modificações atuais do estoque.')) {
      setProducts(INITIAL_PRODUCTS);
      setMovements(INITIAL_MOVEMENTS);
      setCategories(INITIAL_CATEGORIES);
      localStorage.setItem('estoque_produtos', JSON.stringify(INITIAL_PRODUCTS));
      localStorage.setItem('estoque_movimentacoes', JSON.stringify(INITIAL_MOVEMENTS));
      localStorage.setItem('estoque_categorias', JSON.stringify(INITIAL_CATEGORIES));
      setActiveTab('dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row font-sans text-slate-100 antialiased selection:bg-emerald-500 selection:text-white">
      
      {/* Mobile Top Navigation Header */}
      <header className="md:hidden bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-600 rounded-lg text-white">
            <Package size={18} />
          </div>
          <span className="font-bold text-sm tracking-tight">EstoqueFácil</span>
        </div>
        
        <button 
          id="mobile-menu-toggle-btn"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-1 px-2 hover:bg-slate-800 rounded-lg transition-colors"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Sidebar Navigation Layout for Large screens */}
      <aside className={`w-full md:w-64 bg-slate-900 text-slate-300 md:min-h-screen flex flex-col border-r border-slate-800 shrink-0 select-none z-30 transition-all ${
        isMobileMenuOpen ? 'fixed inset-x-0 top-[61px] bottom-0 md:relative md:top-0' : 'hidden md:flex'
      }`}>
        
        {/* Brand visual header inside sidebar */}
        <div className="p-6 border-b border-slate-800 hidden md:flex items-center gap-3">
          <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-md border border-emerald-500">
            <Package size={20} />
          </div>
          <div>
            <span className="block font-black text-rose-50 text-base tracking-tight leading-none">EstoqueFácil</span>
            <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-widest font-semibold mt-1 inline-block">MPE Corporativo</span>
          </div>
        </div>

        {/* User parameters header */}
        <div className="p-4 bg-slate-950/40 border-b border-slate-800/50 px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 font-extrabold text-xs font-mono border border-emerald-300">
            NP
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-200 truncate leading-tight">Nícolas Pão</p>
            <p className="text-[9px] text-slate-500 font-mono flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shrink-0"></span>
              Administrador
            </p>
          </div>
        </div>

        {/* Secondary navigation loops */}
        <nav className="flex-1 p-4 space-y-1.5 focus:outline-none">
          
          {/* Dashboard Tab */}
          <button
            id="tab-dashboard-btn"
            onClick={() => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold font-sans transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/10 hover:bg-emerald-600'
                : 'hover:bg-slate-800 hover:text-slate-200 text-slate-400'
            }`}
          >
            <LayoutDashboard size={16} />
            Dashboard Geral
          </button>

          {/* Inventory Manager Tab */}
          <button
            id="tab-inventory-btn"
            onClick={() => { setActiveTab('inventory'); setIsMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold font-sans transition-all cursor-pointer ${
              activeTab === 'inventory'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/10 hover:bg-emerald-600'
                : 'hover:bg-slate-800 hover:text-slate-200 text-slate-400'
            }`}
          >
            <Package size={16} />
            Gerenciador Estoque
          </button>

          {/* Movement Forms Tab */}
          <button
            id="tab-movements-btn"
            onClick={() => { setActiveTab('movements'); setIsMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold font-sans transition-all cursor-pointer ${
              activeTab === 'movements'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/10 hover:bg-emerald-600'
                : 'hover:bg-slate-800 hover:text-slate-200 text-slate-400'
            }`}
          >
            <ClipboardList size={16} />
            Lançar Movimentação
          </button>

          {/* Reports audits Tab */}
          <button
            id="tab-reports-btn"
            onClick={() => { setActiveTab('reports'); setIsMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold font-sans transition-all cursor-pointer ${
              activeTab === 'reports'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/10 hover:bg-emerald-600'
                : 'hover:bg-slate-800 hover:text-slate-200 text-slate-400'
            }`}
          >
            <BarChart3 size={16} />
            Relatórios & Auditoria
          </button>

          <div className="pt-4 border-t border-slate-800/80 my-4"></div>

          {/* Quick camera trigger inside sidebar menu */}
          <button
            id="sidebar-scan-btn"
            onClick={() => {
              setIsMobileMenuOpen(false);
              // Opens scanner with generic console logger or auto filter callback if in inventory
              handleOpenScanner((scanned) => {
                alert(`Código lido: "${scanned}". Vá para a tela de 'Lançar Movimentação' ou 'Gerenciador de Estoque' para interagir com esse produto de forma automatizada.`);
              });
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-slate-400 hover:bg-emerald-950/40 hover:text-emerald-400 border border-dashed border-slate-850 hover:border-emerald-800/60 transition-all cursor-pointer"
          >
            <Scan size={16} className="animate-pulse" />
            Scanner de Código rpd
          </button>

        </nav>

        {/* Sidebar utility footer actions */}
        <div className="p-4 border-t border-slate-800/60 bg-slate-950/20 text-[10px] space-y-2">
          <div className="text-slate-500 font-mono text-center">
            Sincronização Ativa: <strong>LocalStorage</strong>
          </div>
          <button
            id="reset-demo-btn"
            onClick={handleResetDemoData}
            className="w-full py-2 bg-slate-800/60 hover:bg-rose-950/30 text-slate-400 hover:text-rose-400 rounded-lg text-[9px] font-mono tracking-tight transition-all uppercase font-bold"
          >
            Resetar Dados Demo
          </button>
        </div>

      </aside>

      {/* Main Container */}
      <main className="flex-1 flex flex-col min-w-0 max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        
        {/* Real-time system monitoring header banner */}
        <div className="flex justify-between items-center bg-slate-900 p-4.5 rounded-2xl border border-slate-800/80 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-slate-950 text-emerald-400 rounded-lg shrink-0 border border-slate-800">
              <Activity size={15} className="animate-pulse" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200 leading-none">Estação de Trabalho</p>
              <p className="text-[10px] text-slate-400 font-mono mt-1">Terminal: {window.location.host || 'Iframe AI Studio'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 divide-x divide-slate-800">
            <div className="text-right hidden sm:block">
              <p className="text-[8px] text-slate-400 uppercase font-bold font-mono tracking-wider">Servidor Status</p>
              <p className="text-[10px] text-emerald-400 font-bold font-mono flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                Operacional
              </p>
            </div>
            
            <div className="text-right ps-3">
              <p className="text-[8px] text-slate-400 uppercase font-bold font-mono tracking-wider">Localidade</p>
              <p className="text-[10px] text-slate-300 font-mono mt-0.5">Brasil (GMT-3)</p>
            </div>
          </div>
        </div>

        {/* Dynamic Inner Tab Switching */}
        <div className="flex-1">
          {activeTab === 'dashboard' && (
            <Dashboard 
              products={products} 
              movements={movements} 
              onNavigate={(tab) => {
                if (tab === 'inventory') setActiveTab('inventory');
                if (tab === 'movements') setActiveTab('movements');
              }}
              onOpenQuickScan={() => {
                handleOpenScanner((scanned) => {
                  // Direct navigation callback
                  const matched = products.find(p => p.barcode === scanned || p.sku === scanned);
                  if (matched) {
                    alert(`Produto Identificado: "${matched.name}". Exibindo ele agora no gerenciador.`);
                    setActiveTab('inventory');
                    // We can pass states to filter but showing it is already extremely clear.
                  } else {
                    alert(`O código de barras lido foi "${scanned}". Nenhum material cadastrado com esse código.`);
                  }
                });
              }}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryManager 
              products={products} 
              categories={categories}
              onAddProduct={handleAddProduct}
              onEditProduct={handleEditProduct}
              onDeleteProduct={handleDeleteProduct}
              onOpenScan={handleOpenScanner}
            />
          )}

          {activeTab === 'movements' && (
            <MovementForm 
              products={products}
              onAddMovement={handleAddMovement}
              onOpenScan={handleOpenScanner}
            />
          )}

          {activeTab === 'reports' && (
            <Reports 
              movements={movements}
              products={products}
            />
          )}
        </div>

        {/* Global simple informative Footer panel */}
        <footer className="text-center text-[10px] text-slate-500 pt-8 pb-4 font-mono leading-relaxed border-t border-slate-800/80">
          <p>© 2026 ControleFácil Soluções Ltda. Sistema de Estoque Inteligente para Pequenas Empresas.</p>
          <p className="mt-1">Desenvolvido em conformidade com as diretivas de faturamento e auditoria de inventário em tempo real.</p>
        </footer>

      </main>

      {/* Global integrated camera barcode scanner screen modal */}
      <ScannerModal 
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={handleScanDetected}
        productsList={products}
      />

    </div>
  );
}
