// POS Types and Interfaces

export interface POSProduct {
  _id: string;
  name: string;
  slug: string;
  sku?: string;
  barcode?: string;
  price: number;
  discountedPrice?: number;
  stock: number;
  category: string;
  thumbnailUrl?: string;
  bannerUrls?: string[];
  productType: 'single' | 'variant';
  variants?: POSVariant[];
  colorMedia?: Record<string, ColorMedia>;
}

export interface POSVariant {
  _id: string;
  variantId: string;
  color: string;
  size: string;
  price: number;
  stock: number;
  sku: string;
  discountedPrice?: number;
}

export interface ColorMedia {
  thumbnailUrl?: string;
  bannerUrls?: string[];
}

export interface CartItem {
  id: string; // Unique cart item ID (generated client-side)
  product: POSProduct;
  variantId?: string;
  variant?: POSVariant;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
  color?: string;
  size?: string;
}

export interface POSCart {
  items: CartItem[];
  subtotal: number;
  tax: number;
  taxRate: number; // Tax percentage (e.g., 0.08 for 8%)
  discount: number;
  total: number;
  customer?: POSCustomer;
}

export interface POSCustomer {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  role?: string;
}

export type PaymentMethodType = 'cash' | 'card' | 'split';

export interface PaymentMethod {
  type: PaymentMethodType;
  cashAmount?: number;
  cardAmount?: number;
  change?: number;
  stripePaymentIntentId?: string;
}

export interface POSOrderItem {
  product: string | { _id: string; name: string }; // Product ID or populated product
  variantId?: string;
  sku: string;
  quantity: number;
  price: number;
  size?: string;
  color?: string;
  discount?: number;
}

export interface POSOrderData {
  items: POSOrderItem[];
  customer?: string; // User ID or undefined for guest
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethodType;
  cashAmount?: number;
  cardAmount?: number;
  change?: number;
  isPOS: true;
  notes?: string;
}

export interface POSOrder {
  _id: string;
  orderNumber: string;
  items: POSOrderItem[];
  customer?: POSCustomer;
  paymentMethod: PaymentMethodType;
  cashAmount?: number;
  cardAmount?: number;
  changeGiven?: number;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  cashier?: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
  orderStatus: string;
  paymentStatus: string;
  completedAt?: string;
}

export interface HeldCart {
  id: string;
  cart: POSCart;
  heldAt: string;
  heldBy: string;
  customerName?: string;
}

export type DiscountType = 'percentage' | 'fixed';

export interface Discount {
  type: DiscountType;
  value: number;
  reason?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface GetProductsResponse {
  success: boolean;
  data: POSProduct[];
  message?: string;
}

export interface GetUsersResponse {
  success: boolean;
  data: POSCustomer[];
  message?: string;
}

export interface CreateOrderResponse {
  success: boolean;
  data: POSOrder;
  message?: string;
}

export interface GetOrdersResponse {
  success: boolean;
  data: POSOrder[];
  pagination?: {
    total: number;
    page: number;
    pages: number;
    limit: number;
  };
  message?: string;
}
