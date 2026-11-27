/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopNav } from './components/Navigation/TopNav';
import { OperationsCenter } from './components/Operations/OperationsCenter';
import { CatalogView } from './components/Catalog/CatalogView';
import { POSView } from './components/POS/POSView';
import { MovementsView } from './components/Movements/MovementsView';
import { CustomersView } from './components/Customers/CustomersView';
import { ReportsView } from './components/Analytics/ReportsView';
import { ProductModal } from './components/Catalog/ProductModal';
import { StockAdjustModal } from './components/Catalog/StockAdjustModal';
import { ReceiptModal } from './components/POS/ReceiptModal';
import { SuppliersModal } from './components/Suppliers/SuppliersModal';
import { QuickMovementModal } from './components/Movements/QuickMovementModal';
import { CashShiftModal } from './components/POS/CashShiftModal';
import { ShiftReceiptModal } from './components/POS/ShiftReceiptModal';
import { LoginScreen } from './components/Auth/LoginScreen';
import { ToastContainer } from './components/Common/ToastContainer';
import { Customer, Product } from './types';

const MainLayout: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    activeSaleReceipt,
    setActiveSaleReceipt,
    lastClosedShiftReport,
    setLastClosedShiftReport,
    isAuthenticated,
  } = useApp();

  // If operator session is not active, display modern terminal login
  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <ToastContainer />
      </>
    );
  }

  // Modal states
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const [stockAdjustProduct, setStockAdjustProduct] = useState<Product | null>(null);
  const [suppliersModalOpen, setSuppliersModalOpen] = useState(false);
  const [quickMovementModalOpen, setQuickMovementModalOpen] = useState(false);
  const [cashShiftModalOpen, setCashShiftModalOpen] = useState(false);

  // CRM to POS interaction
  const [selectedCustomerForPOS, setSelectedCustomerForPOS] = useState<Customer | null>(null);

  const handleOpenNewProduct = () => {
    setProductToEdit(null);
    setProductModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setProductToEdit(product);
    setProductModalOpen(true);
  };

  const handleOpenStockAdjust = (product: Product) => {
    setStockAdjustProduct(product);
  };

  const handleSelectCustomerForPOS = (customer: Customer) => {
    setSelectedCustomerForPOS(customer);
    setCurrentView('pos');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0c0e12] flex flex-col font-sans text-[#121417] dark:text-[#f3f4f6] selection:bg-neutral-900 selection:text-white dark:selection:bg-white dark:selection:text-neutral-950 transition-colors duration-200">
      {/* Top Contextual Navigation (No traditional sidebar) */}
      <TopNav
        onOpenNewProduct={handleOpenNewProduct}
        onOpenSuppliers={() => setSuppliersModalOpen(true)}
        onOpenCashShift={() => setCashShiftModalOpen(true)}
      />

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {currentView === 'operations' && (
          <OperationsCenter
            onOpenStockAdjust={handleOpenStockAdjust}
            onOpenNewProduct={handleOpenNewProduct}
            onOpenCashShift={() => setCashShiftModalOpen(true)}
          />
        )}

        {currentView === 'catalog' && (
          <CatalogView
            onOpenNewProduct={handleOpenNewProduct}
            onEditProduct={handleEditProduct}
            onOpenStockAdjust={handleOpenStockAdjust}
          />
        )}

        {currentView === 'pos' && (
          <POSView
            onOpenCashShift={() => setCashShiftModalOpen(true)}
            preSelectedCustomer={selectedCustomerForPOS}
            onClearPreSelectedCustomer={() => setSelectedCustomerForPOS(null)}
          />
        )}

        {currentView === 'movements' && (
          <MovementsView onOpenQuickMovement={() => setQuickMovementModalOpen(true)} />
        )}

        {currentView === 'customers' && (
          <CustomersView onSelectCustomerForPOS={handleSelectCustomerForPOS} />
        )}

        {currentView === 'reports' && (
          <ReportsView onOpenStockAdjust={handleOpenStockAdjust} />
        )}
      </main>

      {/* Quiet Non-Intrusive Footer */}
      <footer className="border-t border-neutral-200/80 dark:border-neutral-800 bg-white/60 dark:bg-[#12141a]/60 py-6 text-xs text-neutral-500 dark:text-neutral-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-neutral-900 dark:text-white">NEXO</span>
            <span>Plataforma de Operaciones de Comercio & Inventario</span>
          </div>
          <div className="flex items-center gap-4 text-neutral-400 dark:text-neutral-500">
            <span>Sistemas PYME</span>
            <span>·</span>
            <button
              onClick={() => setCashShiftModalOpen(true)}
              className="text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white font-medium underline"
            >
              Arqueo de Caja (Corte Z)
            </button>
            <span>·</span>
            <button
              onClick={() => setSuppliersModalOpen(true)}
              className="text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white font-medium underline"
            >
              Proveedores & Catálogo
            </button>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <ProductModal
        isOpen={productModalOpen}
        onClose={() => {
          setProductModalOpen(false);
          setProductToEdit(null);
        }}
        productToEdit={productToEdit}
      />

      <StockAdjustModal
        product={stockAdjustProduct}
        onClose={() => setStockAdjustProduct(null)}
      />

      <ReceiptModal
        sale={activeSaleReceipt}
        onClose={() => setActiveSaleReceipt(null)}
      />

      <SuppliersModal
        isOpen={suppliersModalOpen}
        onClose={() => setSuppliersModalOpen(false)}
      />

      <QuickMovementModal
        isOpen={quickMovementModalOpen}
        onClose={() => setQuickMovementModalOpen(false)}
      />

      <CashShiftModal
        isOpen={cashShiftModalOpen}
        onClose={() => setCashShiftModalOpen(false)}
      />

      <ShiftReceiptModal
        shift={lastClosedShiftReport}
        onClose={() => setLastClosedShiftReport(null)}
      />

      {/* Notification Toast Container */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
