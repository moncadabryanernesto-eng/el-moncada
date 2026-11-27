import React, { useState } from 'react';
import { CashShift } from '../../types';
import { X, CheckCircle2, AlertTriangle, Printer, Copy, Check, Lock, Coins, CreditCard, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface ShiftReceiptModalProps {
  shift: CashShift | null;
  onClose: () => void;
}

export const ShiftReceiptModal: React.FC<ShiftReceiptModalProps> = ({ shift, onClose }) => {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);

  if (!shift) return null;

  const isBalanced = Math.abs(shift.cashDifference || 0) < 0.01;
  const cashDiff = shift.cashDifference || 0;

  const handleCopy = () => {
    const text = `CORTE Z OFICIAL DE CAJA - FOLIO: ${shift.closingFolio}\n` +
      `Cajero: ${shift.cashierName}\n` +
      `Apertura: ${new Date(shift.openedAt).toLocaleString()}\n` +
      `Cierre: ${shift.closedAt ? new Date(shift.closedAt).toLocaleString() : 'N/A'}\n` +
      `Fondo Inicial: $${shift.initialCash.toFixed(2)}\n` +
      `Ventas Totales: $${(shift.totalSalesAmount || 0).toFixed(2)} (${shift.totalSalesCount || 0} tickets)\n` +
      `Efectivo Esperado: $${(shift.expectedCash || 0).toFixed(2)} | Físico: $${(shift.countedCash || 0).toFixed(2)}\n` +
      `Diferencia en Efectivo: ${cashDiff >= 0 ? '+' : ''}$${cashDiff.toFixed(2)} (${isBalanced ? 'CUADRADO EXACTO' : cashDiff > 0 ? 'SOBRANTE' : 'FALTANTE'})\n` +
      `Tarjetas Esperado: $${(shift.expectedCard || 0).toFixed(2)} | Contado: $${(shift.countedCard || 0).toFixed(2)}\n` +
      `Transferencias Esperado: $${(shift.expectedTransfer || 0).toFixed(2)} | Contado: $${(shift.countedTransfer || 0).toFixed(2)}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast('Resumen del corte Z copiado al portapapeles', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-neutral-900 text-white p-6 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-lg text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-3">
            <Lock className="w-6 h-6" />
          </div>

          <h3 className="font-display text-xl font-bold">Acta de Cierre de Caja (Corte Z)</h3>
          <p className="text-xs text-neutral-400 mt-1 font-mono-num">
            Folio Oficial: {shift.closingFolio}
          </p>
        </div>

        {/* Receipt Content */}
        <div className="p-6 space-y-4 overflow-y-auto text-xs text-neutral-700">
          {/* Status Result Tag */}
          <div
            className={`p-3 rounded-xl border flex items-center justify-between ${
              isBalanced
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : cashDiff > 0
                ? 'bg-sky-50 border-sky-200 text-sky-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {isBalanced ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600" />
              )}
              <span className="font-bold">
                {isBalanced
                  ? 'Arqueo Cuadrado al Céntimo'
                  : cashDiff > 0
                  ? 'Sobrante en Gaveta'
                  : 'Faltante en Gaveta'}
              </span>
            </div>
            <span className="font-mono-num font-bold text-sm">
              {cashDiff >= 0 ? `+$${cashDiff.toFixed(2)}` : `-$${Math.abs(cashDiff).toFixed(2)}`}
            </span>
          </div>

          {/* Metadata */}
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-neutral-100">
            <div>
              <span className="text-neutral-400 text-[11px]">Cajero Responsable:</span>
              <div className="font-bold text-neutral-900">{shift.cashierName}</div>
            </div>
            <div>
              <span className="text-neutral-400 text-[11px]">Tickets Emitidos:</span>
              <div className="font-mono-num font-bold text-neutral-900">{shift.totalSalesCount || 0} ventas</div>
            </div>
            <div>
              <span className="text-neutral-400 text-[11px]">Apertura:</span>
              <div className="font-mono-num text-[11px]">
                {new Date(shift.openedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            <div>
              <span className="text-neutral-400 text-[11px]">Cierre:</span>
              <div className="font-mono-num text-[11px]">
                {shift.closedAt ? new Date(shift.closedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
              </div>
            </div>
          </div>

          {/* Breakdown Table */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
              Conciliación por Medio de Pago
            </div>

            {/* Cash */}
            <div className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-200/80 space-y-1">
              <div className="flex items-center justify-between font-semibold text-neutral-900">
                <span className="flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-neutral-600" />
                  Efectivo Físico
                </span>
                <span className="font-mono-num">${(shift.countedCash || 0).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-neutral-500 font-mono-num">
                <span>Esperado sistema (con inicial ${shift.initialCash.toFixed(2)}):</span>
                <span>${(shift.expectedCash || 0).toFixed(2)}</span>
              </div>
            </div>

            {/* Card */}
            <div className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-200/80 space-y-1">
              <div className="flex items-center justify-between font-semibold text-neutral-900">
                <span className="flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-neutral-600" />
                  Tarjetas (POS / Datáfono)
                </span>
                <span className="font-mono-num">${(shift.countedCard || 0).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-neutral-500 font-mono-num">
                <span>Esperado en vouchers:</span>
                <span>${(shift.expectedCard || 0).toFixed(2)}</span>
              </div>
            </div>

            {/* Transfer */}
            <div className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-200/80 space-y-1">
              <div className="flex items-center justify-between font-semibold text-neutral-900">
                <span className="flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5 text-neutral-600" />
                  Transferencias Bancarias
                </span>
                <span className="font-mono-num">${(shift.countedTransfer || 0).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-neutral-500 font-mono-num">
                <span>Esperado en cuenta:</span>
                <span>${(shift.expectedTransfer || 0).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Notes if any */}
          {shift.notes && (
            <div className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-200 text-neutral-600 italic text-[11px]">
              <strong>Nota del cajero:</strong> "{shift.notes}"
            </div>
          )}

          {/* Total Turnover */}
          <div className="pt-2 border-t border-neutral-200 flex items-baseline justify-between">
            <span className="font-bold text-neutral-900 text-sm">Total Cobrado en Turno:</span>
            <span className="font-display font-bold text-lg font-mono-num text-neutral-900">
              ${(shift.totalSalesAmount || 0).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Actions Footer */}
        <div className="p-4 bg-neutral-50 border-t border-neutral-100 flex items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs font-semibold text-neutral-700 hover:bg-neutral-100 flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs font-semibold text-neutral-700 hover:bg-neutral-100 flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-semibold"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
};
