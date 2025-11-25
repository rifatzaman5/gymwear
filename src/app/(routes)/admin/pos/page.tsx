// POS Page - Point of Sale System
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { POSProduct, POSCart, CartItem, POSCustomer, POSVariant, PaymentMethodType, POSOrderData, POSOrder } from './types';
import ProductSearch from './components/ProductSearch';
import ProductGrid from './components/ProductGrid';
import CartPanel from './components/CartPanel';
import CustomerSelector from './components/CustomerSelector';
import VariantSelector from './components/VariantSelector';
import PaymentModal from './components/PaymentModal';
import HeldOrders from './components/HeldOrders';
import SalesHistory from './components/SalesHistory';
import { getPOSProducts } from './services/posProductService';
import { createPOSOrder, getPOSOrders } from './services/posOrderService';
import { holdCart, getHeldCarts, retrieveHeldCart, clearHeldCart } from './services/posCartService';
import { Archive, Receipt, Filter, History } from 'lucide-react';

const TAX_RATE = 0.08; // 8% tax rate

export default function POSPage() {
  // State
  const [products, setProducts] = useState<POSProduct[]>([]);
  const [cart, setCart] = useState<POSCart>({
    items: [],
    subtotal: 0,
    tax: 0,
    taxRate: TAX_RATE,
    discount: 0,
    total: 0,
  });
  const [customer, setCustomer] = useState<POSCustomer | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<POSProduct | null>(null);
  const [loading, setLoading] = useState(false);
  const [heldCarts, setHeldCarts] = useState(getHeldCarts());
  const [recentOrders, setRecentOrders] = useState<POSOrder[]>([]);
  const [allOrders, setAllOrders] = useState<POSOrder[]>([]);
  const [activeTab, setActiveTab] = useState<'products' | 'held' | 'history' | 'allSales'>('products');

  // Modals
  const [showCustomerSelector, setShowCustomerSelector] = useState(false);
  const [showVariantSelector, setShowVariantSelector] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Load products
  useEffect(() => {
    loadProducts();
    loadRecentOrders();
  }, []);

  // Memoized cart signature for detecting changes
  const cartSignature = useMemo(() => {
    return cart.items.map(i => `${i.id}:${i.quantity}:${i.subtotal}`).join('|');
  }, [cart.items]);

  // Update cart totals whenever items change
  useEffect(() => {
    setCart(prev => {
      const subtotal = prev.items.reduce((sum, item) => sum + item.subtotal, 0);
      const tax = subtotal * TAX_RATE;
      const total = subtotal + tax - prev.discount;

      return {
        ...prev,
        subtotal,
        tax,
        total: Math.max(0, total),
      };
    });
  }, [cartSignature, cart.discount]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await getPOSProducts(searchQuery);
      setProducts(data);
    } catch (error) {
      console.error('Failed to load products:', error);
      alert('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const loadRecentOrders = async () => {
    try {
      const { orders } = await getPOSOrders(new Date().toISOString().split('T')[0], 20);
      setRecentOrders(orders);
    } catch (error) {
      console.error('Failed to load recent orders:', error);
    }
  };

  const loadAllOrders = async () => {
    try {
      const { orders } = await getPOSOrders(undefined, 100);
      setAllOrders(orders);
    } catch (error) {
      console.error('Failed to load all orders:', error);
    }
  };

  // Search products
  useEffect(() => {
    const debounce = setTimeout(() => {
      loadProducts();
    }, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery]);

  const handleProductSelect = (product: POSProduct) => {
    if (product.productType === 'variant') {
      setSelectedProduct(product);
      setShowVariantSelector(true);
    } else {
      addToCart(product);
    }
  };

  const handleVariantSelect = (variant: POSVariant) => {
    if (selectedProduct) {
      addToCart(selectedProduct, variant);
    }
  };

  const addToCart = (product: POSProduct, variant?: POSVariant) => {
    const itemId = variant ? `${product._id}-${variant.variantId}` : product._id;
    const existingItem = cart.items.find(item => item.id === itemId);

    if (existingItem) {
      // Update quantity
      updateQuantity(itemId, existingItem.quantity + 1);
    } else {
      // Add new item
      const unitPrice = variant
        ? (variant.discountedPrice || variant.price)
        : (product.discountedPrice || product.price);

      const newItem: CartItem = {
        id: itemId,
        product,
        variantId: variant?.variantId,
        variant,
        quantity: 1,
        unitPrice,
        discount: 0,
        subtotal: unitPrice,
        color: variant?.color,
        size: variant?.size,
      };

      setCart(prev => ({
        ...prev,
        items: [...prev.items, newItem],
      }));
    }
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    setCart(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === itemId
          ? { ...item, quantity, subtotal: item.unitPrice * quantity - item.discount }
          : item
      ),
    }));
  };

  const removeItem = (itemId: string) => {
    setCart(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId),
    }));
  };

  const clearCart = () => {
    if (confirm('Are you sure you want to clear the cart?')) {
      setCart({
        items: [],
        subtotal: 0,
        tax: 0,
        taxRate: TAX_RATE,
        discount: 0,
        total: 0,
      });
      setCustomer(null);
    }
  };

  const handleHoldCart = () => {
    if (cart.items.length === 0) {
      alert('Cart is empty');
      return;
    }

    const customerName = customer
      ? `${customer.firstName} ${customer.lastName}`
      : undefined;

    holdCart({ ...cart, customer: customer ?? undefined }, customerName);
    setHeldCarts(getHeldCarts());

    // Clear current cart
    setCart({
      items: [],
      subtotal: 0,
      tax: 0,
      taxRate: TAX_RATE,
      discount: 0,
      total: 0,
    });
    setCustomer(null);

    alert('Order held successfully');
    setActiveTab('held');
  };

  const handleRetrieveCart = (cartId: string) => {
    const held = retrieveHeldCart(cartId);
    if (held) {
      setCart(held.cart);
      setCustomer(held.cart.customer || null);
      setHeldCarts(getHeldCarts());
      setActiveTab('products');
    }
  };

  const handleDeleteHeldCart = (cartId: string) => {
    if (confirm('Are you sure you want to delete this held order?')) {
      clearHeldCart(cartId);
      setHeldCarts(getHeldCarts());
    }
  };

  const handleCheckout = () => {
    if (cart.items.length === 0) {
      alert('Cart is empty');
      return;
    }
    setShowPaymentModal(true);
  };

  const handlePaymentConfirm = async (paymentMethod: PaymentMethodType, cashAmount?: number) => {
    try {
      console.log('=== Frontend: Creating POS Order ===');
      console.log('Cart items:', cart.items);
      console.log('Payment method:', paymentMethod);
      console.log('Cash amount:', cashAmount);

      const orderData: POSOrderData = {
        items: cart.items.map(item => ({
          product: item.product._id,
          variantId: item.variantId,
          sku: item.variant?.sku || item.product.sku || '',
          quantity: item.quantity,
          price: item.unitPrice,
          size: item.size,
          color: item.color,
          discount: item.discount,
        })),
        customer: customer?._id,
        subtotal: cart.subtotal,
        tax: cart.tax,
        discount: cart.discount,
        total: cart.total,
        paymentMethod,
        cashAmount,
        cardAmount: paymentMethod === 'card' ? cart.total : undefined,
        change: cashAmount && paymentMethod === 'cash' ? cashAmount - cart.total : undefined,
        isPOS: true,
      };

      console.log('Order data being sent:', JSON.stringify(orderData, null, 2));

      const order = await createPOSOrder(orderData);

      console.log('Order created successfully:', order);

      // Success!
      alert(`Order #${order.orderNumber} completed successfully!`);

      // Clear cart and reset
      setCart({
        items: [],
        subtotal: 0,
        tax: 0,
        taxRate: TAX_RATE,
        discount: 0,
        total: 0,
      });
      setCustomer(null);
      setShowPaymentModal(false);

      // Reload recent orders
      loadRecentOrders();
      setActiveTab('history');
    } catch (error) {
      console.error('=== Frontend: Order Creation Failed ===');
      console.error('Error details:', error);
      console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
      console.error('Error stack:', error instanceof Error ? error.stack : '');

      alert(`Payment failed: ${error instanceof Error ? error.message : 'Unknown error'}. Check console for details.`);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gray-50">
      {/* Left Panel - Products */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Point of Sale</h1>

          {/* Tabs */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setActiveTab('products')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'products'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Filter className="h-4 w-4 inline mr-2" />
              Products
            </button>
            <button
              onClick={() => setActiveTab('held')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors relative ${
                activeTab === 'held'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Archive className="h-4 w-4 inline mr-2" />
              Held Orders
              {heldCarts.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {heldCarts.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'history'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Receipt className="h-4 w-4 inline mr-2" />
              Today's Sales
            </button>
            <button
              onClick={() => {
                setActiveTab('allSales');
                loadAllOrders();
              }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'allSales'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <History className="h-4 w-4 inline mr-2" />
              All Sales
            </button>
          </div>

          {/* Search - Only show for products tab */}
          {activeTab === 'products' && (
            <ProductSearch
              value={searchQuery}
              onChange={setSearchQuery}
              onBarcodeScanned={(barcode) => {
                // TODO: Implement barcode scanning
                console.log('Barcode scanned:', barcode);
              }}
            />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'products' && (
            <ProductGrid
              products={products}
              onSelectProduct={handleProductSelect}
              loading={loading}
            />
          )}

          {activeTab === 'held' && (
            <HeldOrders
              heldCarts={heldCarts}
              onRetrieve={handleRetrieveCart}
              onDelete={handleDeleteHeldCart}
            />
          )}

          {activeTab === 'history' && (
            <SalesHistory orders={recentOrders} />
          )}

          {activeTab === 'allSales' && (
            <SalesHistory orders={allOrders} showDate />
          )}
        </div>
      </div>

      {/* Right Panel - Cart */}
      <div className="w-96 flex-shrink-0">
        <CartPanel
          cart={cart}
          customer={customer}
          onUpdateQuantity={updateQuantity}
          onRemoveItem={removeItem}
          onClearCart={clearCart}
          onHoldCart={handleHoldCart}
          onCheckout={handleCheckout}
          onSelectCustomer={() => setShowCustomerSelector(true)}
        />
      </div>

      {/* Modals */}
      <CustomerSelector
        isOpen={showCustomerSelector}
        onClose={() => setShowCustomerSelector(false)}
        onSelect={setCustomer}
        currentCustomer={customer}
      />

      <VariantSelector
        isOpen={showVariantSelector}
        product={selectedProduct}
        onClose={() => {
          setShowVariantSelector(false);
          setSelectedProduct(null);
        }}
        onSelect={handleVariantSelect}
      />

      <PaymentModal
        isOpen={showPaymentModal}
        cart={cart}
        customer={customer}
        onClose={() => setShowPaymentModal(false)}
        onConfirm={handlePaymentConfirm}
      />
    </div>
  );
}
