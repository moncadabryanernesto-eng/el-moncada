export type StockStatus = 'healthy' | 'low' | 'out';

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  supplierId: string;
  supplierName: string;
  salePrice: number;
  costPrice: number;
  stock: number;
  minStock: number;
  unit: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  salesCount: number;
}

export interface Category {
  id: string;
  name: string;
  code: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
}

export type MovementType = 'in' | 'out' | 'sale' | 'adjustment';

export interface InventoryMovement {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  type: MovementType;
  quantity: number; // positive for in/purchase, negative for sale/out/adjustment loss
  previousStock: number;
  newStock: number;
  reason: string;
  reference?: string;
  user: string;
  timestamp: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SaleItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  total: number;
}

export type CustomerTier = 'regular' | 'frecuente' | 'vip';

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  taxId?: string; // RFC, CIF, RUT o Cédula fiscal
  address?: string;
  tier: CustomerTier;
  discountPercent: number; // e.g. 0, 5, 10
  notes?: string;
  totalPurchases: number;
  ordersCount: number;
  lastPurchaseDate?: string;
  createdAt: string;
}

export type PaymentMethod = 'cash' | 'card' | 'transfer';

export interface Sale {
  id: string;
  folio: string;
  items: SaleItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  customerTier?: CustomerTier;
  customerDiscountApplied?: number;
  cashier: string;
  timestamp: string;
  status: 'completed' | 'cancelled';
}

export interface UserSession {
  id: string;
  name: string;
  role: string;
  initials: string;
  email: string;
  pin: string;
  avatarColor?: string;
}

export interface CashDenominationCount {
  denomination: number;
  count: number;
}

export interface CashShift {
  id: string;
  openedAt: string;
  closedAt?: string;
  cashierId: string;
  cashierName: string;
  initialCash: number;
  status: 'open' | 'closed';
  
  // Computed upon closure
  expectedCash?: number;
  countedCash?: number;
  cashDifference?: number; // countedCash - expectedCash (positive = surplus, negative = deficit)
  
  expectedCard?: number;
  countedCard?: number;
  cardDifference?: number;
  
  expectedTransfer?: number;
  countedTransfer?: number;
  transferDifference?: number;
  
  totalSalesAmount?: number;
  totalSalesCount?: number;
  cashMovements?: {
    id: string;
    type: 'inflow' | 'outflow'; // e.g. retiro de efectivo / pago menor
    amount: number;
    reason: string;
    timestamp: string;
  }[];
  notes?: string;
  closingFolio?: string;
}
