import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { MovementType, Product } from '../../types';
import {
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  ShoppingCart,
  RefreshCw,
  Plus,
  Clock,
  User,
  Package,
  Calendar
} from 'lucide-react';

interface MovementsViewProps {
  onOpenQuickMovement: () => void;
}

export const MovementsView: React.FC<MovementsViewProps> = ({ onOpenQuickMovement }) => {
  const { movements } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | MovementType>('all');

  const filteredMovements = useMemo(() => {
    return movements.filter((m) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        m.productName.toLowerCase().includes(q) ||
        m.productSku.toLowerCase().includes(q) ||
        m.reason.toLowerCase().includes(q) ||
        m.user.toLowerCase().includes(q) ||
        (m.reference && m.reference.toLowerCase().includes(q));

      if (!matchesSearch) return false;
      if (selectedType !== 'all' && m.type !== selectedType) return false;

      return true;
    });
  }, [movements, searchQuery, selectedType]);

  const typeConfig = {
    in: {
      label: 'Entrada de producto',
      color: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      badgeColor: 'bg-emerald-600 text-white',
      icon: ArrowUpRight,
    },
    sale: {
      label: 'Venta realizada',
      color: 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white border-neutral-300 dark:border-neutral-700',
      badgeColor: 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950',
      icon: ShoppingCart,
    },
    out: {
      label: 'Salida de almacén',
      color: 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      badgeColor: 'bg-rose-600 text-white',
      icon: ArrowDownRight,
    },
    adjustment: {
      label: 'Ajuste de inventario',
      color: 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      badgeColor: 'bg-amber-600 text-white',
      icon: RefreshCw,
    },
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Title & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200/60 dark:border-neutral-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-white tracking-tight">
            Línea de Movimientos de Inventario
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Trazabilidad continua de compras, ventas y conciliaciones físicas en almacén.
          </p>
        </div>

        <button
          onClick={onOpenQuickMovement}
          className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 text-xs sm:text-sm font-semibold rounded-lg transition-colors shadow-sm flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Movimiento Manual</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#16181d] p-4 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por producto, SKU, responsable o folio..."
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d]"
            />
          </div>

          {/* Type filters */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              onClick={() => setSelectedType('all')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                selectedType === 'all'
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-semibold'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              Todos ({movements.length})
            </button>
            <button
              onClick={() => setSelectedType('in')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                selectedType === 'in'
                  ? 'bg-emerald-800 dark:bg-emerald-900 text-white font-semibold'
                  : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950'
              }`}
            >
              Entradas (+)
            </button>
            <button
              onClick={() => setSelectedType('sale')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                selectedType === 'sale'
                  ? 'bg-neutral-800 dark:bg-neutral-700 text-white font-semibold'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              Ventas
            </button>
            <button
              onClick={() => setSelectedType('adjustment')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                selectedType === 'adjustment'
                  ? 'bg-amber-800 dark:bg-amber-900 text-white font-semibold'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-950'
              }`}
            >
              Ajustes
            </button>
          </div>
        </div>
      </div>

      {/* Modern Activity Feed / Timeline */}
      <div className="bg-white dark:bg-[#16181d] rounded-2xl border border-neutral-200/90 dark:border-neutral-800 shadow-2xs p-6">
        {filteredMovements.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 dark:text-neutral-500">
            <Clock className="w-8 h-8 stroke-1 mx-auto mb-2 text-neutral-300 dark:text-neutral-700" />
            <p className="text-xs font-medium">No se encontraron movimientos registrados</p>
            <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-0.5">
              Prueba cambiando los filtros o registra un nuevo movimiento
            </p>
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-neutral-200 dark:before:bg-neutral-800">
            {filteredMovements.map((mov) => {
              const cfg = typeConfig[mov.type] || typeConfig.adjustment;
              const IconComp = cfg.icon;
              const isPositive = mov.quantity > 0;
              const formattedDate = new Date(mov.timestamp).toLocaleDateString('es-ES', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              });
              const formattedTime = new Date(mov.timestamp).toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div key={mov.id} className="relative group">
                  {/* Timeline node icon */}
                  <div
                    className={`absolute -left-6 sm:-left-8 top-1.5 w-7 h-7 rounded-full flex items-center justify-center text-white ring-4 ring-white dark:ring-[#16181d] shadow-2xs ${cfg.badgeColor}`}
                  >
                    <IconComp className="w-3.5 h-3.5" />
                  </div>

                  {/* Card Content */}
                  <div className="bg-neutral-50/60 dark:bg-[#1c1f26]/60 hover:bg-neutral-50 dark:hover:bg-[#1c1f26] rounded-xl p-4 border border-neutral-200/80 dark:border-neutral-800 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span
                          className={`font-mono-num font-extrabold text-base ${
                            isPositive ? 'text-emerald-700 dark:text-emerald-400' : 'text-neutral-900 dark:text-white'
                          }`}
                        >
                          {isPositive ? `+${mov.quantity}` : `${mov.quantity}`} unidades
                        </span>
                        <span className="text-neutral-400 dark:text-neutral-500 font-medium">—</span>
                        <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                          {cfg.label}
                        </span>
                      </div>

                      <div className="text-xs text-neutral-600 dark:text-neutral-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <strong className="text-neutral-900 dark:text-neutral-100">{mov.productName}</strong>
                        <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">·</span>
                        <span className="font-mono-num text-neutral-500 dark:text-neutral-400">{mov.productSku}</span>
                        {mov.reference && (
                          <>
                            <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">·</span>
                            <span className="font-mono-num text-neutral-700 dark:text-neutral-300 bg-neutral-200/60 dark:bg-neutral-800 px-1.5 py-0.2 rounded text-[11px]">
                              {mov.reference}
                            </span>
                          </>
                        )}
                      </div>

                      {/* Reason note */}
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 italic mt-0.5">
                        "{mov.reason}"
                      </p>
                    </div>

                    {/* Right column: stock progression, user & timestamp */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-neutral-200/60 dark:border-neutral-800 text-right shrink-0 gap-1">
                      {/* Stock shift progression */}
                      <div className="text-xs font-mono-num text-neutral-500 dark:text-neutral-400">
                        Stock: {mov.previousStock} →{' '}
                        <strong className="text-neutral-900 dark:text-white">{mov.newStock}</strong>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-neutral-700 dark:text-neutral-300">
                        <User className="w-3 h-3 text-neutral-400" />
                        <span>{mov.user}</span>
                      </div>

                      <div className="text-[11px] text-neutral-400 dark:text-neutral-500 font-mono-num flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>
                          {formattedDate}, {formattedTime}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
