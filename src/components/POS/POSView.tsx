import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Product, PaymentMethod, Customer } from '../../types';
import { CustomerModal } from '../Customers/CustomerModal';
import { CustomerHistoryModal } from '../Customers/CustomerHistoryModal';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  Send,
  User,
  CheckCircle2,
  Tag,
  Box,
  AlertCircle,
  Sparkles,
  Award,
  Phone,
  UserPlus,
  X,
  History,
  Check
} from 'lucide-react';

interface POSViewProps {
  onOpenCashShift?: () => void;
  preSelectedCustomer?: Customer | null;
  onClearPreSelectedCustomer?: () => void;
}

export const POSView: React.FC<POSViewProps> = ({
  onOpenCashShift,
  preSelectedCustomer,
  onClearPreSelectedCustomer,
}) => {
  const { products, categories, customers, recordSale, currentUser, showToast, currentShift } = useApp();

  // Left catalog states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Right cart states
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');

  // CRM & Customer in Cart
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(preSelectedCustomer || null);
  const [manualCustomerName, setManualCustomerName] = useState('');
  const [customerPickerOpen, setCustomerPickerOpen] = useState(false);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerHistoryModalOpen, setCustomerHistoryModalOpen] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [applyTierDiscount, setApplyTierDiscount] = useState<boolean>(true);
  const [manualDiscount, setManualDiscount] = useState<string>('');

  // Sync if preSelectedCustomer changes from outer navigation
  useEffect(() => {
    if (preSelectedCustomer) {
      setSelectedCustomer(preSelectedCustomer);
      setApplyTierDiscount(true);
    }
  }, [preSelectedCustomer]);

  // Filter catalog
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;

      return true;
    });
  }, [products, searchQuery, selectedCategory]);

  // Filtered customer list for picker
  const filteredCustomers = useMemo(() => {
    if (!customerSearch.trim()) return customers;
    const q = customerSearch.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        (c.taxId && c.taxId.toLowerCase().includes(q))
    );
  }, [customers, customerSearch]);

  // Cart operations
  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      showToast(`El producto "${product.name}" está agotado`, 'error');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          showToast(`Límite alcanzado: solo hay ${product.stock} unidades en existencia`, 'error');
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const nextQty = item.quantity + delta;
            const currentProd = products.find((p) => p.id === productId) || item.product;

            if (nextQty > currentProd.stock) {
              showToast(`Stock máximo disponible alcanzado (${currentProd.stock})`, 'error');
              return item;
            }
            if (nextQty <= 0) return null;
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter(Boolean) as { product: Product; quantity: number }[]
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setSelectedCustomer(null);
    setManualCustomerName('');
    setManualDiscount('');
    if (onClearPreSelectedCustomer) {
      onClearPreSelectedCustomer();
    }
  };

  // Calculations
  const rawSubtotal = cart.reduce((acc, it) => acc + it.product.salePrice * it.quantity, 0);

  // Determine discount
  const tierDiscountAmount = useMemo(() => {
    if (selectedCustomer && selectedCustomer.discountPercent > 0 && applyTierDiscount) {
      return Number(((rawSubtotal * selectedCustomer.discountPercent) / 100).toFixed(2));
    }
    return 0;
  }, [selectedCustomer, applyTierDiscount, rawSubtotal]);

  const effectiveDiscount = manualDiscount ? Math.max(0, parseFloat(manualDiscount) || 0) : tierDiscountAmount;
  const numericDiscount = Math.min(rawSubtotal, effectiveDiscount);
  const finalTotal = Math.max(0, rawSubtotal - numericDiscount);
  const subtotalNet = Number((finalTotal / 1.21).toFixed(2));
  const taxNet = Number((finalTotal - subtotalNet).toFixed(2));

  const handleCheckout = () => {
    if (cart.length === 0) {
      showToast('Agrega al menos un producto a la venta', 'error');
      return;
    }

    const res = recordSale({
      items: cart,
      paymentMethod,
      customerId: selectedCustomer?.id,
      customerName: selectedCustomer ? selectedCustomer.name : (manualCustomerName.trim() || undefined),
      customerPhone: selectedCustomer?.phone,
      customerTier: selectedCustomer?.tier,
      customerDiscountApplied: numericDiscount > 0 ? numericDiscount : undefined,
      discount: numericDiscount,
    });

    if (res.success) {
      clearCart();
    } else if (res.error) {
      showToast(res.error, 'error');
    }
  };

  const handleSelectCustomer = (customer: Customer | null) => {
    setSelectedCustomer(customer);
    setCustomerPickerOpen(false);
    setManualCustomerName('');
    setApplyTierDiscount(true);
    setManualDiscount('');
    if (customer) {
      showToast(`Cliente "${customer.name}" asignado a la venta`, 'info');
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-200/60 dark:border-neutral-800">
        <div>
          <div className="text-xs uppercase tracking-wider text-neutral-400 dark:text-neutral-500 font-semibold">
            Punto de Venta · Terminal de Mostrador
          </div>
          <h1 className="font-display text-2xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
            Caja & Ventas en Tiempo Real
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-xs text-neutral-500 dark:text-neutral-400 font-mono-num flex items-center gap-2">
            <span>Cajero: <strong className="text-neutral-900 dark:text-white">{currentUser.name}</strong></span>
            <span>·</span>
            <span>IVA Incluido (21%)</span>
          </div>

          {onOpenCashShift && (
            <button
              onClick={onOpenCashShift}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                currentShift
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-950/60'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${currentShift ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span>{currentShift ? 'Arqueo de Caja' : 'Abrir Caja'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main split canvas: Catalog (Left) + Cart & CRM (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Catalog & Item Selection (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Search and Category Filter Bar */}
          <div className="bg-white dark:bg-[#16181d] p-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-2xs space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, SKU o categoría..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d] transition-colors"
              />
            </div>

            {/* Category tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-semibold'
                    : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
                }`}
              >
                Todos ({products.length})
              </button>
              {categories.map((c) => {
                const count = products.filter((p) => p.categoryId === c.id).length;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCategory(c.id)}
                    className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === c.id
                        ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-semibold'
                        : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    {c.name} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Items Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filteredProducts.map((p) => {
              const isOutOfStock = p.stock <= 0;
              const cartItem = cart.find((it) => it.product.id === p.id);
              const inCartQty = cartItem ? cartItem.quantity : 0;

              return (
                <div
                  key={p.id}
                  onClick={() => !isOutOfStock && addToCart(p)}
                  className={`bg-white dark:bg-[#16181d] rounded-2xl border p-3 flex flex-col justify-between transition-all group select-none relative ${
                    isOutOfStock
                      ? 'border-neutral-200 dark:border-neutral-800 opacity-60 cursor-not-allowed bg-neutral-50 dark:bg-neutral-900'
                      : 'border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-700 hover:shadow-sm cursor-pointer active:scale-[0.99]'
                  }`}
                >
                  {/* Cart badge if added */}
                  {inCartQty > 0 && (
                    <div className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 text-[11px] font-mono-num font-bold flex items-center justify-center shadow-sm">
                      {inCartQty}
                    </div>
                  )}

                  <div>
                    {/* Image frame */}
                    <div className="aspect-square w-full rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-800 mb-2 relative">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-neutral-900/60 backdrop-blur-2xs flex items-center justify-center">
                          <span className="text-[11px] font-bold text-white uppercase tracking-wider bg-rose-600 px-2 py-0.5 rounded-full">
                            Agotado
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="text-[10px] font-mono-num text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                      {p.sku}
                    </div>
                    <div className="font-bold text-xs text-neutral-900 dark:text-white line-clamp-2 mt-0.5">
                      {p.name}
                    </div>
                  </div>

                  <div className="mt-2 pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                    <div>
                      <div className="font-mono-num font-extrabold text-sm text-neutral-900 dark:text-white">
                        ${p.salePrice.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-neutral-400 dark:text-neutral-500">
                        Stock: <span className={p.stock <= p.minStock ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-neutral-600 dark:text-neutral-400 font-medium'}>{p.stock} {p.unit}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isOutOfStock) addToCart(p);
                      }}
                      className={`w-7 h-7 rounded-xl flex items-center justify-center transition-colors ${
                        isOutOfStock
                          ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-600'
                          : 'bg-neutral-100 dark:bg-neutral-800 group-hover:bg-neutral-900 dark:group-hover:bg-white text-neutral-700 dark:text-neutral-300 group-hover:text-white dark:group-hover:text-neutral-950'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: POS Cart & CRM Customer Panel (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-[#16181d] rounded-3xl border border-neutral-200/90 dark:border-neutral-800 shadow-xs p-5 flex flex-col justify-between min-h-[640px]">
          <div>
            {/* Cart Header */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-neutral-900 dark:text-white" />
                <h2 className="font-display font-bold text-sm text-neutral-900 dark:text-white">
                  Orden de Venta ({cart.reduce((acc, it) => acc + it.quantity, 0)})
                </h2>
              </div>

              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 font-medium flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Vaciar</span>
                </button>
              )}
            </div>

            {/* CRM Customer Section (Opcion 1) */}
            <div className="mt-3 mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                  Cliente & Fidelidad
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCustomerModalOpen(true)}
                    className="text-[11px] text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300 font-semibold flex items-center gap-0.5"
                  >
                    <UserPlus className="w-3 h-3" />
                    <span>+ Nuevo</span>
                  </button>
                  <span className="text-neutral-300 dark:text-neutral-700">·</span>
                  <button
                    type="button"
                    onClick={() => setCustomerPickerOpen(!customerPickerOpen)}
                    className="text-[11px] text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white font-medium"
                  >
                    {customerPickerOpen ? 'Cerrar' : 'Buscar'}
                  </button>
                </div>
              </div>

              {/* Customer Card or Default Trigger */}
              {selectedCustomer ? (
                <div className="p-3 rounded-2xl bg-neutral-50/80 dark:bg-[#1c1f26] border border-neutral-200/90 dark:border-neutral-800 relative animate-in fade-in duration-100">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-bold text-xs shrink-0 ${
                          selectedCustomer.tier === 'vip'
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                            : selectedCustomer.tier === 'frecuente'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                            : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200'
                        }`}
                      >
                        {selectedCustomer.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                            {selectedCustomer.name}
                          </span>
                          {selectedCustomer.tier === 'vip' && (
                            <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.2 rounded border border-amber-200 dark:border-amber-800">
                              ⭐ VIP (10%)
                            </span>
                          )}
                          {selectedCustomer.tier === 'frecuente' && (
                            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded border border-emerald-200 dark:border-emerald-800">
                              🎖️ Frecuente (5%)
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {selectedCustomer.phone && <span>{selectedCustomer.phone}</span>}
                          {selectedCustomer.phone && <span>·</span>}
                          <span>LTV: ${selectedCustomer.totalPurchases.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setCustomerHistoryModalOpen(true)}
                        className="p-1 text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-md"
                        title="Ver historial de cliente"
                      >
                        <History className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectCustomer(null)}
                        className="p-1 text-neutral-400 dark:text-neutral-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md"
                        title="Quitar cliente y cobrar a mostrador"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Tier benefit toggle */}
                  {selectedCustomer.discountPercent > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-neutral-200/70 dark:border-neutral-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span className="text-neutral-700 dark:text-neutral-300 text-[11px] font-medium">
                          Beneficio {selectedCustomer.discountPercent}% dto:
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setApplyTierDiscount(!applyTierDiscount)}
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md transition-colors ${
                          applyTierDiscount
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                            : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        {applyTierDiscount ? `Aplicado (-$${tierDiscountAmount.toFixed(2)})` : 'Desactivado'}
                      </button>
                    </div>
                  )}

                  {selectedCustomer.notes && (
                    <div className="mt-2 text-[10px] text-neutral-500 dark:text-neutral-400 italic line-clamp-1">
                      “{selectedCustomer.notes}”
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <div
                    onClick={() => setCustomerPickerOpen(true)}
                    className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-[#1c1f26] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer flex items-center justify-between text-xs text-neutral-700 dark:text-neutral-300"
                  >
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-neutral-400" />
                      <span className="font-medium">Consumidor Final (Venta Mostrador)</span>
                    </div>
                    <span className="text-[11px] font-semibold text-neutral-900 dark:text-neutral-200 bg-white dark:bg-neutral-800 px-2 py-0.5 rounded border border-neutral-200 dark:border-neutral-700 shadow-2xs">
                      Asignar Cliente
                    </span>
                  </div>

                  {/* Fallback optional manual name input if desired */}
                  <div className="relative">
                    <input
                      type="text"
                      value={manualCustomerName}
                      onChange={(e) => setManualCustomerName(e.target.value)}
                      placeholder="O escribir nombre rápido de ticket..."
                      className="w-full px-3 py-1.5 text-xs bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200/80 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
                    />
                  </div>
                </div>
              )}

              {/* Customer Picker Dropdown / Selector Drawer */}
              {customerPickerOpen && (
                <div className="mt-2 p-3 bg-white dark:bg-[#1c1f26] rounded-2xl border border-neutral-200 dark:border-neutral-700 shadow-xl space-y-2 animate-in fade-in duration-100 z-20">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-900 dark:text-white">Seleccionar Cliente</span>
                    <button
                      type="button"
                      onClick={() => setCustomerPickerOpen(false)}
                      className="text-neutral-400 hover:text-neutral-800 dark:hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Buscar por nombre, teléfono, RFC..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
                      autoFocus
                    />
                  </div>

                  <div className="max-h-48 overflow-y-auto space-y-1 divide-y divide-neutral-100 dark:divide-neutral-800">
                    <button
                      type="button"
                      onClick={() => handleSelectCustomer(null)}
                      className="w-full text-left p-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-lg text-xs flex items-center justify-between text-neutral-600 dark:text-neutral-300"
                    >
                      <span>Consumidor Final (Sin asignar)</span>
                      {!selectedCustomer && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                    </button>

                    {filteredCustomers.map((cust) => (
                      <button
                        key={cust.id}
                        type="button"
                        onClick={() => handleSelectCustomer(cust)}
                        className={`w-full text-left p-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-lg text-xs flex items-center justify-between transition-colors ${
                          selectedCustomer?.id === cust.id ? 'bg-neutral-50 dark:bg-neutral-800 font-bold' : ''
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <span>{cust.name}</span>
                            {cust.tier === 'vip' && (
                              <span className="text-[10px] text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950 px-1 py-0.2 rounded font-bold">
                                ⭐ VIP
                              </span>
                            )}
                            {cust.tier === 'frecuente' && (
                              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-1 py-0.2 rounded font-bold">
                                🎖️ Frecuente
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-neutral-400 dark:text-neutral-500">
                            {cust.phone || cust.email || `LTV: $${cust.totalPurchases.toFixed(2)}`}
                          </div>
                        </div>

                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 font-mono-num">
                          {cust.ordersCount} compras
                        </span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setCustomerPickerOpen(false);
                      setCustomerModalOpen(true);
                    }}
                    className="w-full py-1.5 px-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-lg transition-colors flex items-center justify-center gap-1"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>+ Registrar Nuevo Cliente</span>
                  </button>
                </div>
              )}
            </div>

            {/* Cart Items List */}
            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {cart.length === 0 ? (
                <div className="py-12 text-center text-neutral-400 dark:text-neutral-500">
                  <ShoppingCart className="w-8 h-8 stroke-1 mx-auto mb-2 text-neutral-300 dark:text-neutral-700" />
                  <p className="text-xs font-medium">El carrito de venta está vacío</p>
                  <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-0.5">
                    Selecciona artículos del catálogo a la izquierda
                  </p>
                </div>
              ) : (
                cart.map((item) => {
                  const lineTotal = item.product.salePrice * item.quantity;
                  const isAtMaxStock = item.quantity >= item.product.stock;

                  return (
                    <div
                      key={item.product.id}
                      className="p-3 bg-neutral-50 dark:bg-[#1c1f26] rounded-xl border border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                          {item.product.name}
                        </div>
                        <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono-num mt-0.5">
                          ${item.product.salePrice.toFixed(2)} c/u
                        </div>
                      </div>

                      {/* Quantity Controls with strict stock cap */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, -1)}
                          className="w-6 h-6 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 flex items-center justify-center text-neutral-700 dark:text-neutral-300"
                        >
                          <Minus className="w-3 h-3" />
                        </button>

                        <span className="w-7 text-center font-mono-num font-bold text-xs text-neutral-900 dark:text-white">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, 1)}
                          disabled={isAtMaxStock}
                          className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                            isAtMaxStock
                              ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-300 dark:text-neutral-600 cursor-not-allowed'
                              : 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300'
                          }`}
                          title={isAtMaxStock ? `Stock máximo (${item.product.stock})` : 'Aumentar'}
                        >
                          <Plus className="w-3 h-3" />
                        </button>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-1 text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 ml-1"
                          title="Eliminar de venta"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="w-16 text-right font-mono-num font-bold text-xs text-neutral-900 dark:text-white">
                        ${lineTotal.toFixed(2)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Checkout & Summary Footer */}
          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 mt-4 space-y-4">
            {/* Payment Method Selector */}
            <div>
              <label className="block text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-1.5">
                Método de Pago
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                    paymentMethod === 'card'
                      ? 'border-neutral-900 dark:border-white bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-2xs'
                      : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#1c1f26] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Tarjeta</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                    paymentMethod === 'cash'
                      ? 'border-neutral-900 dark:border-white bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-2xs'
                      : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#1c1f26] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <Banknote className="w-3.5 h-3.5" />
                  <span>Efectivo</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('transfer')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                    paymentMethod === 'transfer'
                      ? 'border-neutral-900 dark:border-white bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 shadow-2xs'
                      : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#1c1f26] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Transferencia</span>
                </button>
              </div>
            </div>

            {/* Discount and Subtotals */}
            <div className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
              <div className="flex items-center justify-between">
                <span>Subtotal neto</span>
                <span className="font-mono-num font-medium text-neutral-800 dark:text-neutral-200">
                  ${subtotalNet.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Impuesto IVA (21%)</span>
                <span className="font-mono-num font-medium text-neutral-800 dark:text-neutral-200">
                  ${taxNet.toFixed(2)}
                </span>
              </div>
              {numericDiscount > 0 && (
                <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400 font-medium">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Descuento aplicado {selectedCustomer ? `(${selectedCustomer.tier.toUpperCase()})` : ''}</span>
                  </span>
                  <span className="font-mono-num font-bold">-${numericDiscount.toFixed(2)}</span>
                </div>
              )}

              {/* Total Callout */}
              <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 flex items-baseline justify-between">
                <div>
                  <div className="text-[11px] text-neutral-400 dark:text-neutral-500 uppercase tracking-wider font-semibold">
                    Total a Cobrar
                  </div>
                  <div className="text-[11px] text-neutral-400 dark:text-neutral-500">
                    {cart.reduce((acc, c) => acc + c.quantity, 0)} artículos seleccionados
                  </div>
                </div>
                <div className="font-display font-extrabold text-3xl font-mono-num text-neutral-900 dark:text-white">
                  ${finalTotal.toFixed(2)}
                </div>
              </div>
            </div>

            {/* Complete Sale Button */}
            <button
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className={`w-full py-3 px-4 rounded-xl text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2 ${
                cart.length === 0
                  ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-600 cursor-not-allowed'
                  : 'bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 cursor-pointer active:scale-[0.99]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
              <span>Finalizar Venta & Emitir Comprobante</span>
            </button>
          </div>
        </div>
      </div>

      {/* POS Quick Customer Modal */}
      <CustomerModal
        isOpen={customerModalOpen}
        onClose={() => setCustomerModalOpen(false)}
        onCustomerCreated={(newCust) => {
          setSelectedCustomer(newCust);
          setApplyTierDiscount(true);
        }}
      />

      {/* Customer Quick History Modal */}
      <CustomerHistoryModal
        customer={selectedCustomer}
        onClose={() => setCustomerHistoryModalOpen(false)}
      />
    </div>
  );
};
