"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import "@fortawesome/fontawesome-free/css/all.css";

type ActionVariant = "ghost" | "outline";

const ActionLink = ({
  href,
  children,
  icon,
  variant = "ghost",
  ariaLabel,
}: {
  href: string;
  children: React.ReactNode;
  icon?: string;
  variant?: ActionVariant;
  ariaLabel?: string;
}) => {
  const base =
    "inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors focus-visible:ring-2 ring-offset-2 ring-black";
  const styles =
    variant === "outline"
      ? "border border-gray-300 text-gray-900 hover:border-black hover:bg-gray-50"
      : "text-gray-700 hover:text-black hover:bg-gray-100 border border-transparent";
  return (
    <Link href={href} aria-label={ariaLabel} className={`${base} ${styles}`}>
      {icon ? <i className={`${icon} text-sm`} /> : null}
      <span className="font-medium">{children}</span>
    </Link>
  );
};

const CheckoutPage = () => {
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [dutiesTaxes, setDutiesTaxes] = useState("pay_now");
  const [useShippingAddress, setUseShippingAddress] = useState(true);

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
            {/* Checkout Form */}
            <div className="space-y-12">
              <div className="text-center lg:text-left">
                <h1 className="checkout-section-title text-2xl font-bold">
                  Checkout Form
                </h1>
              </div>

              <form className="space-y-6">
                {/* Email Section */}
                <div className="space-y-2">
                  <label className="checkout-label block font-medium">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>

                {/* Delivery Section */}
                <div className="space-y-6">
                  <h2 className="checkout-section-title text-xl font-bold">
                    Delivery
                  </h2>

                  {/* Country */}
                  <div className="space-y-2">
                    <label className="checkout-label block font-medium">
                      Country
                    </label>
                    <div className="relative">
                      <select className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none transition-all duration-200">
                        <option>Enter your country</option>
                        <option>Pakistan</option>
                        <option>India</option>
                        <option>United States</option>
                        <option>United Kingdom</option>
                      </select>
                      <i className="fas fa-chevron-down absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
                    </div>
                  </div>

                  {/* Name Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="checkout-label block font-medium">
                        First Name
                      </label>
                      <input
                        type="text"
                        placeholder="Name"
                        className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="checkout-label block font-medium">
                        Last Name
                      </label>
                      <input
                        type="text"
                        placeholder="Name"
                        className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div className="space-y-2">
                    <label className="checkout-label block font-medium">
                      Address
                    </label>
                    <input
                      type="text"
                      placeholder="Apartment, suite (etc)"
                      className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>

                  {/* City and Postal Code */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="checkout-label block font-medium">
                        City
                      </label>
                      <input
                        type="text"
                        placeholder="Lahore"
                        className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="checkout-label block font-medium">
                        Postal Code (optional)
                      </label>
                      <input
                        type="text"
                        placeholder="5108"
                        className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div className="space-y-2">
                    <label className="checkout-label block font-medium">
                      Number
                    </label>
                    <input
                      type="tel"
                      placeholder="+92 987382 8967"
                      className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>

                {/* Shipping Method */}
                <div className="space-y-4">
                  <label className="checkout-label block font-medium">
                    Shipping Method
                  </label>
                  <div className="bg-gray-50 border border-gray-300 rounded-lg p-4 shadow-sm">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="checkout-shipping-title font-medium">
                          Express Courier (Air)
                        </span>
                        <span className="checkout-shipping-price font-medium">
                          $230
                        </span>
                      </div>
                      <p className="checkout-price-text text-sm text-gray-600">
                        4 to 5 business days
                      </p>
                      <p className="checkout-price-text text-sm text-gray-600">
                        Prepayment of duties and taxes supported
                      </p>
                    </div>
                  </div>
                </div>

                {/* Duties and Taxes */}
                <div className="space-y-4">
                  <label className="checkout-label block font-medium">
                    Duties and taxes
                  </label>

                  {/* Pay now option */}
                  <label className="bg-gray-50 border border-gray-300 rounded-lg p-4 shadow-sm cursor-pointer hover:bg-gray-100 transition-colors duration-200 block">
                    <div className="flex items-start space-x-3">
                      <input
                        type="radio"
                        name="duties_taxes"
                        value="pay_now"
                        className="checkout-radio mt-1"
                        checked={dutiesTaxes === "pay_now"}
                        onChange={() => setDutiesTaxes("pay_now")}
                      />
                      <div className="flex-1">
                        <p className="checkout-label font-medium">Pay now</p>
                        <p className="checkout-input text-sm text-gray-600">
                          No additional fees on delivery
                        </p>
                      </div>
                    </div>
                  </label>

                  {/* Pay on delivery option */}
                  <label className="bg-gray-50 border border-gray-300 rounded-lg p-4 shadow-sm cursor-pointer hover:bg-gray-100 transition-colors duration-200 block">
                    <div className="flex items-start space-x-3">
                      <input
                        type="radio"
                        name="duties_taxes"
                        value="pay_on_delivery"
                        className="checkout-radio mt-1"
                        checked={dutiesTaxes === "pay_on_delivery"}
                        onChange={() => setDutiesTaxes("pay_on_delivery")}
                      />
                      <div className="flex-1">
                        <p className="checkout-label font-medium">
                          Pay on delivery
                        </p>
                        <p className="checkout-input text-sm text-gray-600">
                          Additional fees may apply
                        </p>
                      </div>
                    </div>
                  </label>
                </div>

                {/* Payment Section */}
                <div className="space-y-6">
                  <h2 className="checkout-section-title text-xl font-bold">
                    Payment
                  </h2>

                  <div className="space-y-4">
                    <label className="checkout-label block font-medium">
                      Payment Method
                    </label>

                    {/* Credit/Debit Card Option */}
                    <label className="bg-gray-50 border border-gray-300 rounded-lg p-4 shadow-sm cursor-pointer block">
                      <div className="space-y-6">
                        {/* Card Option Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-start space-x-3">
                            <input
                              type="radio"
                              name="payment_method"
                              value="card"
                              className="checkout-radio mt-1"
                              checked={paymentMethod === "card"}
                              onChange={() => setPaymentMethod("card")}
                            />
                            <div>
                              <p className="checkout-label font-medium">
                                Credit or Debit Card
                              </p>
                              <p className="checkout-input text-sm text-gray-600">
                                No additional fees on delivery
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <div className="w-8 h-6 relative">
                              <Image
                                src="/images/MasterCard.svg"
                                alt="Mastercard"
                                fill
                                style={{ objectFit: "contain" }}
                              />
                            </div>
                            <div className="w-8 h-3 relative">
                              <Image
                                src="/images/Visa.svg"
                                alt="Visa"
                                fill
                                style={{ objectFit: "contain" }}
                              />
                            </div>
                            <div className="w-8 h-2 relative">
                              <Image
                                src="/images/PayPal.svg"
                                alt="PayPal"
                                fill
                                style={{ objectFit: "contain" }}
                              />
                            </div>
                            <div className="w-8 h-5 relative">
                              <Image
                                src="/images/unionpay.svg"
                                alt="UnionPay"
                                fill
                                style={{ objectFit: "contain" }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Card Details */}
                        {paymentMethod === "card" && (
                          <div className="space-y-5" id="card-details">
                            {/* Card Number */}
                            <div className="space-y-2">
                              <label className="checkout-label block font-medium">
                                Card number
                              </label>
                              <input
                                type="text"
                                placeholder="1237 67567 78656"
                                className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                              />
                            </div>

                            {/* Expiration and Security Code */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <label className="checkout-label block font-medium">
                                  Expiration
                                </label>
                                <input
                                  type="text"
                                  placeholder="MM/YYYY"
                                  className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="checkout-label block font-medium">
                                  Security code
                                </label>
                                <input
                                  type="text"
                                  placeholder="****"
                                  className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                />
                              </div>
                            </div>

                            {/* Card Holder Name */}
                            <div className="space-y-2">
                              <label className="checkout-label block font-medium">
                                Card holder name
                              </label>
                              <input
                                type="text"
                                placeholder="Name"
                                className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                              />
                            </div>

                            {/* Use shipping address checkbox */}
                            <label className="flex items-start space-x-3 cursor-pointer">
                              <input
                                type="checkbox"
                                className="checkout-checkbox mt-1"
                                checked={useShippingAddress}
                                onChange={() =>
                                  setUseShippingAddress(!useShippingAddress)
                                }
                              />
                              <p className="checkout-label font-medium">
                                Use shipping address as billing
                              </p>
                            </label>
                          </div>
                        )}
                      </div>
                    </label>

                    {/* More Payment Options */}
                    <label className="bg-gray-50 border border-gray-300 rounded-lg p-4 shadow-sm cursor-pointer hover:bg-gray-100 transition-colors duration-200 block">
                      <div className="flex items-start space-x-3">
                        <input
                          type="radio"
                          name="payment_method"
                          value="more_options"
                          className="checkout-radio mt-1"
                          checked={paymentMethod === "more_options"}
                          onChange={() => setPaymentMethod("more_options")}
                        />
                        <p className="checkout-label font-medium">
                          More payment options
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Actions: Return to Cart + Continue Shopping + Pay Now */}
                <div className="pt-6 flex items-center justify-between gap-3 flex-wrap">
                  <ActionLink
                    href="/cart"
                    variant="ghost"
                    icon="fas fa-arrow-left"
                    ariaLabel="Return to cart"
                  >
                    Return to cart
                  </ActionLink>

                  <div className="ml-auto flex items-center gap-3">
                    

                    <button
                      type="submit"
                      className="checkout-green-bg px-6 py-3 rounded-lg flex items-center justify-center gap-2 text-black font-semibold hover:opacity-90 transition-opacity duration-200 bg-green-400 shadow-md"
                    >
                      <span className="font-semibold">Pay Now</span>
                      <i className="fas fa-arrow-right" />
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Order Summary - Sticky on large screens */}
            <div className="lg:pl-8">
              <div className="sticky top-24 bg-white rounded-lg shadow-sm p-6 space-y-8">
                {/* Product Item */}
                <div className="space-y-6">
                  {/* Product Card */}
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center gap-4">
                      {/* Product Image */}
                      <Link
                        href="/product-detail"
                        className="flex-shrink-0 relative w-20 h-20 md:w-24 md:h-24"
                      >
                        <Image
                          className="checkout-product-image rounded-lg"
                          src="/images/gym-2.svg"
                          alt="WORDMARK CREW SOCKS 3 PACK -PEARL WHITE"
                          fill
                          style={{ objectFit: "cover" }}
                        />
                      </Link>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <div className="space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                            <Link
                              href="/product-detail"
                              className="checkout-product-title flex-1 pr-2 font-medium hover:underline"
                            >
                              WORDMARK CREW SOCKS 3 PACK -PEARL WHITE
                            </Link>
                            <div className="checkout-shipping-price flex-shrink-0 font-medium">
                              Rs 21,600.00
                            </div>
                          </div>
                          <p className="checkout-product-size text-sm text-gray-600">
                            SIZE: S
                          </p>
                        </div>
                      </div>

                      {/* Quantity Badge */}
                      <div className="flex-shrink-0">
                        <span className="checkout-quantity-badge inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-200 text-gray-800 font-medium text-sm">
                          1
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <Link
                        href="/cart"
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        Edit cart
                      </Link>
                      <ActionLink
                        href="/product-detail"
                        variant="ghost"
                        icon="fas fa-external-link-alt"
                        ariaLabel="View product"
                      >
                        View product
                      </ActionLink>
                    </div>
                  </div>

                  {/* Discount Code Field */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="Discount code or gift card"
                        className="checkout-input w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        id="discount-input"
                      />
                    </div>
                    <button
                      type="button"
                      className="px-6 py-3 bg-gray-50 border border-gray-300 rounded-lg shadow-sm hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors checkout-input duration-200"
                      id="apply-discount"
                    >
                      APPLY
                    </button>
                  </div>
                </div>

                {/* Order Summary */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="checkout-subtotal-label text-gray-600">
                      Subtotal
                    </span>
                    <span
                      className="checkout-shipping-price font-medium"
                      id="subtotal"
                    >
                      Rs 21,600.00
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="checkout-subtotal-label text-gray-600">
                      Shipping
                    </span>
                    <span
                      className="checkout-shipping-price font-medium"
                      id="shipping"
                    >
                      Rs 4,366.00
                    </span>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <span className="checkout-total-label font-bold text-lg">
                        Total
                      </span>
                      <span
                        className="checkout-total-price font-bold text-lg"
                        id="total"
                      >
                        Rs 25,966.00
                      </span>
                    </div>
                  </div>

                  {/* Better CTAs in summary */}
                  <div className="pt-2 flex items-center justify-center gap-3 flex-wrap">
                  
                    <ActionLink
                      href="/main"
                      variant="outline"
                      icon="fas fa-shopping-bag"
                      ariaLabel="Continue shopping"
                    >
                      Continue shopping
                    </ActionLink>
                  </div>
                </div>
              </div>
            </div>
            {/* End Sticky */}
          </div>
        </div>
      </section>
    </main>
  );
};

export default CheckoutPage;