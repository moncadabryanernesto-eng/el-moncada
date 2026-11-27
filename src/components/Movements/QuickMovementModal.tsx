import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Check, ArrowUpRight, ArrowDownRight, RefreshCw, AlertCircle } from 'lucide-react';

interface QuickMovementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickMovementModal: React.FC<QuickMovementModalProps> = ({ isOpen, onClose }) => {
  const { products, adjustStock } = useApp();

  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [type, setType] = useState<'in' | 'out' | 'adjustment'>('in');
  const [quantity, setQuantity] = useState<string>('10');
  const [reason, setReason] = useState('Recepción de pedido proveedor');

  if (!isOpen) return null;

  const currentProduct = products.find((p) => p.id === selectedProductId) || products[0];

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProduct) return;

    const numQty = parseInt(quantity, 10) || 0;
    if (numQty <= 0) return;

    const delta = type === 'in' ? numQty : -numQty;

    const success = adjustStock(
      currentProduct.id,
      delta,
      reason.trim() || (type === 'in' ? 'Entrada manual' : 'Salida manual'),
      type
    );

    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
              Control de Almacén
            </div>
            <h3 className="font-display text-base font-bold text-neutral-900">
              Registrar Movimiento Manual
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleApply} className="p-5 space-y-4 text-xs">
          {/* Product selector */}
          <div>
            <label className="block font-semibold text-neutral-800 mb-1">
              Producto *
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) — Stock actual: {p.stock} {p.unit}
                </option>
              ))}
            </select>
          </div>

          {/* Type Switcher */}
          <div>
            <label className="block font-semibold text-neutral-800 mb-1">
              Tipo de Operación
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-neutral-100 rounded-xl font-semibold">
              <button
                type="button"
                onClick={() => {
                  setType('in');
                  setReason('Recepción de pedido proveedor');
                }}
                className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1 ${
                  type === 'in'
                    ? 'bg-white text-emerald-800 shadow-2xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
                <span>Entrada (+)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('out');
                  setReason('Salida por merma / daño');
                }}
                className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1 ${
                  type === 'out'
                    ? 'bg-white text-rose-800 shadow-2xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <ArrowDownRight className="w-3.5 h-3.5 text-rose-600" />
                <span>Salida (-)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('adjustment');
                  setReason('Ajuste de conteo físico');
                }}
                className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1 ${
                  type === 'adjustment'
                    ? 'bg-white text-amber-800 shadow-2xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-600" />
                <span>Ajuste (±)</span>
              </button>
            </div>
          </div>

          {/* Quantity */}
          <div>
            <label className="block font-semibold text-neutral-800 mb-1">
              Cantidad de unidades
            </label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2 text-base font-bold font-mono-num bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>

          {/* Reason */}
          <div>
            <label className="block font-semibold text-neutral-800 mb-1">
              Motivo / Justificación
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="ej. Orden de compra #OC-2026-042"
              className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>

          {/* Submit */}
          <div className="pt-3 border-t border-neutral-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-semibold text-neutral-600 hover:text-neutral-900"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-neutral-900 text-white font-semibold rounded-lg hover:bg-neutral-800 transition-colors shadow-sm flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Registrar Movimiento</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
