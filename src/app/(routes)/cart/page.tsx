"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { CartItem } from "./components/CartItem";
import { CartSummary } from "./components/CartSummary";
import { cartService, type CartItemResponse } from "./services/cartService";
import { toast } from "../../../helper/toastHelper";
import '@fortawesome/fontawesome-free/css/all.css';

const CartPage = () => {
  const [cartItems, setCartItems] = useState<CartItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch cart data on component mount
  useEffect(() => {
    fetchCartData();

    // Listen for cart updates
    const handleCartUpdate = () => {
      fetchCartData();
    };

    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, []);

  const fetchCartData = async () => {
    try {
      setLoading(true);
      setError(null);
      const cartData = await cartService.getCart();
      
      if (cartData && cartData.items) {
        setCartItems(cartData.items);
      } else {
        setCartItems([]);
      }
    } catch (err) {
      console.error('Failed to fetch cart:', err);
      setError('Failed to load cart items');
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals using cart service
  const totals = cartService.calculateCartTotals(cartItems);
  const freeShippingThreshold = 100;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - totals.subtotal);
  const shippingProgressPercentage = Math.min(100, (totals.subtotal / freeShippingThreshold) * 100);

  // Handle quantity changes
  const updateQuantity = async (itemId: string, newQuantity: number) => {
    try {
      const success = await cartService.updateCartItem(itemId, newQuantity);
      if (success) {
        toast.success('Cart updated successfully');
        await fetchCartData();
      } else {
        toast.error('Failed to update cart item');
      }
    } catch (error) {
      console.error('Error updating cart item:', error);
      toast.error('Failed to update cart item');
    }
  };

  // Handle item removal
  const removeItem = async (itemId: string) => {
    try {
      const success = await cartService.removeCartItem(itemId);
      if (success) {
        toast.success('Item removed from cart');
        await fetchCartData();
        
        // Trigger cart update event
        window.dispatchEvent(new CustomEvent('cartUpdated'));
      } else {
        toast.error('Failed to remove item');
      }
    } catch (error) {
      console.error('Error removing cart item:', error);
      toast.error('Failed to remove item');
    }
  };

  if (loading) {
    return (
      <main className="pt-24">
        <section className="bg-white">
          <div className="mx-auto px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20">
            <div className="flex items-center justify-center py-20">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
                <span className="text-gray-600">Loading cart...</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="pt-24">
        <section className="bg-white">
          <div className="mx-auto px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20">
            <div className="text-center py-20">
              <div className="text-red-500 mb-4">Error loading cart</div>
              <div className="text-gray-500 text-sm mb-4">{error}</div>
              <button 
                onClick={fetchCartData}
                className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
              >
                Try Again
              </button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="pt-24">
      <section className="gym-cart-section bg-white">
        <div className="mx-auto px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 items-start">
            {/* Cart Items Section */}
            <div className="flex-1 w-full">
              <div className="flex flex-col gap-8">
                <header className="flex items-center justify-between">
                  <h2 className="gym-cart-header-title text-black">
                    Cart ({totals.itemCount} items)
                  </h2>
                </header>

                <div className="flex flex-col gap-4">
                  {cartItems.map(item => (
                    <CartItem 
                      key={item._id} 
                      item={item} 
                      onUpdateQuantity={updateQuantity}
                      onRemove={removeItem}
                      getImageUrl={(imagePath, variantThumbnailUrl, colorMedia, color) => cartService.getImageUrl(imagePath, variantThumbnailUrl, colorMedia, color)}
                    />
                  ))}

                  {cartItems.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-gray-500 mb-4">Your cart is empty</p>
                      <Link href="/products" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-black hover:bg-gray-800">
                        Continue Shopping
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Cart Summary Section */}
            {cartItems.length > 0 && (
              <aside className="w-full lg:w-[32rem] flex-shrink-0">
                <CartSummary 
                  cartTotal={totals.subtotal}
                  cartSavings={totals.subtotal - totals.total + totals.shipping + totals.tax}
                  finalAmount={totals.total}
                  remainingForFreeShipping={remainingForFreeShipping}
                  shippingProgressPercentage={shippingProgressPercentage}
                />
              </aside>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default CartPage;