import React, { useState, useEffect } from 'react';
import { Customer, CustomerTier } from '../../types';
import { useApp } from '../../context/AppContext';
import { X, User, Phone, Mail, FileText, MapPin, Tag, Sparkles, AlertCircle } from 'lucide-react';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerToEdit?: Customer | null;
  onCustomerCreated?: (newCustomer: Customer) => void;
}

export const CustomerModal: React.FC<CustomerModalProps> = ({
  isOpen,
  onClose,
  customerToEdit,
  onCustomerCreated,
}) => {
  const { addCustomer, updateCustomer } = useApp();

  const [name, setName] = useState('');
  const [tier, setTier] = useState<CustomerTier>('regular');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [taxId, setTaxId] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (customerToEdit) {
      setName(customerToEdit.name);
      setTier(customerToEdit.tier);
      setDiscountPercent(customerToEdit.discountPercent);
      setPhone(customerToEdit.phone || '');
      setEmail(customerToEdit.email || '');
      setTaxId(customerToEdit.taxId || '');
      setAddress(customerToEdit.address || '');
      setNotes(customerToEdit.notes || '');
    } else {
      setName('');
      setTier('regular');
      setDiscountPercent(0);
      setPhone('');
      setEmail('');
      setTaxId('');
      setAddress('');
      setNotes('');
    }
    setError('');
  }, [customerToEdit, isOpen]);

  if (!isOpen) return null;

  const handleTierSelect = (selectedTier: CustomerTier) => {
    setTier(selectedTier);
    if (selectedTier === 'vip') {
      setDiscountPercent(10);
    } else if (selectedTier === 'frecuente') {
      setDiscountPercent(5);
    } else {
      setDiscountPercent(0);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('El nombre o razón social del cliente es obligatorio');
      return;
    }

    if (customerToEdit) {
      updateCustomer(customerToEdit.id, {
        name: name.trim(),
        tier,
        discountPercent: Number(discountPercent) || 0,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        taxId: taxId.trim() || undefined,
        address: address.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      onClose();
    } else {
      const created = addCustomer({
        name: name.trim(),
        tier,
        discountPercent: Number(discountPercent) || 0,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        taxId: taxId.trim() || undefined,
        address: address.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      if (onCustomerCreated) {
        onCustomerCreated(created);
      }
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-white dark:bg-[#16181d] rounded-3xl shadow-2xl border border-neutral-200/90 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between shrink-0 bg-neutral-50/50 dark:bg-[#1c1f26]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center shadow-xs">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-white tracking-tight">
                {customerToEdit ? 'Editar Perfil de Cliente' : 'Registrar Nuevo Cliente'}
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {customerToEdit ? 'Actualiza los datos comerciales y de fidelidad' : 'Añade un cliente a tu CRM para compras en POS y seguimiento'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-800 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Nombre */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-1.5">
              Nombre o Razón Social <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Mariana Silva o Estudio Arquitectura Vía S.L."
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d] transition-colors"
              />
            </div>
          </div>

          {/* Nivel de Lealtad / Tier Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider">
                Nivel de Lealtad (Fidelidad)
              </label>
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Descuento sugerido: <strong className="text-neutral-900 dark:text-white">{discountPercent}%</strong>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleTierSelect('regular')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  tier === 'regular'
                    ? 'border-neutral-900 dark:border-white bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-xs'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-[#1c1f26] hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                }`}
              >
                <div className="text-xs font-bold">Regular</div>
                <div className={`text-[10px] mt-0.5 ${tier === 'regular' ? 'text-neutral-300 dark:text-neutral-600' : 'text-neutral-400 dark:text-neutral-500'}`}>
                  0% dto. estándar
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleTierSelect('frecuente')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  tier === 'frecuente'
                    ? 'border-emerald-600 bg-emerald-700 text-white shadow-xs'
                    : 'border-neutral-200 dark:border-neutral-800 bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-50 text-emerald-950 dark:text-emerald-300'
                }`}
              >
                <div className="text-xs font-bold flex items-center gap-1">
                  <span>🎖️ Frecuente</span>
                </div>
                <div className={`text-[10px] mt-0.5 ${tier === 'frecuente' ? 'text-emerald-100' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  5% dto. automático
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleTierSelect('vip')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  tier === 'vip'
                    ? 'border-amber-500 bg-amber-600 text-white shadow-xs'
                    : 'border-neutral-200 dark:border-neutral-800 bg-amber-50/50 dark:bg-amber-950/20 hover:bg-amber-50 text-amber-950 dark:text-amber-300'
                }`}
              >
                <div className="text-xs font-bold flex items-center gap-1">
                  <span>⭐ VIP</span>
                </div>
                <div className={`text-[10px] mt-0.5 ${tier === 'vip' ? 'text-amber-100' : 'text-amber-700 dark:text-amber-400'}`}>
                  10% dto. preferente
                </div>
              </button>
            </div>

            {/* Custom discount percent override */}
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">Porcentaje de descuento para este cliente:</span>
              <div className="relative w-24">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Math.max(0, Math.min(100, Number(e.target.value))))}
                  className="w-full pr-6 pl-2.5 py-1 text-xs font-mono-num font-bold bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 rounded-lg text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
                />
                <span className="text-xs text-neutral-400 absolute right-2 top-1/2 -translate-y-1/2 font-mono-num">%</span>
              </div>
            </div>
          </div>

          {/* Teléfono & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-1.5">
                Teléfono / WhatsApp
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+34 600 000 000"
                  className="w-full pl-10 pr-4 py-2 text-xs bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-1.5">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cliente@ejemplo.com"
                  className="w-full pl-10 pr-4 py-2 text-xs bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
                />
              </div>
            </div>
          </div>

          {/* Identificación Fiscal & Dirección */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-1.5">
                Identificación Fiscal (RFC / NIF / RUT)
              </label>
              <div className="relative">
                <FileText className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value.toUpperCase())}
                  placeholder="Ej. B-87654321"
                  className="w-full pl-10 pr-4 py-2 text-xs font-mono-num bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-1.5">
                Dirección
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Calle, número, ciudad"
                  className="w-full pl-10 pr-4 py-2 text-xs bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
                />
              </div>
            </div>
          </div>

          {/* Notas Comerciales */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-1.5">
              Notas & Preferencias Comerciales
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Prefiere empaque para regalo, facturar a fin de mes, atención matutina..."
              className="w-full p-3 text-xs bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
            />
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-neutral-100 dark:border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold text-white dark:text-neutral-950 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{customerToEdit ? 'Guardar Cambios' : 'Registrar Cliente'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
