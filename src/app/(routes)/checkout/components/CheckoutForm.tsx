"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import "@fortawesome/fontawesome-free/css/all.css";
import { checkoutService, type ShippingAddress, type PaymentMethod, type OrderRequest } from "../services/checkoutService";
import { toast } from "../../../../helper/toastHelper";

interface CheckoutFormProps {
  onOrderCreate?: (orderData: any) => void;
  discountCode?: string;
  discountAmount?: number;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({ onOrderCreate, discountCode, discountAmount }) => {
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [dutiesTaxes, setDutiesTaxes] = useState("pay_now");
  const [useShippingAddress, setUseShippingAddress] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form data states
  const [shippingData, setShippingData] = useState<ShippingAddress>({
    email: '',
    country: '',
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    postalCode: '',
    phoneNumber: ''
  });

  const [paymentData, setPaymentData] = useState<PaymentMethod>({
    type: 'card',
    cardNumber: '',
    expirationDate: '',
    securityCode: '',
    cardHolderName: '',
    useShippingAddress: true
  });

  // Update shipping data
  const updateShippingData = (field: keyof ShippingAddress, value: string) => {
    setShippingData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Update payment data
  const updatePaymentData = (field: keyof PaymentMethod, value: string | boolean) => {
    setPaymentData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      // Validate shipping address
      const shippingValidation = checkoutService.validateShippingAddress(shippingData);
      if (!shippingValidation.valid) {
        const newErrors: Record<string, string> = {};
        shippingValidation.errors.forEach(error => {
          // Map error messages to form fields
          if (error.includes('Email')) newErrors.email = error;
          if (error.includes('First name')) newErrors.firstName = error;
          if (error.includes('Last name')) newErrors.lastName = error;
          if (error.includes('Country')) newErrors.country = error;
          if (error.includes('Address')) newErrors.address = error;
          if (error.includes('City')) newErrors.city = error;
          if (error.includes('Phone')) newErrors.phoneNumber = error;
        });
        setErrors(newErrors);
        toast.error('Please fix the form errors');
        return;
      }

      // Validate payment if card method
      if (paymentMethod === 'card') {
        const paymentValidation = checkoutService.validatePaymentDetails({
          ...paymentData,
          type: 'card'
        });
        if (!paymentValidation.valid) {
          const newErrors: Record<string, string> = {};
          paymentValidation.errors.forEach(error => {
            if (error.includes('Card number')) newErrors.cardNumber = error;
            if (error.includes('Expiration')) newErrors.expirationDate = error;
            if (error.includes('Security')) newErrors.securityCode = error;
            if (error.includes('Card holder')) newErrors.cardHolderName = error;
          });
          setErrors(prev => ({ ...prev, ...newErrors }));
          toast.error('Please fix the payment details');
          return;
        }
      }

      // Prepare order data
      const orderData: OrderRequest = {
        shippingAddress: shippingData,
        paymentMethod: {
          ...paymentData,
          type: paymentMethod === 'card' ? 'card' : paymentMethod === 'more_options' ? 'other' : 'cod'
        },
        dutiesTaxes: dutiesTaxes as 'pay_now' | 'pay_on_delivery',
        discountCode
      };

      // Create order
      const order = await checkoutService.createOrder(orderData);
      if (order) {
        toast.success('Order placed successfully!');
        onOrderCreate?.(order);

        // Redirect to order success page
        router.push(`/order-success?orderId=${order._id}&orderNumber=${order.orderNumber}`);
      }
    } catch (error) {
      console.error('Order creation error:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-12">
      <div className="text-center lg:text-left">
        <h1 className="checkout-section-title text-2xl font-bold">Checkout Form</h1>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        {/* Email Section */}
        <div className="space-y-2">
          <label className="checkout-label block font-medium">Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={shippingData.email}
            onChange={(e) => updateShippingData('email', e.target.value)}
            className={`checkout-input w-full px-4 py-3 bg-white border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
              errors.email ? 'border-red-500' : 'border-gray-300'
            }`}
            required
          />
          {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
        </div>

        {/* Delivery Section */}
        <div className="space-y-6">
          <h2 className="checkout-section-title text-xl font-bold">Delivery</h2>

          {/* Country */}
          <div className="space-y-2">
            <label className="checkout-label block font-medium">Country</label>
            <div className="relative">
              <select
                value={shippingData.country}
                onChange={(e) => updateShippingData('country', e.target.value)}
                className={`checkout-input w-full px-4 py-3 bg-white border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none transition-all duration-200 ${
                  errors.country ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              >
                <option value="">Select your country</option>
                <option value="Pakistan">Pakistan</option>
                <option value="India">India</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
              </select>
              <i className="fas fa-chevron-down absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            {errors.country && <p className="text-red-500 text-sm">{errors.country}</p>}
          </div>

          {/* Name Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="checkout-label block font-medium">First Name</label>
              <input
                type="text"
                placeholder="First Name"
                value={shippingData.firstName}
                onChange={(e) => updateShippingData('firstName', e.target.value)}
                className={`checkout-input w-full px-4 py-3 bg-white border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                  errors.firstName ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.firstName && <p className="text-red-500 text-sm">{errors.firstName}</p>}
            </div>
            <div className="space-y-2">
              <label className="checkout-label block font-medium">Last Name</label>
              <input
                type="text"
                placeholder="Last Name"
                value={shippingData.lastName}
                onChange={(e) => updateShippingData('lastName', e.target.value)}
                className={`checkout-input w-full px-4 py-3 bg-white border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                  errors.lastName ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.lastName && <p className="text-red-500 text-sm">{errors.lastName}</p>}
            </div>
          </div>

          {/* Address */}
          <div className="space-y-2">
            <label className="checkout-label block font-medium">Address</label>
            <input
              type="text"
              placeholder="Street address, apartment, suite, etc."
              value={shippingData.address}
              onChange={(e) => updateShippingData('address', e.target.value)}
              className={`checkout-input w-full px-4 py-3 bg-white border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                errors.address ? 'border-red-500' : 'border-gray-300'
              }`}
              required
            />
            {errors.address && <p className="text-red-500 text-sm">{errors.address}</p>}
          </div>

          {/* City and Postal Code */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="checkout-label block font-medium">City</label>
              <input
                type="text"
                placeholder="City"
                value={shippingData.city}
                onChange={(e) => updateShippingData('city', e.target.value)}
                className={`checkout-input w-full px-4 py-3 bg-white border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                  errors.city ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.city && <p className="text-red-500 text-sm">{errors.city}</p>}
            </div>
            <div className="space-y-2">
              <label className="checkout-label block font-medium">Postal Code (optional)</label>
              <input
                type="text"
                placeholder="Postal Code"
                value={shippingData.postalCode}
                onChange={(e) => updateShippingData('postalCode', e.target.value)}
                className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <label className="checkout-label block font-medium">Phone Number</label>
            <input
              type="tel"
              placeholder="+92 987382 8967"
              value={shippingData.phoneNumber}
              onChange={(e) => updateShippingData('phoneNumber', e.target.value)}
              className={`checkout-input w-full px-4 py-3 bg-white border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                errors.phoneNumber ? 'border-red-500' : 'border-gray-300'
              }`}
              required
            />
            {errors.phoneNumber && <p className="text-red-500 text-sm">{errors.phoneNumber}</p>}
          </div>
        </div>

        {/* Shipping Method */}
        <div className="space-y-4">
          <label className="checkout-label block font-medium">Shipping Method</label>
          <div className="bg-gray-50 border border-gray-300 rounded-lg p-4 shadow-sm">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="checkout-shipping-title font-medium">Express Courier (Air)</span>
                <span className="checkout-shipping-price font-medium">$230</span>
              </div>
              <p className="checkout-price-text text-sm text-gray-600">4 to 5 business days</p>
              <p className="checkout-price-text text-sm text-gray-600">
                Prepayment of duties and taxes supported
              </p>
            </div>
          </div>
        </div>

        {/* Duties and Taxes */}
        <div className="space-y-4">
          <label className="checkout-label block font-medium">Duties and taxes</label>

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
                <p className="checkout-input text-sm text-gray-600">No additional fees on delivery</p>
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
                <p className="checkout-label font-medium">Pay on delivery</p>
                <p className="checkout-input text-sm text-gray-600">Additional fees may apply</p>
              </div>
            </div>
          </label>
        </div>

        {/* Payment Section */}
        <div className="space-y-6">
          <h2 className="checkout-section-title text-xl font-bold">Payment</h2>

          <div className="space-y-4">
            <label className="checkout-label block font-medium">Payment Method</label>

            {/* Credit/Debit Card Option */}
            <label className="bg-gray-50 border border-gray-300 rounded-lg p-4 shadow-sm cursor-pointer block">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-3">
                    <input
                      type="radio"
                      name="payment_method"
                      value="card"
                      className="checkout-radio mt-1"
                      checked={paymentMethod === "card"}
                      onChange={() => {
                        setPaymentMethod("card");
                        updatePaymentData('type', 'card');
                      }}
                    />
                    <div>
                      <p className="checkout-label font-medium">Credit or Debit Card</p>
                      <p className="checkout-input text-sm text-gray-600">No additional fees on delivery</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-6 relative">
                      <Image src="/images/MasterCard.svg" alt="Mastercard" fill style={{ objectFit: "contain" }} />
                    </div>
                    <div className="w-8 h-3 relative">
                      <Image src="/images/Visa.svg" alt="Visa" fill style={{ objectFit: "contain" }} />
                    </div>
                    <div className="w-8 h-2 relative">
                      <Image src="/images/PayPal.svg" alt="PayPal" fill style={{ objectFit: "contain" }} />
                    </div>
                    <div className="w-8 h-5 relative">
                      <Image src="/images/unionpay.svg" alt="UnionPay" fill style={{ objectFit: "contain" }} />
                    </div>
                  </div>
                </div>

                {/* Card Details */}
                {paymentMethod === "card" && (
                  <div className="space-y-5" id="card-details">
                    <div className="space-y-2">
                      <label className="checkout-label block font-medium">Card number</label>
                      <input
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        value={checkoutService.formatCardNumber(paymentData.cardNumber || '')}
                        onChange={(e) => {
                          const formatted = e.target.value.replace(/\D/g, '');
                          updatePaymentData('cardNumber', formatted);
                        }}
                        maxLength={19}
                        className={`checkout-input w-full px-4 py-3 bg-white border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                          errors.cardNumber ? 'border-red-500' : 'border-gray-300'
                        }`}
                        required={paymentMethod === 'card'}
                      />
                      {errors.cardNumber && <p className="text-red-500 text-sm">{errors.cardNumber}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="checkout-label block font-medium">Expiration</label>
                        <input
                          type="text"
                          placeholder="MM/YYYY"
                          value={checkoutService.formatExpirationDate(paymentData.expirationDate || '')}
                          onChange={(e) => {
                            updatePaymentData('expirationDate', e.target.value);
                          }}
                          maxLength={7}
                          className={`checkout-input w-full px-4 py-3 bg-white border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                            errors.expirationDate ? 'border-red-500' : 'border-gray-300'
                          }`}
                          required={paymentMethod === 'card'}
                        />
                        {errors.expirationDate && <p className="text-red-500 text-sm">{errors.expirationDate}</p>}
                      </div>
                      <div className="space-y-2">
                        <label className="checkout-label block font-medium">Security code</label>
                        <input
                          type="text"
                          placeholder="123"
                          value={paymentData.securityCode || ''}
                          onChange={(e) => {
                            const code = e.target.value.replace(/\D/g, '').substring(0, 4);
                            updatePaymentData('securityCode', code);
                          }}
                          maxLength={4}
                          className={`checkout-input w-full px-4 py-3 bg-white border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                            errors.securityCode ? 'border-red-500' : 'border-gray-300'
                          }`}
                          required={paymentMethod === 'card'}
                        />
                        {errors.securityCode && <p className="text-red-500 text-sm">{errors.securityCode}</p>}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="checkout-label block font-medium">Card holder name</label>
                      <input
                        type="text"
                        placeholder="Full Name on Card"
                        value={paymentData.cardHolderName || ''}
                        onChange={(e) => updatePaymentData('cardHolderName', e.target.value)}
                        className={`checkout-input w-full px-4 py-3 bg-white border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                          errors.cardHolderName ? 'border-red-500' : 'border-gray-300'
                        }`}
                        required={paymentMethod === 'card'}
                      />
                      {errors.cardHolderName && <p className="text-red-500 text-sm">{errors.cardHolderName}</p>}
                    </div>

                    <label className="flex items-start space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        className="checkout-checkbox mt-1"
                        checked={useShippingAddress}
                        onChange={(e) => {
                          setUseShippingAddress(e.target.checked);
                          updatePaymentData('useShippingAddress', e.target.checked);
                        }}
                      />
                      <p className="checkout-label font-medium">Use shipping address as billing</p>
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
                <p className="checkout-label font-medium">More payment options</p>
              </div>
            </label>
          </div>
        </div>

        {/* Pay Now Button */}
        <div className="pt-6">
          <button
            type="submit"
            disabled={isSubmitting}
            className="checkout-green-bg w-full mx-auto lg:mx-0 px-6 py-3 rounded-lg flex items-center justify-center space-x-2 text-black font-semibold hover:opacity-90 transition-opacity duration-200 bg-green-400 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Pay Now"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black"></div>
                <span className="font-semibold">Processing...</span>
              </>
            ) : (
              <>
                <span className="font-semibold">Pay Now</span>
                <i className="fas fa-arrow-right" />
              </>
            )}
          </button>
        </div>

        {/* If you want to pass details: */}
        {/*
        <div className="pt-6">
          <Link
            href={{ pathname: "/order-success", query: { id: "CRC-2024-009", total: 25966, email: "user@email.com", eta: "3–5 business days" } }}
            className="checkout-green-bg w-full mx-auto lg:mx-0 px-6 py-3 rounded-lg flex items-center justify-center space-x-2 text-black font-semibold hover:opacity-90 transition-opacity duration-200 bg-green-400 shadow-md"
          >
            <span className="font-semibold">Pay Now</span>
            <i className="fas fa-arrow-right" />
          </Link>
        </div>
        */}
      </form>
    </div>
  );
};

export default CheckoutForm;