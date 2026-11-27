import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Lock,
  Unlock,
  Coins,
  CreditCard,
  Send,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  ArrowDownRight,
  ArrowUpRight,
  FileText,
  Printer,
  History,
  Info,
  Calendar,
  User,
  Plus
} from 'lucide-react';
import { CashShift } from '../../types';

interface CashShiftModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CashShiftModal: React.FC<CashShiftModalProps> = ({ isOpen, onClose }) => {
  const {
    currentShift,
    openCashShift,
    closeCashShift,
    addCashMovement,
    sales,
    currentUser,
    closedShifts,
    setLastClosedShiftReport,
  } = useApp();

  // Tab: 'current' | 'history' | 'movements'
  const [activeTab, setActiveTab] = useState<'current' | 'history' | 'movements'>('current');

  // Open shift form
  const [initialCashInput, setInitialCashInput] = useState<string>('150.00');

  // Close shift / Arqueo counts
  const [countedCashInput, setCountedCashInput] = useState<string>('');
  const [countedCardInput, setCountedCardInput] = useState<string>('');
  const [countedTransferInput, setCountedTransferInput] = useState<string>('');
  const [closureNotes, setClosureNotes] = useState<string>('');
  const [selectedShiftForDetails, setSelectedShiftForDetails] = useState<CashShift | null>(null);

  // New cash movement form (Ingreso/Retiro)
  const [movementType, setMovementType] = useState<'inflow' | 'outflow'>('outflow');
  const [movementAmount, setMovementAmount] = useState<string>('20.00');
  const [movementReason, setMovementReason] = useState<string>('Pago menor de mensajería / suministros');

  // Denominations breakdown calculator helper (billetes y monedas)
  const [denominationCounts, setDenominationCounts] = useState<{ [denom: number]: number }>({
    100: 0,
    50: 0,
    20: 0,
    10: 0,
    5: 0,
    2: 0,
    1: 0,
    0.5: 0,
  });

  const denominationsTotal = useMemo(() => {
    return Object.entries(denominationCounts).reduce(
      (acc, [denom, count]) => acc + parseFloat(denom) * (count || 0),
      0
    );
  }, [denominationCounts]);

  const handleApplyDenominationTotal = () => {
    setCountedCashInput(denominationsTotal.toFixed(2));
  };

  // Compute live expected values for currently open shift
  const liveExpected = useMemo(() => {
    if (!currentShift) {
      return {
        initialCash: 0,
        cashSales: 0,
        cardSales: 0,
        transferSales: 0,
        totalSales: 0,
        salesCount: 0,
        cashInflows: 0,
        cashOutflows: 0,
        expectedCash: 0,
        expectedCard: 0,
        expectedTransfer: 0,
        totalSystemExpected: 0,
      };
    }

    const shiftOpenTime = new Date(currentShift.openedAt).getTime();
    const shiftSales = sales.filter((s) => new Date(s.timestamp).getTime() >= shiftOpenTime);

    const cashSales = shiftSales
      .filter((s) => s.paymentMethod === 'cash')
      .reduce((acc, s) => acc + s.total, 0);

    const cardSales = shiftSales
      .filter((s) => s.paymentMethod === 'card')
      .reduce((acc, s) => acc + s.total, 0);

    const transferSales = shiftSales
      .filter((s) => s.paymentMethod === 'transfer')
      .reduce((acc, s) => acc + s.total, 0);

    const cashInflows = (currentShift.cashMovements || [])
      .filter((m) => m.type === 'inflow')
      .reduce((acc, m) => acc + m.amount, 0);

    const cashOutflows = (currentShift.cashMovements || [])
      .filter((m) => m.type === 'outflow')
      .reduce((acc, m) => acc + m.amount, 0);

    const expectedCash = currentShift.initialCash + cashSales + cashInflows - cashOutflows;

    return {
      initialCash: currentShift.initialCash,
      cashSales,
      cardSales,
      transferSales,
      totalSales: cashSales + cardSales + transferSales,
      salesCount: shiftSales.length,
      cashInflows,
      cashOutflows,
      expectedCash,
      expectedCard: cardSales,
      expectedTransfer: transferSales,
      totalSystemExpected: expectedCash + cardSales + transferSales,
    };
  }, [currentShift, sales]);

  if (!isOpen) return null;

  // Real-time variance calculation when cashier types counted amounts
  const numCountedCash = parseFloat(countedCashInput) || 0;
  const numCountedCard = countedCardInput !== '' ? parseFloat(countedCardInput) || 0 : liveExpected.expectedCard;
  const numCountedTransfer = countedTransferInput !== '' ? parseFloat(countedTransferInput) || 0 : liveExpected.expectedTransfer;

