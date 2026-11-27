import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { X, ArrowDownRight, ArrowUpRight, RefreshCw, Check } from 'lucide-react';

interface StockAdjustModalProps {
  product: Product | null;
  onClose: () => void;
}

export const StockAdjustModal: React.FC<StockAdjustModalProps> = ({ product, onClose }) => {
  const { adjustStock } = useApp();

  if (!product) return null;

  const [mode, setMode] = useState<'in' | 'out' | 'set'>('in');
  const [quantity, setQuantity] = useState<string>('5');
  const [reason, setReason] = useState('Recepción de pedido proveedor');

  const numericQty = parseInt(quantity, 10) || 0;

  const computedNewStock =
    mode === 'in'
      ? product.stock + numericQty
      : mode === 'out'
      ? Math.max(0, product.stock - numericQty)
      : Math.max(0, numericQty);

  const delta = computedNewStock - product.stock;

  const defaultReasons = {
    in: [
      'Recepción de pedido proveedor',
      'Devolución de cliente',
      'Hallazgo en auditoría física',
      'Producción propia finalizada',
    ],
    out: [
      'Merma por daño o rotura',
      'Muestra comercial / exhibición',
      'Devolución a proveedor',
      'Descuadre de inventario',
    ],
    set: [
      'Inventario físico general',
      'Reconteo mensual',
      'Ajuste por cierre fiscal',
    ],
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (delta === 0) {
      onClose();
      return;
    }

    const type = delta > 0 ? 'in' : 'adjustment';
    adjustStock(product.id, delta, reason.trim(), type);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#16181d] w-full max-w-md rounded-2xl shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
              Movimiento de Almacén
            </div>
            <h3 className="font-display text-base font-bold text-neutral-900 dark:text-white">
              Ajustar Stock: {product.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleApply} className="p-5 space-y-4">
          {/* Mode Switcher */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode('in');
                setReason(defaultReasons.in[0]);
              }}
              className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                mode === 'in'
                  ? 'bg-white dark:bg-[#1c1f26] text-emerald-800 dark:text-emerald-400 shadow-2xs font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Entrada (+)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('out');
                setReason(defaultReasons.out[0]);
              }}
              className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                mode === 'out'
                  ? 'bg-white dark:bg-[#1c1f26] text-rose-800 dark:text-rose-400 shadow-2xs font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <ArrowDownRight className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>Salida (-)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('set');
                setReason(defaultReasons.set[0]);
                setQuantity(product.stock.toString());
              }}
              className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                mode === 'set'
                  ? 'bg-white dark:bg-[#1c1f26] text-neutral-900 dark:text-white shadow-2xs font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
              <span>Fijar Total</span>
            </button>
          </div>

          {/* Current vs New Stock Visualization */}
          <div className="p-4 bg-neutral-50 dark:bg-[#1c1f26] rounded-xl border border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-neutral-400 dark:text-neutral-500">Stock Actual</div>
              <div className="text-xl font-bold font-mono-num text-neutral-700 dark:text-neutral-300">
                {product.stock} {product.unit}
              </div>
            </div>

            <div className="text-xl text-neutral-300 dark:text-neutral-600">→</div>

            <div className="text-right">
              <div className="text-[11px] text-neutral-400 dark:text-neutral-500">Nuevo Stock Proyectado</div>
              <div
                className={`text-xl font-bold font-mono-num ${
                  computedNewStock === 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : computedNewStock <= product.minStock
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {computedNewStock} {product.unit}
              </div>
            </div>
          </div>

          {/* Quantity Input */}
          <div>
            <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
              {mode === 'set' ? 'Total Físico Exacto' : 'Cantidad a Modificar'}
            </label>
            <input
              type="number"
              min={mode === 'out' ? 1 : 0}
              max={mode === 'out' ? product.stock : 9999}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2 text-base font-bold font-mono-num bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
            />
          </div>

          {/* Reason presets */}
          <div>
            <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
              Motivo o Justificación del Movimiento
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white mb-2"
            />
            <div className="flex flex-wrap gap-1.5">
              {defaultReasons[mode].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReason(r)}
                  className={`text-[11px] px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                    reason === r
                      ? 'border-neutral-800 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950 font-semibold'
                      : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1c1f26] text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 text-xs font-semibold rounded-lg transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Aplicar Movimiento</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
