// Cart Panel Component
'use client';

import { POSCart, POSCustomer } from '../types';
import CartItem from './CartItem';
import { ShoppingCart, Trash2, Archive } from 'lucide-react';

interface CartPanelProps {
  cart: POSCart;
  customer?: POSCustomer | null;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  onHoldCart: () => void;
  onCheckout: () => void;
  onSelectCustomer: () => void;
}

export default function CartPanel({
  cart,
  customer,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onHoldCart,
  onCheckout,
  onSelectCustomer,
}: CartPanelProps) {
  const isEmpty = cart.items.length === 0;

  return (
    <div className="flex flex-col h-full bg-white border-l border-gray-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Current Order
          </h2>
          {!isEmpty && (
            <button
              onClick={onClearCart}
              className="text-red-500 hover:text-red-700 p-1"
              title="Clear cart"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Customer Selection */}
        <button
          onClick={onSelectCustomer}
          className="w-full text-left px-3 py-2 border border-gray-300 rounded-lg hover:border-blue-500 transition-colors"
        >
          <div className="text-xs text-gray-500 mb-0.5">Customer</div>
          <div className="text-sm font-medium text-gray-900">
            {customer
              ? `${customer.firstName} ${customer.lastName}`
              : 'Walk-in Customer (Guest)'}
          </div>
          {customer?.email && (
            <div className="text-xs text-gray-500 mt-0.5">{customer.email}</div>
          )}
        </button>
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto p-4">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <ShoppingCart className="h-16 w-16 mb-4" />
            <p className="text-center">Cart is empty</p>
            <p className="text-sm text-center mt-2">
              Add products to start a new order
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {cart.items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={onUpdateQuantity}
                onRemove={onRemoveItem}
              />
            ))}
          </div>
        )}
      </div>

      {/* Summary */}
      {!isEmpty && (
        <div className="border-t border-gray-200 p-4 space-y-3">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium">${cart.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">
                Tax ({(cart.taxRate * 100).toFixed(0)}%)
              </span>
              <span className="font-medium">${cart.tax.toFixed(2)}</span>
            </div>
            {cart.discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount</span>
                <span className="font-medium">-${cart.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold border-t pt-2">
              <span>Total</span>
              <span>${cart.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <button
              onClick={onCheckout}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Process Payment
            </button>
            <button
              onClick={onHoldCart}
              className="w-full border border-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
            >
              <Archive className="h-4 w-4" />
              Hold Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