  const cashDiff = countedCashInput !== '' ? numCountedCash - liveExpected.expectedCash : 0;
  const hasCashVariance = countedCashInput !== '' && Math.abs(cashDiff) > 0.01;

  const handleOpenShift = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(initialCashInput) || 0;
    openCashShift(amount);
  };

  const handleCloseShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentShift) return;

    const countedCash = parseFloat(countedCashInput);
    if (isNaN(countedCash) || countedCash < 0) {
      alert('Ingresa el dinero físico total contado en la caja');
      return;
    }

    const countedCard = countedCardInput !== '' ? parseFloat(countedCardInput) : liveExpected.expectedCard;
    const countedTransfer = countedTransferInput !== '' ? parseFloat(countedTransferInput) : liveExpected.expectedTransfer;

    closeCashShift({
      countedCash,
      countedCard,
      countedTransfer,
      notes: closureNotes.trim() || undefined,
    });

    onClose();
  };

  const handleAddMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(movementAmount) || 0;
    if (amount <= 0) return;

    addCashMovement(movementType, amount, movementReason);
    setMovementAmount('10.00');
    setMovementReason('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-neutral-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              currentShift ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-100 text-neutral-600'
            }`}>
              {currentShift ? <Unlock className="w-4 h-4 text-emerald-700" /> : <Lock className="w-4 h-4 text-neutral-600" />}
            </div>
            <div>
              <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                <span>Control de Efectivo & POS</span>
                <span>·</span>
                <span className={currentShift ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                  {currentShift ? 'Caja Abierta (Operando)' : 'Caja Cerrada'}
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-neutral-900">
                Arqueo y Cierre de Caja Diario (Corte X / Z)
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-neutral-100 bg-neutral-50 px-6 pt-2 text-xs">
          <button
            onClick={() => setActiveTab('current')}
            className={`pb-2.5 px-4 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'current'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>{currentShift ? 'Corte en Curso (X)' : 'Apertura de Turno'}</span>
          </button>

          {currentShift && (
            <button
              onClick={() => setActiveTab('movements')}
              className={`pb-2.5 px-4 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'movements'
                  ? 'border-neutral-900 text-neutral-900'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <ArrowDownRight className="w-3.5 h-3.5" />
              <span>Entradas / Retiros de Efectivo ({(currentShift.cashMovements || []).length})</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('history')}
            className={`pb-2.5 px-4 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Historial de Cortes Z ({closedShifts.length})</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* TAB 1: CURRENT SHIFT / ARQUEO */}
          {activeTab === 'current' && (
            <div>
              {!currentShift ? (
                /* STATE: NO SHIFT OPEN -> PROMPT FOR INITIAL CASH OPENING */
                <form onSubmit={handleOpenShift} className="space-y-6 max-w-md mx-auto py-6">
                  <div className="text-center space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
                      <Lock className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-neutral-900">
                      Abrir Nuevo Turno de Caja
                    </h3>
                    <p className="text-neutral-500 leading-relaxed">
                      Para iniciar cobros en el terminal POS y registrar entradas o retiros, introduce el fondo de cambio disponible en la gaveta.
                    </p>
                  </div>

                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200/80 space-y-3">
                    <div className="flex justify-between items-center text-neutral-600">
                      <span>Cajero Responsable:</span>
                      <strong className="text-neutral-900">{currentUser.name}</strong>
                    </div>
                    <div className="flex justify-between items-center text-neutral-600">
                      <span>Hora de Apertura:</span>
                      <span className="font-mono-num font-medium text-neutral-800">
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-800 mb-1">
                        Fondo Inicial en Efectivo ($)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 font-mono-num text-sm">
                          $
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={initialCashInput}
                          onChange={(e) => setInitialCashInput(e.target.value)}
                          className="w-full pl-7 pr-3 py-2 text-base font-bold font-mono-num bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white font-semibold rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2"
                  >
                    <Unlock className="w-4 h-4 text-emerald-400" />
                    <span>Confirmar Apertura de Caja</span>
                  </button>
                </form>
              ) : (
                /* STATE: SHIFT IS OPEN -> LIVE CORTE X & ARQUEO CLOSURE FORM */
                <div className="space-y-6">
                  {/* Shift Status Bar */}
                  <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="font-semibold text-neutral-900">
                          Turno en marcha desde {new Date(currentShift.openedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="text-neutral-500 mt-0.5">
                        Operador: <strong className="text-neutral-800">{currentShift.cashierName}</strong> · Fondo inicial: <strong className="font-mono-num text-neutral-900">${currentShift.initialCash.toFixed(2)}</strong>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[11px] text-neutral-400 uppercase tracking-wider block">
                        Ventas del Turno
                      </span>
                      <span className="font-mono-num font-bold text-base text-neutral-900">
                        ${liveExpected.totalSales.toFixed(2)} ({liveExpected.salesCount} tickets)
                      </span>
                    </div>
                  </div>

                  {/* Visual Balances: Expected breakdown */}
                  <div>
                    <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2.5">
                      1. Balance Esperado por el Sistema (Corte X en Vivo)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* Cash Breakdown */}
                      <div className="p-3.5 bg-white rounded-xl border border-neutral-200/90 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-500 flex items-center gap-1 font-medium">
                            <Coins className="w-3.5 h-3.5 text-neutral-700" />
                            Efectivo Esperado
                          </span>
                          <span className="text-[10px] text-neutral-400">Gaveta</span>
                        </div>
                        <div className="text-xl font-bold font-mono-num text-neutral-900">
                          ${liveExpected.expectedCash.toFixed(2)}
                        </div>
                        <div className="text-[11px] text-neutral-500 space-y-0.5 pt-1 border-t border-neutral-100 font-mono-num">
                          <div>+ Inicial: ${liveExpected.initialCash.toFixed(2)}</div>
                          <div>+ Ventas: ${liveExpected.cashSales.toFixed(2)}</div>
                          {liveExpected.cashInflows > 0 && <div className="text-emerald-700">+ Ingresos: ${liveExpected.cashInflows.toFixed(2)}</div>}
                          {liveExpected.cashOutflows > 0 && <div className="text-rose-700">- Retiros: ${liveExpected.cashOutflows.toFixed(2)}</div>}
                        </div>
                      </div>

                      {/* Card Breakdown */}
                      <div className="p-3.5 bg-white rounded-xl border border-neutral-200/90 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-500 flex items-center gap-1 font-medium">
                            <CreditCard className="w-3.5 h-3.5 text-neutral-700" />
                            Tarjetas (POS)
                          </span>
                          <span className="text-[10px] text-neutral-400">Datáfono</span>
                        </div>
                        <div className="text-xl font-bold font-mono-num text-neutral-900">
                          ${liveExpected.expectedCard.toFixed(2)}
                        </div>
                        <div className="text-[11px] text-neutral-400 pt-1 border-t border-neutral-100">
                          Total de vouchers de terminal
                        </div>
                      </div>

                      {/* Transfer Breakdown */}
                      <div className="p-3.5 bg-white rounded-xl border border-neutral-200/90 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-500 flex items-center gap-1 font-medium">
                            <Send className="w-3.5 h-3.5 text-neutral-700" />
                            Transferencias
                          </span>
                          <span className="text-[10px] text-neutral-400">Banco</span>
                        </div>
                        <div className="text-xl font-bold font-mono-num text-neutral-900">
                          ${liveExpected.expectedTransfer.toFixed(2)}
                        </div>
                        <div className="text-[11px] text-neutral-400 pt-1 border-t border-neutral-100">
                          Comprobantes bancarios directos
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Arqueo Physical Count Form */}
                  <form onSubmit={handleCloseShift} className="space-y-4 pt-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                        2. Arqueo Físico al Cierre (Corte Z Definitivo)
                      </h3>
                      <button
                        type="button"
                        onClick={() => setCountedCashInput(liveExpected.expectedCash.toFixed(2))}
                        className="text-[11px] text-neutral-600 hover:text-neutral-900 font-semibold underline"
                      >
                        Auto-llenar con lo esperado
                      </button>
                    </div>

                    <div className="p-4 bg-neutral-50/80 rounded-2xl border border-neutral-200/90 space-y-4">
                      {/* Cash Counter with optional Denominations expander */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-semibold text-neutral-800">
                            Efectivo Total Contado Físicamente *
                          </label>
                          <span className="text-[11px] text-neutral-500">
                            Esperado: ${liveExpected.expectedCash.toFixed(2)}
                          </span>
                        </div>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 font-mono-num text-sm">
                            $
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            value={countedCashInput}
                            onChange={(e) => setCountedCashInput(e.target.value)}
                            className="w-full pl-7 pr-3 py-2 text-base font-mono-num font-bold bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900"
                            required
                          />
                        </div>

                        {/* Denominations quick helper dropdown/expander */}
                        <details className="mt-2 text-[11px] text-neutral-600 bg-white p-3 rounded-xl border border-neutral-200">
                          <summary className="font-semibold cursor-pointer text-neutral-800 hover:text-neutral-900 select-none">
                            Contador detallado por billetes y monedas (opcional)
                          </summary>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pt-2 border-t border-neutral-100">
                            {[100, 50, 20, 10, 5, 2, 1, 0.5].map((denom) => (
                              <div key={denom} className="flex items-center gap-1.5">
                                <span className="font-mono-num font-medium w-12 text-neutral-600">
                                  ${denom}:
                                </span>
                                <input
                                  type="number"
                                  min="0"
                                  value={denominationCounts[denom] || ''}
                                  placeholder="0"
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10) || 0;
                                    setDenominationCounts((prev) => ({ ...prev, [denom]: val }));
                                  }}
                                  className="w-14 px-2 py-1 bg-neutral-50 border border-neutral-200 rounded font-mono-num text-xs text-center"
                                />
                              </div>
                            ))}
                          </div>
                          <div className="mt-3 pt-2 border-t border-neutral-100 flex items-center justify-between">
                            <span>Suma calculada: <strong className="font-mono-num">${denominationsTotal.toFixed(2)}</strong></span>
                            <button
                              type="button"
                              onClick={handleApplyDenominationTotal}
                              className="px-2.5 py-1 bg-neutral-900 text-white rounded font-semibold text-[11px]"
                            >
                              Aplicar a conteo de efectivo
                            </button>
                          </div>
                        </details>
                      </div>

                      {/* Card & Transfer Counted inputs */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-neutral-800 mb-1">
                            Total Cierre Terminal Tarjetas ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder={liveExpected.expectedCard.toFixed(2)}
                            value={countedCardInput}
                            onChange={(e) => setCountedCardInput(e.target.value)}
                            className="w-full px-3 py-1.5 text-xs font-mono-num bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-800 mb-1">
                            Total Transferencias Verificadas ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder={liveExpected.expectedTransfer.toFixed(2)}
                            value={countedTransferInput}
                            onChange={(e) => setCountedTransferInput(e.target.value)}
                            className="w-full px-3 py-1.5 text-xs font-mono-num bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900"
                          />
                        </div>
                      </div>

                      {/* Live Variance Callout */}
                      {countedCashInput !== '' && (
                        <div
                          className={`p-3.5 rounded-xl border flex items-center justify-between ${
                            Math.abs(cashDiff) < 0.01
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : cashDiff > 0
                              ? 'bg-sky-50 border-sky-200 text-sky-900'
                              : 'bg-rose-50 border-rose-200 text-rose-900'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {Math.abs(cashDiff) < 0.01 ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-rose-600" />
                            )}
                            <div>
                              <div className="font-bold">
                                {Math.abs(cashDiff) < 0.01
                                  ? '¡Caja Cuadrada Exacta!'
                                  : cashDiff > 0
                                  ? `Sobrante de Caja Detectado`
                                  : `Faltante de Caja Detectado`}
                              </div>
                              <div className="text-[11px] opacity-80">
                                {Math.abs(cashDiff) < 0.01
                                  ? 'El dinero físico coincide exactamente con el sistema.'
                                  : cashDiff > 0
                                  ? 'Hay más efectivo físico del registrado en ventas e ingresos.'
                                  : 'Falta efectivo físico frente a lo registrado por el sistema.'}
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="text-[10px] uppercase font-semibold">Diferencia</div>
                            <div className="font-mono-num font-extrabold text-base">
                              {cashDiff > 0 ? `+$${cashDiff.toFixed(2)}` : `-$${Math.abs(cashDiff).toFixed(2)}`}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Observations / Notes */}
                      <div>
                        <label className="block text-xs font-semibold text-neutral-800 mb-1">
                          Observaciones del Cajero (opcional)
                        </label>
                        <input
                          type="text"
                          value={closureNotes}
                          onChange={(e) => setClosureNotes(e.target.value)}
                          placeholder="ej. Se entregó cambio exacto al relevo de turno..."
                          className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900"
                      >
                        Mantener Caja Abierta
                      </button>

                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
                      >
                        <Lock className="w-4 h-4 text-emerald-400" />
                        <span>Ejecutar Cierre Z & Emitir Reporte</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CASH MOVEMENTS (Ingresos / Retiros) */}
          {activeTab === 'movements' && currentShift && (
            <div className="space-y-6">
              {/* Form to add entry */}
              <form onSubmit={handleAddMovement} className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-3">
                <div className="text-xs font-semibold text-neutral-800">
                  Registrar Entrada o Salida de Efectivo de la Gaveta
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                      Tipo de Movimiento
                    </label>
                    <div className="grid grid-cols-2 gap-1 p-0.5 bg-neutral-200/60 rounded-lg text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setMovementType('outflow')}
                        className={`py-1.5 rounded transition-colors ${
                          movementType === 'outflow' ? 'bg-white text-rose-800 shadow-2xs' : 'text-neutral-600'
                        }`}
                      >
                        Retiro (-)
                      </button>
                      <button
                        type="button"
                        onClick={() => setMovementType('inflow')}
                        className={`py-1.5 rounded transition-colors ${
                          movementType === 'inflow' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-neutral-600'
                        }`}
                      >
                        Ingreso (+)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                      Monto ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.1"
                      value={movementAmount}
                      onChange={(e) => setMovementAmount(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs font-mono-num font-bold bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                      Motivo / Justificante
                    </label>
                    <input
                      type="text"
                      value={movementReason}
                      onChange={(e) => setMovementReason(e.target.value)}
                      placeholder="ej. Pago a mensajería urgente"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                </div>

                <div className="text-right pt-1">
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-neutral-900 text-white text-xs font-semibold rounded-lg hover:bg-neutral-800 shadow-2xs"
                  >
                    Guardar Movimiento en Gaveta
                  </button>
                </div>
              </form>

              {/* List of movements */}
              <div>
                <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Movimientos Registrados en este Turno
                </div>
                {(currentShift.cashMovements || []).length === 0 ? (
                  <p className="text-neutral-400 text-center py-6">
                    No se han registrado retiros o ingresos extraordinarios en este turno.
                  </p>
                ) : (
                  <div className="divide-y divide-neutral-100">
                    {(currentShift.cashMovements || []).map((m) => (
                      <div key={m.id} className="py-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs ${
                              m.type === 'inflow' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {m.type === 'inflow' ? '+' : '-'}
                          </span>
                          <div>
                            <div className="font-semibold text-neutral-900">{m.reason}</div>
                            <div className="text-[11px] text-neutral-400 font-mono-num">
                              {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        </div>

                        <div className={`font-mono-num font-bold text-sm ${m.type === 'inflow' ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {m.type === 'inflow' ? `+$${m.amount.toFixed(2)}` : `-$${m.amount.toFixed(2)}`}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: HISTORIAL DE CORTES Z CERRADOS */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              {closedShifts.length === 0 ? (
                <div className="py-12 text-center text-neutral-400">
                  <FileText className="w-8 h-8 stroke-1 mx-auto mb-2 text-neutral-300" />
                  <p className="font-medium text-xs">No hay cortes Z archivados todavía</p>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Al ejecutar el primer cierre de caja, se generará el comprobante oficial aquí.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {closedShifts.map((shift) => {
                    const isBalanced = Math.abs(shift.cashDifference || 0) < 0.01;
                    const diff = shift.cashDifference || 0;

                    return (
                      <div
                        key={shift.id}
                        className="p-4 rounded-xl border border-neutral-200/90 bg-white hover:border-neutral-300 shadow-2xs transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono-num font-bold text-neutral-900 text-sm">
                              {shift.closingFolio}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                isBalanced
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : diff > 0
                                  ? 'bg-sky-100 text-sky-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {isBalanced ? 'Cuadrado Exacto' : diff > 0 ? `Sobrante +$${diff.toFixed(2)}` : `Faltante -$${Math.abs(diff).toFixed(2)}`}
                            </span>
                          </div>

                          <div className="text-xs text-neutral-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                            <span>Cajero: <strong>{shift.cashierName}</strong></span>
                            <span>·</span>
                            <span>Apertura: {new Date(shift.openedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            <span>·</span>
                            <span>Cierre: {shift.closedAt ? new Date(shift.closedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-neutral-100">
                          <div className="text-right">
                            <div className="text-[10px] text-neutral-400">Total Facturado</div>
                            <div className="font-mono-num font-bold text-sm text-neutral-900">
                              ${(shift.totalSalesAmount || 0).toFixed(2)}
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              setSelectedShiftForDetails(shift);
                              setLastClosedShiftReport(shift);
                            }}
                            className="px-3 py-1.5 text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-lg transition-colors"
                          >
                            Ver Comprobante Z
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-neutral-50 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-neutral-400" />
            <span>Auditoría de arqueo según estándar fiscal para terminales de mostrador</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-white border border-neutral-300 text-neutral-800 font-semibold rounded-lg hover:bg-neutral-50"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
