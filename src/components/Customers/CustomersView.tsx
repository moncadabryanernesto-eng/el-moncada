import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Customer, CustomerTier } from '../../types';
import { CustomerModal } from './CustomerModal';
import { CustomerHistoryModal } from './CustomerHistoryModal';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  ArrowUpDown,
  Phone,
  Mail,
  FileText,
  MapPin,
  Calendar,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  Edit2,
  Trash2,
  TrendingUp,
  Award
} from 'lucide-react';

interface CustomersViewProps {
  onSelectCustomerForPOS?: (customer: Customer) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({ onSelectCustomerForPOS }) => {
  const { customers, deleteCustomer, setCurrentView } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | CustomerTier>('all');
  const [sortBy, setSortBy] = useState<'spent' | 'orders' | 'recent' | 'name'>('spent');

  // Modals state
  const [modalOpen, setModalOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);
  const [historyCustomer, setHistoryCustomer] = useState<Customer | null>(null);

  // Compute metrics
  const totalCustomers = customers.length;
  const vipCustomersCount = customers.filter((c) => c.tier === 'vip').length;
  const frequentCustomersCount = customers.filter((c) => c.tier === 'frecuente').length;
  const totalLTV = customers.reduce((acc, c) => acc + c.totalPurchases, 0);
  const avgLTV = totalCustomers > 0 ? totalLTV / totalCustomers : 0;
  const activeBuyers = customers.filter((c) => c.ordersCount > 0).length;

  // Filter and sort customers
  const filteredCustomers = useMemo(() => {
    return customers
      .filter((c) => {
        if (tierFilter !== 'all' && c.tier !== tierFilter) return false;
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          (c.phone && c.phone.includes(q)) ||
          (c.email && c.email.toLowerCase().includes(q)) ||
          (c.taxId && c.taxId.toLowerCase().includes(q)) ||
          (c.notes && c.notes.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'spent') return b.totalPurchases - a.totalPurchases;
        if (sortBy === 'orders') return b.ordersCount - a.ordersCount;
        if (sortBy === 'recent') {
          const dateA = a.lastPurchaseDate ? new Date(a.lastPurchaseDate).getTime() : 0;
          const dateB = b.lastPurchaseDate ? new Date(b.lastPurchaseDate).getTime() : 0;
          return dateB - dateA;
        }
        return a.name.localeCompare(b.name);
      });
  }, [customers, tierFilter, searchQuery, sortBy]);

  const handleOpenNewCustomer = () => {
    setCustomerToEdit(null);
    setModalOpen(true);
  };

  const handleEditCustomer = (c: Customer) => {
    setCustomerToEdit(c);
    setModalOpen(true);
  };

  const handlePOSAction = (c: Customer) => {
    if (onSelectCustomerForPOS) {
      onSelectCustomerForPOS(c);
    } else {
      setCurrentView('pos');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-neutral-200/60 dark:border-neutral-800">
        <div>
          <div className="text-xs uppercase tracking-wider text-neutral-400 dark:text-neutral-500 font-semibold mb-1">
            CRM Ligero & Fidelización de Clientes
          </div>
          <h1 className="font-display text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
            Directorio de Clientes
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Gestión de perfiles, niveles de descuento comercial (VIP/Frecuente) e historial de compras en mostrador.
          </p>
        </div>

        <button
          onClick={handleOpenNewCustomer}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 text-xs font-semibold rounded-xl shadow-xs transition-all active:scale-[0.99] self-start sm:self-auto cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          <span>Registrar Cliente</span>
        </button>
      </div>

      {/* KPI Cards / Asymmetric Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Clientes */}
        <div className="bg-white dark:bg-[#16181d] p-5 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 shadow-2xs">
          <div className="flex items-center justify-between text-neutral-400 dark:text-neutral-500 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Cartera Total</span>
            <Users className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white">
            {totalCustomers}
          </div>
          <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
            {activeBuyers} con compras registradas
          </div>
        </div>

        {/* Clientes VIP */}
        <div className="bg-white dark:bg-[#16181d] p-5 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 shadow-2xs">
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Segmento VIP</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white">
            {vipCustomersCount}
          </div>
          <div className="text-[11px] text-amber-800 dark:text-amber-300 font-medium mt-1">
            10% dto preferente automático
          </div>
        </div>

        {/* Clientes Frecuentes */}
        <div className="bg-white dark:bg-[#16181d] p-5 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Frecuentes</span>
            <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white">
            {frequentCustomersCount}
          </div>
          <div className="text-[11px] text-emerald-800 dark:text-emerald-300 font-medium mt-1">
            5% dto fidelización en mostrador
          </div>
        </div>

        {/* LTV Promedio */}
        <div className="bg-white dark:bg-[#16181d] p-5 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 shadow-2xs">
          <div className="flex items-center justify-between text-neutral-400 dark:text-neutral-500 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Valor Promedio (LTV)</span>
            <TrendingUp className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-mono-num">
            ${avgLTV.toFixed(2)}
          </div>
          <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
            Gasto acumulado por cliente
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#16181d] p-4 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, teléfono, email, RFC o preferencias..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d] transition-colors"
          />
        </div>

        {/* Tier filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setTierFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              tierFilter === 'all'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950'
                : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
            }`}
          >
            Todos ({customers.length})
          </button>
          <button
            onClick={() => setTierFilter('vip')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1 ${
              tierFilter === 'vip'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800'
            }`}
          >
            <span>⭐ VIP ({vipCustomersCount})</span>
          </button>
          <button
            onClick={() => setTierFilter('frecuente')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1 ${
              tierFilter === 'frecuente'
                ? 'bg-emerald-700 text-white'
                : 'bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800'
            }`}
          >
            <span>🎖️ Frecuente ({frequentCustomersCount})</span>
          </button>
          <button
            onClick={() => setTierFilter('regular')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              tierFilter === 'regular'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950'
                : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
            }`}
          >
            Regular
          </button>
        </div>

        {/* Sort Selector */}
        <div className="flex items-center gap-2 shrink-0">
          <ArrowUpDown className="w-3.5 h-3.5 text-neutral-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-xs bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 rounded-xl px-2.5 py-1.5 font-medium text-neutral-700 dark:text-neutral-300 focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
          >
            <option value="spent">Mayor compra (LTV)</option>
            <option value="orders">Mayor cantidad de órdenes</option>
            <option value="recent">Compra más reciente</option>
            <option value="name">Alfabético (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Customer Grid */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-white dark:bg-[#16181d] p-12 rounded-3xl border border-neutral-200 dark:border-neutral-800 text-center text-neutral-400 dark:text-neutral-500">
          <Users className="w-10 h-10 stroke-1 mx-auto mb-2 text-neutral-300 dark:text-neutral-700" />
          <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">No se encontraron clientes</p>
          <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
            Intenta con otro término de búsqueda o registra un nuevo cliente en el botón superior.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCustomers.map((customer) => {
            const initials = customer.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .substring(0, 2)
              .toUpperCase();

            return (
              <div
                key={customer.id}
                className="bg-white dark:bg-[#16181d] rounded-2xl border border-neutral-200/90 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 p-5 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Top user row */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center font-display font-bold text-sm shadow-2xs shrink-0 ${
                          customer.tier === 'vip'
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                            : customer.tier === 'frecuente'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700'
                        }`}
                      >
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-sm text-neutral-900 dark:text-white truncate">
                          {customer.name}
                        </h3>
                        <div className="mt-0.5">
                          {customer.tier === 'vip' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
                              ⭐ VIP · 10% dto
                            </span>
                          )}
                          {customer.tier === 'frecuente' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                              🎖️ Frecuente · 5% dto
                            </span>
                          )}
                          {customer.tier === 'regular' && (
                            <span className="text-[10px] text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-full">
                              Regular (0% dto)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quick actions menu */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleEditCustomer(customer)}
                        className="p-1.5 text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
                        title="Editar cliente"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`¿Eliminar cliente ${customer.name}?`)) {
                            deleteCustomer(customer.id);
                          }
                        }}
                        className="p-1.5 text-neutral-400 dark:text-neutral-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                        title="Eliminar cliente"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Contact details */}
                  <div className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400 my-3">
                    {customer.phone && (
                      <div className="flex items-center gap-2 truncate">
                        <Phone className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        <span className="truncate">{customer.phone}</span>
                      </div>
                    )}
                    {customer.email && (
                      <div className="flex items-center gap-2 truncate">
                        <Mail className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        <span className="truncate">{customer.email}</span>
                      </div>
                    )}
                    {customer.taxId && (
                      <div className="flex items-center gap-2 truncate font-mono-num text-[11px]">
                        <FileText className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        <span className="truncate">{customer.taxId}</span>
                      </div>
                    )}
                  </div>

                  {/* Notes snippet */}
                  {customer.notes && (
                    <div className="p-2.5 bg-neutral-50 dark:bg-[#1c1f26] rounded-xl border border-neutral-200/60 dark:border-neutral-800 text-[11px] text-neutral-600 dark:text-neutral-400 mb-3 line-clamp-2">
                      <span className="font-semibold text-neutral-700 dark:text-neutral-300">Nota: </span>
                      {customer.notes}
                    </div>
                  )}
                </div>

                {/* Bottom stats and action bar */}
                <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 mt-2">
                  <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-neutral-400 dark:text-neutral-500 block">
                        Gasto Total
                      </span>
                      <span className="font-mono-num font-bold text-neutral-900 dark:text-white text-sm">
                        ${customer.totalPurchases.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-semibold text-neutral-400 dark:text-neutral-500 block">
                        Órdenes
                      </span>
                      <span className="font-mono-num font-bold text-neutral-900 dark:text-white text-sm">
                        {customer.ordersCount} compras
                      </span>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setHistoryCustomer(customer)}
                      className="w-full py-2 px-3 text-xs font-semibold text-neutral-700 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-800/80 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700 rounded-xl transition-colors text-center"
                    >
                      Ver Historial
                    </button>
                    <button
                      onClick={() => handlePOSAction(customer)}
                      className="w-full py-2 px-3 text-xs font-semibold text-white dark:text-neutral-950 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 rounded-xl transition-colors flex items-center justify-center gap-1 shadow-2xs"
                    >
                      <span>Vender en POS</span>
                      <ArrowRight className="w-3 h-3 text-emerald-400 dark:text-emerald-600" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Customer Modals */}
      <CustomerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        customerToEdit={customerToEdit}
      />

      <CustomerHistoryModal
        customer={historyCustomer}
        onClose={() => setHistoryCustomer(null)}
        onOpenPOSWithCustomer={handlePOSAction}
      />
    </div>
  );
};
