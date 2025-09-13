"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "@fortawesome/fontawesome-free/css/all.css";
import CheckoutForm from "./components/CheckoutForm";
import OrderSummary from "./components/OrderSummary";
import { isAuthenticated } from "../../../helper/helper";
import { toast } from "../../../helper/toastHelper";

const CheckoutPage = () => {
  const router = useRouter();
  const [discountCode, setDiscountCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated
    if (!isAuthenticated()) {
      toast.error('Please login to continue with checkout');
      router.push('/login?redirect=/checkout');
      return;
    }
    setLoading(false);
  }, [router]);

  const handleDiscountApply = (code: string, discount: number) => {
    setDiscountCode(code);
    setDiscountAmount(discount);
  };

  interface OrderData {
  orderId: string;
  status: string;
  total: number;
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  shippingAddress: {
    fullName: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: string;
  createdAt: string;
}

const handleOrderCreate = (orderData: OrderData) => {
    console.log('Order created:', orderData);
    // Additional order creation logic can be added here
  };

  if (loading) {
    return (
      <main className="pt-24">
        <section className="px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20 bg-white">
          <div className="mx-auto">
            <div className="flex items-center justify-center py-20">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
                <span className="text-gray-600">Loading checkout...</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }
  return (
    <main className="pt-24">
      <section className="px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20 bg-white">
        <div className="mx-auto">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-500">
            <Link href="/cart" className="hover:text-black">
              Cart
            </Link>
            <span className="mx-2 text-gray-400">/</span>
            <span className="text-black">Checkout</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            <CheckoutForm
              onOrderCreate={handleOrderCreate}
              discountCode={discountCode}
              discountAmount={discountAmount}
            />
            <OrderSummary
              discountCode={discountCode}
              onDiscountApply={handleDiscountApply}
            />
          </div>
        </div>
      </section>
    </main>
  );
};

export default CheckoutPage;