"use client";

import React from 'react';

import '@fortawesome/fontawesome-free/css/all.css';
import CheckoutForm from './components/CheckoutForm';
import OrderSummary from './components/OrderSummary';

const CheckoutPage = () => {

  return (
    <main className="pt-24">
      <section className="px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20 bg-white">
        <div className="mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Checkout Form */}
            <CheckoutForm />

            {/* Order Summary - Sticky on large screens */}
            <OrderSummary />
          </div>
        </div>
      </section>
    </main>
  );
};

export default CheckoutPage;
