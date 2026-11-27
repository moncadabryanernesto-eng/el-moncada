import React, { useState } from 'react';
import { Sale } from '../../types';
import { X, CheckCircle, Printer, Copy, Check, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface ReceiptModalProps {
  sale: Sale | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ sale, onClose }) => {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);

  if (!sale) return null;

  const handleCopy = () => {
    const text = `COMPROBANTE ${sale.folio}\nFecha: ${new Date(sale.timestamp).toLocaleString()}\nCajero: ${sale.cashier}\nCliente: ${sale.customerName || 'Mostrador'}\n` +
      sale.items.map((i) => `${i.quantity}x ${i.productName} - $${i.total.toFixed(2)}`).join('\n') +
      `\nTotal: $${sale.total.toFixed(2)} (${sale.paymentMethod.toUpperCase()})`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast('Resumen del comprobante copiado al portapapeles', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const paymentLabels = {
    card: 'Tarjeta de Crédito / Débito',
    cash: 'Efectivo',
    transfer: 'Transferencia Bancaria',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#16181d] w-full max-w-md rounded-2xl shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col">
        {/* Success Banner */}
        <div className="bg-neutral-900 dark:bg-black text-white p-6 text-center relative border-b border-neutral-800">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-lg text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-3">
            <CheckCircle className="w-7 h-7" />
          </div>

          <h3 className="font-display text-xl font-bold">¡Venta Registrada con Éxito!</h3>
          <p className="text-xs text-neutral-400 mt-1 font-mono-num">
            Folio Oficial: {sale.folio}
          </p>
        </div>

        {/* Receipt Slip Body */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Metadata */}
          <div className="grid grid-cols-2 gap-2 text-xs pb-3 border-b border-neutral-200/80 dark:border-neutral-800">
            <div>
              <span className="text-neutral-400 dark:text-neutral-500">Fecha y Hora:</span>
              <div className="font-mono-num font-medium text-neutral-800 dark:text-neutral-200">
                {new Date(sale.timestamp).toLocaleString('es-ES', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
            <div>
              <span className="text-neutral-400 dark:text-neutral-500">Atendido por:</span>
              <div className="font-medium text-neutral-800 dark:text-neutral-200">{sale.cashier}</div>
            </div>
            <div className="col-span-2">
              <span className="text-neutral-400 dark:text-neutral-500">Cliente:</span>
              <div className="font-medium text-neutral-800 dark:text-neutral-200 flex items-center gap-2 flex-wrap">
                <span>{sale.customerName || 'Cliente Mostrador'}</span>
                {sale.customerTier === 'vip' && (
                  <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950 px-1.5 py-0.5 rounded border border-amber-300 dark:border-amber-800">
                    ⭐ VIP
                  </span>
                )}
                {sale.customerTier === 'frecuente' && (
                  <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-300 dark:border-emerald-800">
                    🎖️ Frecuente
                  </span>
                )}
                {sale.customerPhone && (
                  <span className="text-[11px] text-neutral-400 dark:text-neutral-500 font-mono-num">
                    · {sale.customerPhone}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Line items */}
          <div className="space-y-2 py-2 border-b border-neutral-200/80 dark:border-neutral-800">
            <div className="text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
              Detalle de Productos
            </div>
            {sale.items.map((item, idx) => (
              <div key={idx} className="flex items-start justify-between text-xs">
                <div>
                  <div className="font-semibold text-neutral-900 dark:text-white">{item.productName}</div>
                  <div className="text-[11px] text-neutral-400 dark:text-neutral-500 font-mono-num">
                    {item.quantity} x ${item.unitPrice.toFixed(2)} · {item.sku}
                  </div>
                </div>
                <div className="font-mono-num font-bold text-neutral-900 dark:text-white">
                  ${item.total.toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          {/* Financial summary */}
          <div className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
            <div className="flex justify-between">
              <span>Subtotal neto</span>
              <span className="font-mono-num text-neutral-900 dark:text-neutral-200">${sale.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Impuestos (IVA 21%)</span>
              <span className="font-mono-num text-neutral-900 dark:text-neutral-200">${sale.tax.toFixed(2)}</span>
            </div>
            {sale.discount > 0 && (
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-medium">
                <span>Descuento aplicado</span>
                <span className="font-mono-num">-${sale.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-neutral-200 dark:border-neutral-800 text-sm font-bold text-neutral-900 dark:text-white">
              <span>Total Pagado</span>
              <span className="font-mono-num font-display text-base">
                ${sale.total.toFixed(2)}
              </span>
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400 pt-1">
              Método: <span className="font-medium text-neutral-800 dark:text-neutral-200">{paymentLabels[sale.paymentMethod]}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-neutral-50 dark:bg-[#1c1f26] border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              onClick={handleCopy}
              className="px-3 py-2 text-xs font-semibold bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-xl text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-2 text-xs font-semibold bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-xl text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 rounded-xl transition-colors shadow-2xs"
          >
            Nueva Venta
          </button>
        </div>
      </div>
    </div>
  );
};
