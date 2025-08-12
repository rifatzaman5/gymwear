"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import '@fortawesome/fontawesome-free/css/all.css';

const CartPage = () => {
  const [cartItems, setCartItems] = useState([
    {
      id: 1,
      name: "WORDMARK CREW SOCKS 3 PACK -PEARL WHITE",
      size: "S",
      price: 21600,
      quantity: 1,
      image: "/images/gym-2.svg"
    }
  ]);

  // Calculate totals
  const cartTotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartSavings = 0; // Could be calculated based on discounts
  const finalAmount = cartTotal - cartSavings;
  const freeShippingThreshold = 42481; // 21600 + 20881
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartTotal);
  const shippingProgressPercentage = Math.min(100, (cartTotal / freeShippingThreshold) * 100);

  // Handle quantity changes
  const updateQuantity = (id: number, change: number) => {
    setCartItems(prevItems => 
      prevItems.map(item => 
        item.id === id ? { ...item, quantity: Math.max(1, item.quantity + change) } : item
      )
    );
  };

  // Handle item removal
  const removeItem = (id: number) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== id));
  };

  return (
    <main className="pt-24">
      <section className="gym-cart-section bg-white">
        <div className="mx-auto px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 items-start">
            {/* Cart Items Section */}
            <div className="flex-1 w-full">
              <div className="flex flex-col gap-8">
                {/* Cart Header */}
                <header className="flex items-center justify-between">
                  <h2 className="gym-cart-header-title text-black">
                    Cart ({cartItems.length} items)
                  </h2>
                </header>

                {/* Cart Items */}
                <div className="flex flex-col gap-4">
                  {cartItems.map(item => (
                    <article key={item.id} className="gym-cart-card">
                      <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-start">
                        {/* Product Image and Details */}
                        <div className="flex gap-3 sm:gap-4 flex-1">
                          <div className="flex-shrink-0">
                            <Image 
                              src={item.image} 
                              alt={item.name}
                              width={96}
                              height={96}
                              className="gym-cart-product-image flex-shrink-0"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col gap-2 mb-2">
                              <h3 className="gym-cart-product-title text-black">
                                {item.name}
                              </h3>
                              <p className="gym-cart-product-size text-black">
                                SIZE: {item.size}
                              </p>
                            </div>
                            <p className="gym-cart-product-price">
                              Rs <span className="item-price">{item.price.toLocaleString()}</span>
                            </p>
                          </div>
                        </div>

                        {/* Quantity Controls and Remove */}
                        <div className="flex items-center gap-4 flex-shrink-0">
                          <div className="gym-cart-quantity-controls">
                            <button
                              className="gym-cart-quantity-btn decrease-btn"
                              onClick={() => updateQuantity(item.id, -1)}
                              aria-label="Decrease quantity"
                              type="button"
                            >
                              <i className="fas fa-minus"></i>
                            </button>
                            <span className="gym-cart-quantity-number item-quantity">{item.quantity}</span>
                            <button
                              className="gym-cart-quantity-btn increase-btn"
                              onClick={() => updateQuantity(item.id, 1)}
                              aria-label="Increase quantity"
                              type="button"
                            >
                              <i className="fas fa-plus"></i>
                            </button>
                          </div>
                          <button
                            className="gym-cart-remove-btn"
                            onClick={() => removeItem(item.id)}
                            aria-label="Remove item"
                            type="button"
                          >
                            <i className="fas fa-trash-alt"></i>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}

                  {cartItems.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-gray-500 mb-4">Your cart is empty</p>
                      <Link href="/" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-black hover:bg-gray-800">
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
                <div className="gym-cart-summary">
                  <div className="flex flex-col gap-12">
                    {/* Shipping Information */}
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-2">
                        <h3 className="gym-cart-shipping-title">Shipping</h3>
                        <p className="gym-cart-shipping-text">
                          Spend PKR <span id="remaining-amount">{remainingForFreeShipping.toLocaleString()}</span> to get free shipping
                        </p>

                        {/* Progress Bar */}
                        <div className="gym-cart-progress-track">
                          <div
                            className="gym-cart-progress-indicator"
                            style={{ width: `${shippingProgressPercentage}%` }}
                            id="shipping-progress"
                          ></div>
                        </div>

                        <p className="gym-cart-shipping-text">Free shipping</p>
                      </div>

                      <div className="border-t border-gray-200 my-2"></div>

                      {/* Price Breakdown */}
                      <div className="flex flex-col gap-4">
                        <div className="gym-cart-price-row">
                          <span className="gym-cart-price-label">Total</span>
                          <span className="gym-cart-price-value">Rs <span id="cart-total">{cartTotal.toLocaleString()}</span></span>
                        </div>
                        <div className="gym-cart-price-row">
                          <span className="gym-cart-price-label">Saving</span>
                          <span className="gym-cart-price-value">Rs <span id="cart-savings">{cartSavings.toLocaleString()}</span></span>
                        </div>
                      </div>

                      <div className="border-t border-gray-200 my-2"></div>

                      {/* Final Amount */}
                      <div className="gym-cart-price-row">
                        <span className="gym-cart-price-label">You pay</span>
                        <span className="gym-cart-price-value">Rs <span id="final-amount">{finalAmount.toLocaleString()}</span></span>
                      </div>

                      {/* Checkout Button */}
                      <Link href="#checkout" className="gym-cart-checkout-btn">
                        <span className="gym-cart-checkout-text">Check out Securely</span>
                        <i className="fas fa-arrow-right"></i>
                      </Link>
                    </div>

                    {/* Payment Methods */}
                    <div className="gym-cart-payment-icons">
                      <button className="gym-cart-payment-icon-link hover:scale-110 transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 rounded p-1" data-payment="mastercard">
                        <Image src="/images/MasterCard.svg" alt="Pay with Mastercard" width={40} height={25} className="gym-cart-payment-icon" />
                      </button>
                      <button className="gym-cart-payment-icon-link hover:scale-110 transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 rounded p-1" data-payment="visa">
                        <Image src="/images/Visa.svg" alt="Pay with Visa" width={40} height={25} className="gym-cart-payment-icon" />
                      </button>
                      <button className="gym-cart-payment-icon-link hover:scale-110 transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 rounded p-1" data-payment="paypal">
                        <Image src="/images/PayPal.svg" alt="Pay with PayPal" width={40} height={25} className="gym-cart-payment-icon" />
                      </button>
                      <button className="gym-cart-payment-icon-link hover:scale-110 transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 rounded p-1" data-payment="unionpay">
                        <Image src="/images/unionpay.svg" alt="Pay with UnionPay" width={40} height={25} className="gym-cart-payment-icon" />
                      </button>
                    </div>

                    {/* Continue Shopping Button */}
                    <Link href="/" className="gym-cart-continue-btn">
                      <span className="gym-cart-continue-text">Continue Shopping</span>
                      <i className="fas fa-arrow-right"></i>
                    </Link>
                  </div>
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default CartPage;