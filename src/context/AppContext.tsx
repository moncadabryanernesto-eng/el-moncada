import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CashShift,
  Category,
  Customer,
  CustomerTier,
  InventoryMovement,
  PaymentMethod,
  Product,
  Sale,
  SaleItem,
  Supplier,
  UserSession,
} from '../types';
import {
  INITIAL_ACTIVE_SHIFT,
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_MOVEMENTS,
  INITIAL_PRODUCTS,
  INITIAL_SALES,
  INITIAL_SUPPLIERS,
  INITIAL_USERS,
} from '../data/initialData';

export type AppView = 'operations' | 'catalog' | 'pos' | 'movements' | 'customers' | 'reports';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  products: Product[];
  categories: Category[];
  suppliers: Supplier[];
  customers: Customer[];
  movements: InventoryMovement[];
  sales: Sale[];
  currentUser: UserSession;
  setCurrentUser: (user: UserSession) => void;
  availableUsers: UserSession[];
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'salesCount'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (productId: string, quantityDelta: number, reason: string, type?: 'in' | 'out' | 'adjustment') => boolean;
  recordSale: (saleData: {
    items: { product: Product; quantity: number }[];
    paymentMethod: PaymentMethod;
    customerId?: string;
    customerName?: string;
    customerPhone?: string;
    customerTier?: CustomerTier;
    customerDiscountApplied?: number;
    discount?: number;
  }) => { success: boolean; sale?: Sale; error?: string };
  addCustomer: (customer: Omit<Customer, 'id' | 'totalPurchases' | 'ordersCount' | 'createdAt'>) => Customer;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  addCategory: (name: string, code: string) => Category;
  addSupplier: (supplier: Omit<Supplier, 'id'>) => Supplier;
  resetToDemoData: () => void;
  activeSaleReceipt: Sale | null;
  setActiveSaleReceipt: (sale: Sale | null) => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;

  // Cash shift (Cierre y Arqueo de Caja)
  currentShift: CashShift | null;
  closedShifts: CashShift[];
  openCashShift: (initialCash: number) => CashShift;
  closeCashShift: (closureData: {
    countedCash: number;
    countedCard: number;
    countedTransfer: number;
    notes?: string;
  }) => CashShift;
  addCashMovement: (type: 'inflow' | 'outflow', amount: number, reason: string) => void;
  lastClosedShiftReport: CashShift | null;
  setLastClosedShiftReport: (shift: CashShift | null) => void;

  // Authentication
  isAuthenticated: boolean;
  login: (identifier: string, pin: string) => { success: boolean; error?: string };
  logout: () => void;

  // Theme
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PRODUCTS: 'nexo_products_v1',
  CATEGORIES: 'nexo_categories_v1',
  SUPPLIERS: 'nexo_suppliers_v1',
  CUSTOMERS: 'nexo_customers_v1',
  MOVEMENTS: 'nexo_movements_v1',
  SALES: 'nexo_sales_v1',
  USER: 'nexo_current_user_v1',
  AUTH: 'nexo_is_authenticated_v1',
  CURRENT_SHIFT: 'nexo_current_shift_v1',
  CLOSED_SHIFTS: 'nexo_closed_shifts_v1',
  THEME: 'nexo_theme_v1',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      return stored ? JSON.parse(stored) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      return stored ? JSON.parse(stored) : INITIAL_CATEGORIES;
    } catch {
      return INITIAL_CATEGORIES;
    }
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SUPPLIERS);
      return stored ? JSON.parse(stored) : INITIAL_SUPPLIERS;
    } catch {
      return INITIAL_SUPPLIERS;
    }
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      return stored ? JSON.parse(stored) : INITIAL_CUSTOMERS;
    } catch {
      return INITIAL_CUSTOMERS;
    }
  });

  const [movements, setMovements] = useState<InventoryMovement[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.MOVEMENTS);
      if (stored) {
        const parsed = JSON.parse(stored) as InventoryMovement[];
        return parsed.map((m) => {
          if (m.user && (m.user.toLowerCase().includes('elena') || m.user.toLowerCase().includes('bryan'))) {
            return { ...m, user: INITIAL_USERS[0].name };
          }
          return m;
        });
      }
      return INITIAL_MOVEMENTS;
    } catch {
      return INITIAL_MOVEMENTS;
    }
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SALES);
      if (stored) {
        const parsed = JSON.parse(stored) as Sale[];
        return parsed.map((s) => {
          if (s.cashier && (s.cashier.toLowerCase().includes('elena') || s.cashier.toLowerCase().includes('bryan'))) {
            return { ...s, cashier: INITIAL_USERS[0].name };
          }
          return s;
        });
      }
      return INITIAL_SALES;
    } catch {
      return INITIAL_SALES;
    }
  });

  const [currentUser, setCurrentUser] = useState<UserSession>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.USER);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (
          parsed.id === 'usr-1' ||
          (parsed.name && (parsed.name.toLowerCase().includes('elena') || parsed.name.toLowerCase().includes('bryan')))
        ) {
          return INITIAL_USERS[0];
        }
        return parsed;
      }
      return INITIAL_USERS[0];
    } catch {
      return INITIAL_USERS[0];
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.AUTH);
      return stored === 'true';
    } catch {
      return false;
    }
  });

  const [currentView, setCurrentView] = useState<AppView>('operations');
  const [activeSaleReceipt, setActiveSaleReceipt] = useState<Sale | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Cash shift states
  const [currentShift, setCurrentShift] = useState<CashShift | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_SHIFT);
      if (stored) {
        const parsed = JSON.parse(stored) as CashShift;
        if (
          parsed.cashierId === 'usr-1' ||
          (parsed.cashierName && (parsed.cashierName.toLowerCase().includes('elena') || parsed.cashierName.toLowerCase().includes('bryan')))
        ) {
          return {
            ...parsed,
            cashierName: INITIAL_USERS[0].name,
          };
        }
        return parsed;
      }
      return INITIAL_ACTIVE_SHIFT;
    } catch {
      return INITIAL_ACTIVE_SHIFT;
    }
  });

  const [closedShifts, setClosedShifts] = useState<CashShift[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CLOSED_SHIFTS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [lastClosedShiftReport, setLastClosedShiftReport] = useState<CashShift | null>(null);

  // Dark / Light Theme
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.THEME);
      if (stored === 'dark' || stored === 'light') return stored;
      return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  const setTheme = (newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
  };

  const toggleTheme = () => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(next === 'dark' ? 'Modo oscuro activado' : 'Modo claro activado', 'info');
      return next;
    });
  };

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MOVEMENTS, JSON.stringify(movements));
  }, [movements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AUTH, isAuthenticated ? 'true' : 'false');
  }, [isAuthenticated]);

  useEffect(() => {
    if (currentShift) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_SHIFT, JSON.stringify(currentShift));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_SHIFT);
    }
  }, [currentShift]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CLOSED_SHIFTS, JSON.stringify(closedShifts));
  }, [closedShifts]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addProduct = (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'salesCount'>): Product => {
    const newId = `prd-${Date.now()}`;
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...productData,
      id: newId,
      createdAt: now,
      updatedAt: now,
      salesCount: 0,
    };

    setProducts((prev) => [newProduct, ...prev]);

    // Record initial stock movement if > 0
    if (newProduct.stock > 0) {
      const initialMovement: InventoryMovement = {
        id: `mov-${Date.now()}`,
        productId: newProduct.id,
        productName: newProduct.name,
        productSku: newProduct.sku,
        type: 'in',
        quantity: newProduct.stock,
        previousStock: 0,
        newStock: newProduct.stock,
        reason: 'Alta de producto con inventario inicial',
        user: currentUser.name,
        timestamp: now,
      };
      setMovements((prev) => [initialMovement, ...prev]);
    }

    showToast(`Producto "${newProduct.name}" creado con éxito`, 'success');
    return newProduct;
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, ...updates, updatedAt: new Date().toISOString() };
          // If stock was directly changed
          if (updates.stock !== undefined && updates.stock !== p.stock) {
            const diff = updates.stock - p.stock;
            const mov: InventoryMovement = {
              id: `mov-${Date.now()}`,
              productId: p.id,
              productName: p.name,
              productSku: p.sku,
              type: diff > 0 ? 'in' : 'adjustment',
              quantity: diff,
              previousStock: p.stock,
              newStock: updates.stock,
              reason: 'Edición directa de stock de producto',
              user: currentUser.name,
              timestamp: new Date().toISOString(),
            };
            setMovements((mPrev) => [mov, ...mPrev]);
          }
          return updated;
        }
        return p;
      })
    );
    showToast('Producto actualizado correctamente', 'success');
  };

  const deleteProduct = (id: string) => {
    const prod = products.find((p) => p.id === id);
    if (!prod) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast(`Producto "${prod.name}" eliminado`, 'info');
  };

  const adjustStock = (
    productId: string,
    quantityDelta: number,
    reason: string,
    type: 'in' | 'out' | 'adjustment' = 'adjustment'
  ): boolean => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) {
      showToast('Producto no encontrado', 'error');
      return false;
    }

    const newStock = prod.stock + quantityDelta;
    if (newStock < 0) {
      showToast('El ajuste resultaría en stock negativo', 'error');
      return false;
    }

    const now = new Date().toISOString();
    const movement: InventoryMovement = {
      id: `mov-${Date.now()}`,
      productId: prod.id,
      productName: prod.name,
      productSku: prod.sku,
      type,
      quantity: quantityDelta,
      previousStock: prod.stock,
      newStock,
      reason: reason || (quantityDelta > 0 ? 'Entrada manual' : 'Salida manual'),
      user: currentUser.name,
      timestamp: now,
    };

    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: newStock, updatedAt: now } : p))
    );
    setMovements((prev) => [movement, ...prev]);

    showToast(`Stock de "${prod.name}" actualizado a ${newStock} ${prod.unit}`, 'success');
    return true;
  };

  const recordSale = (saleData: {
    items: { product: Product; quantity: number }[];
    paymentMethod: PaymentMethod;
    customerId?: string;
    customerName?: string;
    customerPhone?: string;
    customerTier?: CustomerTier;
    customerDiscountApplied?: number;
    discount?: number;
  }): { success: boolean; sale?: Sale; error?: string } => {
    if (saleData.items.length === 0) {
      return { success: false, error: 'El carrito está vacío' };
    }

    // Strict validation: check all stocks
    for (const item of saleData.items) {
      const currentProd = products.find((p) => p.id === item.product.id);
      if (!currentProd) {
        return { success: false, error: `El producto ${item.product.name} no existe` };
      }
      if (item.quantity > currentProd.stock) {
        return {
          success: false,
          error: `Stock insuficiente para "${currentProd.name}". Disponible: ${currentProd.stock}, Solicitado: ${item.quantity}`,
        };
      }
    }

    const now = new Date().toISOString();
    const nextFolioNumber = 1090 + sales.length + 1;
    const folio = `VTA-${nextFolioNumber}`;

    const saleItems: SaleItem[] = saleData.items.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      sku: item.product.sku,
      quantity: item.quantity,
      unitPrice: item.product.salePrice,
      costPrice: item.product.costPrice,
      total: item.product.salePrice * item.quantity,
    }));

    const rawTotal = saleItems.reduce((acc, curr) => acc + curr.total, 0);
    const discount = Math.max(0, saleData.discount || 0);
    const totalWithDiscount = Math.max(0, rawTotal - discount);
    const subtotal = Number((totalWithDiscount / 1.21).toFixed(2));
    const tax = Number((totalWithDiscount - subtotal).toFixed(2));

    const newSale: Sale = {
      id: `sale-${Date.now()}`,
      folio,
      items: saleItems,
      subtotal,
      tax,
      discount,
      total: totalWithDiscount,
      paymentMethod: saleData.paymentMethod,
      customerId: saleData.customerId,
      customerName: saleData.customerName?.trim() || 'Cliente Mostrador',
      customerPhone: saleData.customerPhone,
      customerTier: saleData.customerTier,
      customerDiscountApplied: saleData.customerDiscountApplied,
      cashier: currentUser.name,
      timestamp: now,
      status: 'completed',
    };

    // Prepare movements and stock updates
    const newMovements: InventoryMovement[] = [];
    const stockMap = new Map<string, number>();

    for (const item of saleData.items) {
      const currentProd = products.find((p) => p.id === item.product.id)!;
      const updatedStock = currentProd.stock - item.quantity;
      stockMap.set(item.product.id, updatedStock);

      newMovements.push({
        id: `mov-${Date.now()}-${item.product.id}`,
        productId: currentProd.id,
        productName: currentProd.name,
        productSku: currentProd.sku,
        type: 'sale',
        quantity: -item.quantity,
        previousStock: currentProd.stock,
        newStock: updatedStock,
        reason: `Venta presencial ticket ${folio}`,
        reference: folio,
        user: currentUser.name,
        timestamp: now,
      });
    }

    // Apply stock decrement and increment salesCount
    setProducts((prev) =>
      prev.map((p) => {
        if (stockMap.has(p.id)) {
          const nextStock = stockMap.get(p.id)!;
          const soldQty = saleData.items.find((it) => it.product.id === p.id)?.quantity || 0;
          return {
            ...p,
            stock: nextStock,
            salesCount: (p.salesCount || 0) + soldQty,
            updatedAt: now,
          };
        }
        return p;
      })
    );

    // Update customer stats if registered customer
    if (saleData.customerId) {
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id === saleData.customerId) {
            return {
              ...c,
              totalPurchases: Number((c.totalPurchases + totalWithDiscount).toFixed(2)),
              ordersCount: c.ordersCount + 1,
              lastPurchaseDate: now,
            };
          }
          return c;
        })
      );
    }

    setMovements((prev) => [...newMovements, ...prev]);
    setSales((prev) => [newSale, ...prev]);

    setActiveSaleReceipt(newSale);
    showToast(`Venta ${folio} completada ($${totalWithDiscount.toFixed(2)})`, 'success');

    return { success: true, sale: newSale };
  };

  const addCustomer = (
    customerData: Omit<Customer, 'id' | 'totalPurchases' | 'ordersCount' | 'createdAt'>
  ): Customer => {
    const newId = `cust-${Date.now()}`;
    const now = new Date().toISOString();
    const newCustomer: Customer = {
      ...customerData,
      id: newId,
      name: customerData.name.trim(),
      email: customerData.email?.trim() || undefined,
      phone: customerData.phone?.trim() || undefined,
      taxId: customerData.taxId?.trim() || undefined,
      address: customerData.address?.trim() || undefined,
      notes: customerData.notes?.trim() || undefined,
      discountPercent: Number(customerData.discountPercent) || 0,
      totalPurchases: 0,
      ordersCount: 0,
      createdAt: now,
    };

    setCustomers((prev) => [newCustomer, ...prev]);
    showToast(`Cliente "${newCustomer.name}" registrado con éxito`, 'success');
    return newCustomer;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
    showToast('Cliente actualizado correctamente', 'success');
  };

  const deleteCustomer = (id: string) => {
    const target = customers.find((c) => c.id === id);
    if (!target) return;
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    showToast(`Cliente "${target.name}" eliminado`, 'info');
  };

  const addCategory = (name: string, code: string): Category => {
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: name.trim(),
      code: (code || name.substring(0, 3)).toUpperCase().trim(),
    };
    setCategories((prev) => [...prev, newCat]);
    showToast(`Categoría "${newCat.name}" agregada`, 'success');
    return newCat;
  };

  const addSupplier = (supplierData: Omit<Supplier, 'id'>): Supplier => {
    const newSup: Supplier = {
      ...supplierData,
      id: `sup-${Date.now()}`,
    };
    setSuppliers((prev) => [...prev, newSup]);
    showToast(`Proveedor "${newSup.name}" registrado`, 'success');
    return newSup;
  };

  const openCashShift = (initialCash: number): CashShift => {
    const newShift: CashShift = {
      id: `shift-${Date.now()}`,
      openedAt: new Date().toISOString(),
      cashierId: currentUser.id,
      cashierName: currentUser.name,
      initialCash: Math.max(0, initialCash),
      status: 'open',
      cashMovements: [],
    };
    setCurrentShift(newShift);
    showToast(`Turno de caja abierto con fondo inicial de $${newShift.initialCash.toFixed(2)}`, 'success');
    return newShift;
  };

  const closeCashShift = (closureData: {
    countedCash: number;
    countedCard: number;
    countedTransfer: number;
    notes?: string;
  }): CashShift => {
    if (!currentShift) {
      throw new Error('No hay un turno de caja activo para cerrar');
    }

    const shiftOpenTime = new Date(currentShift.openedAt).getTime();
    
    // Calculate sales that occurred during this shift
    const shiftSales = sales.filter((s) => {
      const saleTime = new Date(s.timestamp).getTime();
      return saleTime >= shiftOpenTime;
    });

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
    const expectedCard = cardSales;
    const expectedTransfer = transferSales;

    const cashDifference = closureData.countedCash - expectedCash;
    const cardDifference = closureData.countedCard - expectedCard;
    const transferDifference = closureData.countedTransfer - expectedTransfer;

    const folioCount = closedShifts.length + 1;
    const closingFolio = `CRTE-Z-${folioCount.toString().padStart(4, '0')}`;

    const closed: CashShift = {
      ...currentShift,
      closedAt: new Date().toISOString(),
      status: 'closed',
      expectedCash,
      countedCash: closureData.countedCash,
      cashDifference,
      expectedCard,
      countedCard: closureData.countedCard,
      cardDifference,
      expectedTransfer,
      countedTransfer: closureData.countedTransfer,
      transferDifference,
      totalSalesAmount: shiftSales.reduce((acc, s) => acc + s.total, 0),
      totalSalesCount: shiftSales.length,
      notes: closureData.notes,
      closingFolio,
    };

    setClosedShifts((prev) => [closed, ...prev]);
    setCurrentShift(null);
    setLastClosedShiftReport(closed);

    const diffAbs = Math.abs(cashDifference);
    if (diffAbs < 0.01) {
      showToast(`Arqueo de caja ${closingFolio} cerrado: CUADRADO EXACTO`, 'success');
    } else if (cashDifference > 0) {
      showToast(`Arqueo cerrado con SOBRANTE de $${cashDifference.toFixed(2)}`, 'info');
    } else {
      showToast(`Arqueo cerrado con FALTANTE de $${Math.abs(cashDifference).toFixed(2)}`, 'error');
    }

    return closed;
  };

  const addCashMovement = (type: 'inflow' | 'outflow', amount: number, reason: string) => {
    if (!currentShift) {
      showToast('No hay turno de caja abierto para registrar movimientos', 'error');
      return;
    }

    const movement = {
      id: `cm-${Date.now()}`,
      type,
      amount: Math.abs(amount),
      reason: reason.trim() || (type === 'inflow' ? 'Ingreso de efectivo' : 'Retiro menor de efectivo'),
      timestamp: new Date().toISOString(),
    };

    setCurrentShift((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        cashMovements: [...(prev.cashMovements || []), movement],
      };
    });

    showToast(
      `${type === 'inflow' ? 'Ingreso' : 'Retiro'} de caja de $${movement.amount.toFixed(2)} registrado`,
      'info'
    );
  };

  const login = (identifier: string, pin: string): { success: boolean; error?: string } => {
    const cleanId = identifier.trim().toLowerCase();
    const cleanPin = pin.trim();

    const user = INITIAL_USERS.find(
      (u) =>
        u.email.toLowerCase() === cleanId ||
        u.name.toLowerCase() === cleanId ||
        u.id.toLowerCase() === cleanId
    );

    if (!user) {
      return { success: false, error: 'Usuario o correo no reconocido en el sistema.' };
    }

    if (user.pin !== cleanPin) {
      return { success: false, error: 'Código PIN o contraseña incorrecta.' };
    }

    setCurrentUser(user);
    setIsAuthenticated(true);
    showToast(`Bienvenido(a), ${user.name}`, 'success');
    return { success: true };
  };

  const logout = () => {
    setIsAuthenticated(false);
    showToast('Sesión de operador cerrada correctamente', 'info');
  };

  const resetToDemoData = () => {
    setProducts(INITIAL_PRODUCTS);
    setCategories(INITIAL_CATEGORIES);
    setSuppliers(INITIAL_SUPPLIERS);
    setCustomers(INITIAL_CUSTOMERS);
    setMovements(INITIAL_MOVEMENTS);
    setSales(INITIAL_SALES);
    setCurrentUser(INITIAL_USERS[0]);
    setIsAuthenticated(true);
    setCurrentShift(INITIAL_ACTIVE_SHIFT);
    setClosedShifts([]);
    setLastClosedShiftReport(null);
    localStorage.clear();
    showToast('Datos de demostración restablecidos', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        products,
        categories,
        suppliers,
        customers,
        movements,
        sales,
        currentUser,
        setCurrentUser,
        availableUsers: INITIAL_USERS,
        currentView,
        setCurrentView,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustStock,
        recordSale,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addCategory,
        addSupplier,
        resetToDemoData,
        activeSaleReceipt,
        setActiveSaleReceipt,
        toasts,
        showToast,
        removeToast,
        currentShift,
        closedShifts,
        openCashShift,
        closeCashShift,
        addCashMovement,
        lastClosedShiftReport,
        setLastClosedShiftReport,
        isAuthenticated,
        login,
        logout,
        theme,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
