import React, { useState } from 'react';
import { useApp, AppView } from '../../context/AppContext';
import {
  Layers,
  LogOut,
  Menu,
  Plus,
  RotateCcw,
  Sparkles,
  User,
  X,
  ChevronDown,
  Sun,
  Moon
} from 'lucide-react';

interface TopNavProps {
  onOpenNewProduct: () => void;
  onOpenSuppliers: () => void;
  onOpenCashShift: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  onOpenNewProduct,
  onOpenSuppliers,
  onOpenCashShift,
}) => {
  const {
    currentView,
    setCurrentView,
    currentUser,
    setCurrentUser,
    availableUsers,
    resetToDemoData,
    products,
    currentShift,
    logout,
    theme,
    toggleTheme,
  } = useApp();

  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Check low stock count for subtle indicator
  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;

  const navItems: { id: AppView; label: string; badge?: number }[] = [
    { id: 'operations', label: 'Centro de Operaciones' },
    { id: 'catalog', label: 'Inventario Inteligente', badge: lowStockCount > 0 ? lowStockCount : undefined },
    { id: 'pos', label: 'Punto de Venta (POS)' },
    { id: 'movements', label: 'Movimientos' },
    { id: 'customers', label: 'Clientes & CRM' },
    { id: 'reports', label: 'Análisis & Reportes' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#12141a]/90 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Zone 1: Single Wordmark */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentView('operations')}
              className="text-left group flex items-center gap-2.5 focus:outline-none"
            >
              <div className="w-8 h-8 rounded-lg bg-neutral-900 dark:bg-white flex items-center justify-center text-white dark:text-neutral-950 font-bold text-sm tracking-tighter shadow-sm group-hover:scale-105 transition-transform">
                NX
              </div>
              <span className="font-display text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                NEXO
              </span>
            </button>
            <span className="hidden sm:inline-block text-xs text-neutral-400 dark:text-neutral-500 font-mono-num pl-2 border-l border-neutral-200 dark:border-neutral-800">
              v2.4
            </span>
          </div>

          {/* Zone 2: Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`relative px-3.5 py-1.5 text-sm font-medium transition-all duration-150 rounded-md flex items-center gap-1.5 whitespace-nowrap ${
                    isActive
                      ? 'text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-800/80 font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                  }`}
                >
                  {item.label}
                  {item.badge !== undefined && (
                    <span className="w-2 h-2 rounded-full bg-amber-500" title={`${item.badge} productos en stock bajo`} />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Quick Action & User Profile */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Quick action button */}
            <button
              onClick={onOpenNewProduct}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nuevo Producto</span>
            </button>

            {/* Cash shift / Arqueo button */}
            <button
              onClick={onOpenCashShift}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                currentShift
                  ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'
                  : 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60'
              }`}
              title="Cierre y Arqueo de Caja (Corte X / Z)"
            >
              <span className={`w-2 h-2 rounded-full ${currentShift ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span className="hidden sm:inline">{currentShift ? 'Caja Abierta' : 'Abrir Caja'}</span>
              <span className="sm:hidden">Caja</span>
            </button>

            {/* Providers / Categories drawer trigger */}
            <button
              onClick={onOpenSuppliers}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 bg-white dark:bg-[#16181d] border border-neutral-200 dark:border-neutral-800 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
              title="Gestión de Categorías y Proveedores"
            >
              <Layers className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
              <span>Proveedores & Cat.</span>
            </button>

            {/* Theme Toggle Button (Dark / Light) */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#16181d] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              title={theme === 'dark' ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
              aria-label="Alternar tema"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 animate-in spin-in-180 duration-200" />
              ) : (
                <Moon className="w-4 h-4 text-neutral-600 animate-in spin-in-180 duration-200" />
              )}
            </button>

            {/* User Operator Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#16181d] hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors focus:outline-none"
              >
                <div className="w-7 h-7 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center text-xs font-bold tracking-tight">
                  {currentUser.initials}
                </div>
                <div className="hidden xl:block text-left text-xs leading-none mr-1">
                  <div className="font-semibold text-neutral-900 dark:text-neutral-100">{currentUser.name.split(' ')[0]}</div>
                  <div className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate max-w-[90px]">{currentUser.role.split(' ')[0]}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
              </button>

              {userDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setUserDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#16181d] rounded-2xl shadow-xl border border-neutral-200 dark:border-neutral-800 py-2 z-30 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800/80">
                      <p className="text-xs text-neutral-400 font-medium">Operador Activo</p>
                      <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{currentUser.name}</p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">{currentUser.role}</p>
                    </div>

                    <div className="py-1">
                      <p className="px-3 pt-2 pb-1 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                        Cambiar Operador
                      </p>
                      {availableUsers.map((u) => (
                        <button
                          key={u.id}
                          onClick={() => {
                            setCurrentUser(u);
                            setUserDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-800/60 transition-colors ${
                            u.id === currentUser.id ? 'bg-neutral-50 dark:bg-neutral-800/80 font-semibold text-neutral-900 dark:text-white' : 'text-neutral-700 dark:text-neutral-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 flex items-center justify-center text-[10px] font-bold">
                              {u.initials}
                            </span>
                            <span>{u.name}</span>
                          </div>
                          {u.id === currentUser.id && (
                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">Activo</span>
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Quick Theme Switch inside dropdown */}
                    <div className="border-t border-neutral-100 dark:border-neutral-800 px-3 py-2">
                      <button
                        onClick={() => {
                          toggleTheme();
                          setUserDropdownOpen(false);
                        }}
                        className="w-full flex items-center justify-between text-xs text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white"
                      >
                        <span className="flex items-center gap-2">
                          {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-neutral-500" />}
                          <span>Modo {theme === 'dark' ? 'Claro' : 'Oscuro'}</span>
                        </span>
                        <span className="text-[10px] uppercase font-mono-num text-neutral-400">
                          {theme}
                        </span>
                      </button>
                    </div>

                    <div className="border-t border-neutral-100 dark:border-neutral-800 pt-1 mt-1 space-y-0.5">
                      <button
                        onClick={() => {
                          resetToDemoData();
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center gap-2 rounded-lg"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-neutral-400" />
                        <span>Restablecer datos demo</span>
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 rounded-lg font-medium"
                      >
                        <LogOut className="w-3.5 h-3.5 text-rose-500" />
                        <span>Cerrar Sesión</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              aria-label="Abrir menú"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#12141a] px-4 pt-3 pb-5 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setCurrentView(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between ${
                currentView === item.id
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-semibold'
                  : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                  {item.badge} alertas
                </span>
              )}
            </button>
          ))}

          {/* Theme Switcher Mobile */}
          <button
            onClick={() => {
              toggleTheme();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 text-neutral-800 dark:text-neutral-200"
          >
            <div className="flex items-center gap-2">
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-neutral-600" />}
              <span>Tema: {theme === 'dark' ? 'Modo Oscuro' : 'Modo Claro'}</span>
            </div>
            <span className="text-xs text-neutral-400">Alternar</span>
          </button>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-col gap-2">
            <button
              onClick={() => {
                onOpenCashShift();
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border ${
                currentShift
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${currentShift ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span>{currentShift ? 'Cierre & Arqueo de Caja' : 'Abrir Turno de Caja'}</span>
            </button>
            <button
              onClick={() => {
                onOpenNewProduct();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 rounded-lg"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Producto</span>
            </button>
            <button
              onClick={() => {
                onOpenSuppliers();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 rounded-lg"
            >
              <Layers className="w-4 h-4" />
              <span>Proveedores & Categorías</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
