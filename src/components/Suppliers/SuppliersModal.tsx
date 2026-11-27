import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Plus, Layers, Truck, Mail, Phone, User, Check, Box } from 'lucide-react';

interface SuppliersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SuppliersModal: React.FC<SuppliersModalProps> = ({ isOpen, onClose }) => {
  const { categories, suppliers, addCategory, addSupplier, products } = useApp();

  const [tab, setTab] = useState<'categories' | 'suppliers'>('categories');

  // Form states for new category
  const [newCatName, setNewCatName] = useState('');
  const [newCatCode, setNewCatCode] = useState('');

  // Form states for new supplier
  const [newSupName, setNewSupName] = useState('');
  const [newSupContact, setNewSupContact] = useState('');
  const [newSupEmail, setNewSupEmail] = useState('');
  const [newSupPhone, setNewSupPhone] = useState('');

  if (!isOpen) return null;

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addCategory(newCatName.trim(), newCatCode.trim() || newCatName.substring(0, 3).toUpperCase());
    setNewCatName('');
    setNewCatCode('');
  };

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupName.trim()) return;
    addSupplier({
      name: newSupName.trim(),
      contact: newSupContact.trim() || 'Contacto Comercial',
      email: newSupEmail.trim() || 'contacto@proveedor.com',
      phone: newSupPhone.trim() || '+34 900 000 000',
    });
    setNewSupName('');
    setNewSupContact('');
    setNewSupEmail('');
    setNewSupPhone('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
              Estructura de Catálogo
            </div>
            <h2 className="font-display text-xl font-bold text-neutral-900">
              Gestión de Categorías & Proveedores
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-neutral-100 bg-neutral-50 px-6 pt-2 text-xs">
          <button
            onClick={() => setTab('categories')}
            className={`pb-2.5 px-4 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              tab === 'categories'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Categorías ({categories.length})</span>
          </button>
          <button
            onClick={() => setTab('suppliers')}
            className={`pb-2.5 px-4 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              tab === 'suppliers'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Proveedores ({suppliers.length})</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {tab === 'categories' ? (
            <div className="space-y-6">
              {/* Add category form */}
              <form
                onSubmit={handleAddCategory}
                className="p-4 bg-neutral-50 rounded-xl border border-neutral-200/80 flex flex-col sm:flex-row items-end gap-3"
              >
                <div className="flex-1 w-full">
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Nueva Categoría
                  </label>
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="ej. Cristalería Fina"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>
                <div className="w-full sm:w-28">
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Código (3 car.)
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={newCatCode}
                    onChange={(e) => setNewCatCode(e.target.value.toUpperCase())}
                    placeholder="ej. CRI"
                    className="w-full px-3 py-1.5 text-xs font-mono-num uppercase bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!newCatName.trim()}
                  className="w-full sm:w-auto px-4 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-lg shadow-2xs transition-colors flex items-center justify-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar</span>
                </button>
              </form>

              {/* Categories List */}
              <div className="divide-y divide-neutral-100">
                {categories.map((c) => {
                  const linkedProductsCount = products.filter((p) => p.categoryId === c.id).length;

                  return (
                    <div
                      key={c.id}
                      className="py-3 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-num font-bold text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded text-[11px]">
                          {c.code}
                        </span>
                        <span className="font-semibold text-neutral-900 text-sm">{c.name}</span>
                      </div>
                      <span className="text-neutral-400 font-mono-num">
                        {linkedProductsCount} productos asociados
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Add supplier form */}
              <form
                onSubmit={handleAddSupplier}
                className="p-4 bg-neutral-50 rounded-xl border border-neutral-200/80 space-y-3"
              >
                <div className="text-xs font-semibold text-neutral-800">
                  Registrar Nuevo Proveedor
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 mb-0.5">
                      Razón Social / Nombre *
                    </label>
                    <input
                      type="text"
                      value={newSupName}
                      onChange={(e) => setNewSupName(e.target.value)}
                      placeholder="ej. Vidrios Artesanos León"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 mb-0.5">
                      Persona de Contacto
                    </label>
                    <input
                      type="text"
                      value={newSupContact}
                      onChange={(e) => setNewSupContact(e.target.value)}
                      placeholder="ej. Marcos Valdés"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 mb-0.5">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      value={newSupEmail}
                      onChange={(e) => setNewSupEmail(e.target.value)}
                      placeholder="ventas@proveedor.es"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 mb-0.5">
                      Teléfono
                    </label>
                    <input
                      type="text"
                      value={newSupPhone}
                      onChange={(e) => setNewSupPhone(e.target.value)}
                      placeholder="+34 912 000 111"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                </div>

                <div className="text-right pt-1">
                  <button
                    type="submit"
                    disabled={!newSupName.trim()}
                    className="px-4 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-lg shadow-2xs transition-colors inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Guardar Proveedor</span>
                  </button>
                </div>
              </form>

              {/* Suppliers List */}
              <div className="space-y-3">
                {suppliers.map((s) => {
                  const linkedProducts = products.filter((p) => p.supplierId === s.id);

                  return (
                    <div
                      key={s.id}
                      className="p-3.5 rounded-xl border border-neutral-200/90 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-bold text-neutral-900 text-sm">{s.name}</div>
                        <div className="text-neutral-500 mt-1 flex flex-wrap items-center gap-3">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3 text-neutral-400" />
                            {s.contact}
                          </span>
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3 text-neutral-400" />
                            {s.email}
                          </span>
                          <span className="flex items-center gap-1 font-mono-num">
                            <Phone className="w-3 h-3 text-neutral-400" />
                            {s.phone}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono-num font-semibold text-neutral-800 bg-neutral-100 px-2 py-1 rounded">
                          {linkedProducts.length} productos suministrados
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-neutral-50 border-t border-neutral-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors"
          >
            Cerrar Ventana
          </button>
        </div>
      </div>
    </div>
  );
};
