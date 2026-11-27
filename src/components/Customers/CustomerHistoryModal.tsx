import React from 'react';
import { Customer, Sale } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  X,
  User,
  ShoppingBag,
  Calendar,
  CreditCard,
  Banknote,
  Send,
  Phone,
  Mail,
  MapPin,
  FileText,
  DollarSign,
  ArrowRight,
  Receipt,
  Sparkles
} from 'lucide-react';

interface CustomerHistoryModalProps {
  customer: Customer | null;
  onClose: () => void;
  onOpenPOSWithCustomer?: (customer: Customer) => void;
}

export const CustomerHistoryModal: React.FC<CustomerHistoryModalProps> = ({
  customer,
  onClose,
  onOpenPOSWithCustomer,
}) => {
  const { sales, setActiveSaleReceipt } = useApp();

  if (!customer) return null;

  // Filter sales matching this customer
  const customerSales = sales.filter(
    (s) => s.customerId === customer.id || (s.customerName && s.customerName.toLowerCase() === customer.name.toLowerCase())
  );

  const avgTicket = customer.ordersCount > 0 ? customer.totalPurchases / customer.ordersCount : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-white dark:bg-[#16181d] rounded-3xl shadow-2xl border border-neutral-200/90 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Banner */}
        <div className="p-6 border-b border-neutral-100 dark:border-neutral-800 flex items-start justify-between bg-neutral-50/60 dark:bg-[#1c1f26]/60">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center font-display font-bold text-lg shadow-xs shrink-0">
              {customer.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-xl font-bold text-neutral-900 dark:text-white tracking-tight">
                  {customer.name}
                </h2>
                {customer.tier === 'vip' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                    ⭐ VIP · 10% dto
                  </span>
                )}
                {customer.tier === 'frecuente' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                    🎖️ Frecuente · 5% dto
                  </span>
                )}
                {customer.tier === 'regular' && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                    Regular
                  </span>
                )}
              </div>

              {/* Contact meta */}
              <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-neutral-500 dark:text-neutral-400 mt-1.5">
                {customer.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3 text-neutral-400" />
                    {customer.phone}
                  </span>
                )}
                {customer.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="w-3 h-3 text-neutral-400" />
                    {customer.email}
                  </span>
                )}
                {customer.taxId && (
                  <span className="flex items-center gap-1 font-mono-num">
                    <FileText className="w-3 h-3 text-neutral-400" />
                    {customer.taxId}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Financial KPI ribbon */}
        <div className="grid grid-cols-3 border-b border-neutral-100 dark:border-neutral-800 divide-x divide-neutral-100 dark:divide-neutral-800 bg-white dark:bg-[#16181d]">
          <div className="p-4 text-center">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-neutral-400 dark:text-neutral-500 block mb-0.5">
              Compras Totales (LTV)
            </span>
            <span className="font-mono-num text-lg font-bold text-neutral-900 dark:text-white">
              ${customer.totalPurchases.toFixed(2)}
            </span>
          </div>
          <div className="p-4 text-center">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-neutral-400 dark:text-neutral-500 block mb-0.5">
              Órdenes Realizadas
            </span>
            <span className="font-mono-num text-lg font-bold text-neutral-900 dark:text-white">
              {customer.ordersCount}
            </span>
          </div>
          <div className="p-4 text-center">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-neutral-400 dark:text-neutral-500 block mb-0.5">
              Ticket Promedio
            </span>
            <span className="font-mono-num text-lg font-bold text-neutral-900 dark:text-white">
              ${avgTicket.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Customer notes if any */}
        {customer.notes && (
          <div className="px-6 py-3 bg-amber-50/50 dark:bg-amber-950/20 border-b border-amber-100/60 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-300 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Preferencias comerciales: </span>
              <span>{customer.notes}</span>
            </div>
          </div>
        )}

        {/* Orders list */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-neutral-900 dark:text-white">
              Historial de Ventas Registradas ({customerSales.length})
            </h3>
            {onOpenPOSWithCustomer && (
              <button
                onClick={() => {
                  onClose();
                  onOpenPOSWithCustomer(customer);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 rounded-lg transition-colors shadow-2xs"
              >
                <span>Nueva Venta en POS</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
              </button>
            )}
          </div>

          {customerSales.length === 0 ? (
            <div className="py-10 text-center text-neutral-400 dark:text-neutral-500">
              <Receipt className="w-8 h-8 stroke-1 mx-auto mb-2 text-neutral-300 dark:text-neutral-700" />
              <p className="text-xs font-medium">No hay ventas registradas aún para este cliente</p>
              <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-0.5">
                Las ventas asignadas en el POS se listarán aquí en tiempo real
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {customerSales.map((sale) => (
                <div
                  key={sale.id}
                  className="p-4 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/40 dark:bg-[#1c1f26]/40 hover:bg-neutral-50 dark:hover:bg-[#1c1f26] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num font-bold text-xs text-neutral-900 dark:text-white">
                        {sale.folio}
                      </span>
                      <span className="text-[11px] text-neutral-400 dark:text-neutral-500">·</span>
                      <span className="text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-neutral-400" />
                        {new Date(sale.timestamp).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    {/* Items preview */}
                    <div className="text-xs text-neutral-600 dark:text-neutral-300 line-clamp-1">
                      {sale.items.map((it) => `${it.quantity}x ${it.productName}`).join(', ')}
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-neutral-400 dark:text-neutral-500">
                      <span>Cajero: <strong className="text-neutral-700 dark:text-neutral-200">{sale.cashier}</strong></span>
                      <span>·</span>
                      <span className="capitalize">{sale.paymentMethod}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-neutral-200 dark:border-neutral-800">
                    <div className="text-right">
                      <div className="font-mono-num font-extrabold text-sm text-neutral-900 dark:text-white">
                        ${sale.total.toFixed(2)}
                      </div>
                      {sale.discount > 0 && (
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                          Dto: -${sale.discount.toFixed(2)}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => setActiveSaleReceipt(sale)}
                      className="px-2.5 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
                      title="Ver Comprobante"
                    >
                      Ticket
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
