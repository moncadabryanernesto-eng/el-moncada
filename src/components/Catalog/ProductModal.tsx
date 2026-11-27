import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import {
  X,
  Sparkles,
  Info,
  DollarSign,
  Boxes,
  Truck,
  Layers,
  Check,
  AlertCircle,
  Image as ImageIcon
} from 'lucide-react';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
}) => {
  const { categories, suppliers, addProduct, updateProduct, products } = useApp();

  const isEditing = Boolean(productToEdit);

  // Form states
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [salePrice, setSalePrice] = useState<string>('0');
  const [costPrice, setCostPrice] = useState<string>('0');
  const [stock, setStock] = useState<string>('10');
  const [minStock, setMinStock] = useState<string>('5');
  const [unit, setUnit] = useState('unidades');
  const [categoryId, setCategoryId] = useState('');
  const [supplierId, setSupplierId] = useState('');

  // Active section tab
  const [activeSection, setActiveSection] = useState<'general' | 'prices' | 'inventory' | 'relations'>('general');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name);
      setSku(productToEdit.sku);
      setDescription(productToEdit.description);
      setImageUrl(productToEdit.imageUrl || '');
      setSalePrice(productToEdit.salePrice.toString());
      setCostPrice(productToEdit.costPrice.toString());
      setStock(productToEdit.stock.toString());
      setMinStock(productToEdit.minStock.toString());
      setUnit(productToEdit.unit || 'unidades');
      setCategoryId(productToEdit.categoryId);
      setSupplierId(productToEdit.supplierId);
    } else {
      // Default new product values
      setName('');
      setSku('');
      setDescription('');
      setImageUrl('');
      setSalePrice('45.00');
      setCostPrice('20.00');
      setStock('12');
      setMinStock('4');
      setUnit('unidades');
      setCategoryId(categories[0]?.id || '');
      setSupplierId(suppliers[0]?.id || '');
    }
    setErrors({});
    setActiveSection('general');
  }, [productToEdit, isOpen, categories, suppliers]);

  if (!isOpen) return null;

  // Real-time Margin Calculation
  const numericSale = parseFloat(salePrice) || 0;
  const numericCost = parseFloat(costPrice) || 0;
  const marginDiff = numericSale - numericCost;
  const marginPercent = numericSale > 0 ? (marginDiff / numericSale) * 100 : 0;

  // Auto-generate SKU helper
  const handleAutoGenerateSku = () => {
    const selectedCat = categories.find((c) => c.id === categoryId);
    const prefix = selectedCat ? selectedCat.code : 'NX';
    const cleanName = name ? name.substring(0, 3).toUpperCase() : 'ITM';
    const randNum = Math.floor(100 + Math.random() * 900);
    setSku(`${prefix}-${cleanName}-${randNum}`);
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!name.trim()) errs.name = 'El nombre del producto es obligatorio';
    if (!sku.trim()) errs.sku = 'El código SKU es obligatorio';

    // Check unique SKU
    const existingSku = products.find(
      (p) => p.sku.trim().toLowerCase() === sku.trim().toLowerCase() && p.id !== productToEdit?.id
    );
    if (existingSku) {
      errs.sku = `El SKU "${sku}" ya está registrado en "${existingSku.name}"`;
    }

    if (isNaN(numericSale) || numericSale <= 0) {
      errs.salePrice = 'El precio de venta debe ser mayor a 0';
    }
    if (isNaN(numericCost) || numericCost < 0) {
      errs.costPrice = 'El costo debe ser igual o superior a 0';
    }
    if (numericSale < numericCost) {
      errs.salePrice = 'El precio de venta no debería ser inferior al costo de adquisición';
    }

    const numericStock = parseInt(stock, 10);
    if (isNaN(numericStock) || numericStock < 0) {
      errs.stock = 'El stock debe ser un entero positivo';
    }

    const numericMinStock = parseInt(minStock, 10);
    if (isNaN(numericMinStock) || numericMinStock < 0) {
      errs.minStock = 'El stock mínimo debe ser un entero positivo';
    }

    if (!categoryId) errs.categoryId = 'Selecciona una categoría';
    if (!supplierId) errs.supplierId = 'Selecciona un proveedor';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const cat = categories.find((c) => c.id === categoryId);
    const sup = suppliers.find((s) => s.id === supplierId);

    const productPayload = {
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      description: description.trim(),
      imageUrl: imageUrl.trim(),
      salePrice: parseFloat(numericSale.toFixed(2)),
      costPrice: parseFloat(numericCost.toFixed(2)),
      stock: parseInt(stock, 10),
      minStock: parseInt(minStock, 10),
      unit: unit.trim() || 'unidades',
      categoryId,
      categoryName: cat ? cat.name : 'General',
      supplierId,
      supplierName: sup ? sup.name : 'Proveedor Principal',
    };

    if (isEditing && productToEdit) {
      updateProduct(productToEdit.id, productPayload);
    } else {
      addProduct(productPayload);
    }

    onClose();
  };

  // Image presets from generated visuals
  const imagePresets = [
    { label: 'Lámpara Cerámica', url: '/src/assets/images/prod_lampara_minimalista_1790631750123.jpg' },
    { label: 'Molino Kanto', url: '/src/assets/images/prod_molino_cafe_1790631759973.jpg' },
    { label: 'Altavoz Nogal', url: '/src/assets/images/prod_altavoz_nogal_1790631768642.jpg' },
    { label: 'Cuaderno Artisan', url: '/src/assets/images/prod_libreta_artesanal_1790631778337.jpg' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#16181d] w-full max-w-2xl rounded-2xl shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
              {isEditing ? 'Gestión de Catálogo' : 'Nuevo Registro'}
            </div>
            <h2 className="font-display text-xl font-bold text-neutral-900 dark:text-white">
              {productToEdit ? `Editar: ${productToEdit.name}` : 'Registrar Nuevo Producto'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Navigation Tabs */}
        <div className="flex border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#1c1f26]/70 px-6 pt-2 text-xs">
          <button
            type="button"
            onClick={() => setActiveSection('general')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeSection === 'general'
                ? 'border-neutral-900 dark:border-white text-neutral-900 dark:text-white'
                : 'border-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>1. Información General</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('prices')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeSection === 'prices'
                ? 'border-neutral-900 dark:border-white text-neutral-900 dark:text-white'
                : 'border-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>2. Precios & Margen</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('inventory')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeSection === 'inventory'
                ? 'border-neutral-900 dark:border-white text-neutral-900 dark:text-white'
                : 'border-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>3. Inventario</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('relations')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeSection === 'relations'
                ? 'border-neutral-900 dark:border-white text-neutral-900 dark:text-white'
                : 'border-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>4. Proveedor & Cat.</span>
          </button>
        </div>

        {/* Modal Body / Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* General Errors Banner */}
          {Object.keys(errors).length > 0 && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Revisa los campos requeridos:</p>
                <ul className="list-disc list-inside mt-0.5 space-y-0.5 text-[11px]">
                  {Object.values(errors).map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* SECTION 1: INFORMACIÓN GENERAL */}
          {activeSection === 'general' && (
            <div className="space-y-4 animate-in fade-in duration-100">
              <div>
                <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
                  Nombre del Producto *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ej. Lámpara de Mesa Cerámica Alva"
                  className="w-full px-3 py-2 text-sm bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d]"
                />
                {errors.name && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.name}</p>}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                    Código SKU *
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoGenerateSku}
                    className="text-[11px] text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white font-semibold underline flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    Auto-generar SKU
                  </button>
                </div>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  placeholder="ej. ILM-LAM-01"
                  className="w-full px-3 py-2 text-sm font-mono-num bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl uppercase focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d]"
                />
                {errors.sku && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.sku}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
                  Descripción
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Materiales, detalles de fabricación, acabados..."
                  className="w-full px-3 py-2 text-sm bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d]"
                />
              </div>

              {/* Image URL & Presets */}
              <div>
                <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
                  Fotografía de Producto
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="URL de imagen o selecciona un preset abajo..."
                    className="flex-1 px-3 py-2 text-xs bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
                  />
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="px-2 py-1 text-xs text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                    >
                      Limpiar
                    </button>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="text-[11px] text-neutral-400 dark:text-neutral-500 self-center">Presets de estudio:</span>
                  {imagePresets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
                      className={`px-2 py-1 text-[11px] rounded-lg border transition-colors ${
                        imageUrl === preset.url
                          ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950 font-semibold'
                          : 'border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#1c1f26] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: PRECIOS & MARGEN */}
          {activeSection === 'prices' && (
            <div className="space-y-5 animate-in fade-in duration-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
                    Precio de Venta al Público ($) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-neutral-500 font-mono-num text-sm">
                      $
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      className="w-full pl-7 pr-3 py-2 text-sm font-mono-num font-bold bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d]"
                    />
                  </div>
                  {errors.salePrice && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.salePrice}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
                    Costo de Adquisición / Producción ($) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-neutral-500 font-mono-num text-sm">
                      $
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={costPrice}
                      onChange={(e) => setCostPrice(e.target.value)}
                      className="w-full pl-7 pr-3 py-2 text-sm font-mono-num bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d]"
                    />
                  </div>
                  {errors.costPrice && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.costPrice}</p>
                  )}
                </div>
              </div>

              {/* Dynamic Margin Analysis Box */}
              <div className="p-4 bg-neutral-50 dark:bg-[#1c1f26] rounded-xl border border-neutral-200/80 dark:border-neutral-800">
                <div className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-2">
                  Análisis de Rentabilidad por Unidad
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <div className="text-[11px] text-neutral-400 dark:text-neutral-500">Margen en Dinero</div>
                    <div className="text-base font-bold font-mono-num text-neutral-900 dark:text-white mt-0.5">
                      ${marginDiff.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-neutral-400 dark:text-neutral-500">Margen Porcentual</div>
                    <div className={`text-base font-bold font-mono-num mt-0.5 ${
                      marginPercent >= 40 ? 'text-emerald-700 dark:text-emerald-400' : marginPercent > 20 ? 'text-neutral-900 dark:text-white' : 'text-amber-700 dark:text-amber-400'
                    }`}>
                      {marginPercent.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-neutral-400 dark:text-neutral-500">Multiplicador (Markup)</div>
                    <div className="text-base font-bold font-mono-num text-neutral-900 dark:text-white mt-0.5">
                      {numericCost > 0 ? (numericSale / numericCost).toFixed(2) : '—'}x
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: INVENTARIO */}
          {activeSection === 'inventory' && (
            <div className="space-y-4 animate-in fade-in duration-100">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
                    Stock Actual *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-num font-bold bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d]"
                  />
                  {errors.stock && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.stock}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
                    Stock Mínimo (Alerta) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minStock}
                    onChange={(e) => setMinStock(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-num bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d]"
                  />
                  {errors.minStock && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.minStock}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
                    Unidad de Medida
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
                  >
                    <option value="unidades">unidades (piezas)</option>
                    <option value="sets">sets (juegos)</option>
                    <option value="paquetes">paquetes</option>
                    <option value="kg">kg (kilogramos)</option>
                    <option value="litros">litros</option>
                  </select>
                </div>
              </div>

              <div className="p-3.5 bg-neutral-50 dark:bg-[#1c1f26] rounded-xl border border-neutral-200/80 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-400 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
                <p>
                  Cuando las existencias caigan a <strong>{minStock} {unit}</strong> o menos, el sistema activará automáticamente el indicador de <strong>Stock Bajo</strong> y alertará en el Centro de Operaciones.
                </p>
              </div>
            </div>
          )}

          {/* SECTION 4: PROVEEDOR & CATEGORÍA */}
          {activeSection === 'relations' && (
            <div className="space-y-4 animate-in fade-in duration-100">
              <div>
                <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
                  Categoría de Producto *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </select>
                {errors.categoryId && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.categoryId}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
                  Proveedor Asociado *
                </label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.contact}
                    </option>
                  ))}
                </select>
                {errors.supplierId && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.supplierId}</p>
                )}
              </div>
            </div>
          )}

          {/* Modal Footer Controls */}
          <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-lg cursor-pointer"
            >
              Cancelar
            </button>

            <div className="flex items-center gap-2">
              {activeSection !== 'relations' ? (
                <button
                  type="button"
                  onClick={() => {
                    if (activeSection === 'general') setActiveSection('prices');
                    else if (activeSection === 'prices') setActiveSection('inventory');
                    else if (activeSection === 'inventory') setActiveSection('relations');
                  }}
                  className="px-4 py-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Siguiente Sección →
                </button>
              ) : null}

              <button
                type="submit"
                className="px-5 py-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{isEditing ? 'Guardar Cambios' : 'Crear Producto'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
