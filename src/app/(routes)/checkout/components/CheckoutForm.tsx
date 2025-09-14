"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import "@fortawesome/fontawesome-free/css/all.css";
import { checkoutService, type ShippingAddress, type PaymentMethod, type OrderRequest } from "../services/checkoutService";
import { toast } from "../../../../helper/toastHelper";
import { cartService, type CartItemResponse } from "../../cart/services/cartService";
import { getCurrentUser } from "../../../../helper/helper";

interface CheckoutFormProps {
  onOrderCreate?: (orderData: any) => void;
  discountCode?: string;
  discountAmount?: number;
  cartItems: CartItemResponse[];
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({ onOrderCreate, discountCode, discountAmount, cartItems }) => {
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState("stripe");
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
    state: '',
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

  // Auto-fill user data if logged in
  useEffect(() => {
    const currentUser = getCurrentUser();
    if (currentUser) {
      setShippingData(prev => ({
        ...prev,
        email: currentUser.email || prev.email,
        firstName: currentUser.firstName || prev.firstName,
        lastName: currentUser.lastName || prev.lastName
      }));
    }
  }, []);

  // Cart items are now passed as props from parent component

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      // Check if cart is empty
      if (!cartItems || cartItems.length === 0) {
        toast.error('Your cart is empty. Please add items to your cart before checking out.');
        setIsSubmitting(false);
        return;
      }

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
        setIsSubmitting(false);
        return;
      }

      // If payment method is Stripe, create checkout session
      if (paymentMethod === 'stripe') {
        try {
          // Add state field to shipping data
          const shippingWithState = {
            ...shippingData,
            state: shippingData.state || 'N/A'
          };

          // Transform cart items to format expected by Stripe
          console.log('🔍 FRONTEND DEBUG: Original cart items:', JSON.stringify(cartItems, null, 2));

          const stripeCartItems = cartItems.map(item => {
            console.log('🔍 FRONTEND DEBUG: Processing cart item:', JSON.stringify(item, null, 2));

            // Find the variant details from product variants
            let variantId = item.variant?.variantId || '';
            let sku = item.variant?.variantSku || '';
            let size = 'N/A';
            let color = 'N/A';
            let price = item.productId.discountedPrice || item.productId.price;

            console.log('🔍 FRONTEND DEBUG: Initial values - variantId:', variantId, 'sku:', sku);

            // Find specific variant in product variants array
            if (item.productId.variants && variantId) {
              console.log('🔍 FRONTEND DEBUG: Searching in product variants:', item.productId.variants.length, 'variants');
              const variant = item.productId.variants.find(v => v.variantId === variantId);
              if (variant) {
                console.log('🔍 FRONTEND DEBUG: Found variant:', JSON.stringify(variant, null, 2));
                size = variant.size;
                color = variant.color;
                price = variant.discountedPrice || variant.price;
                sku = variant.sku;
              } else {
                console.log('❌ FRONTEND DEBUG: Variant not found for variantId:', variantId);
              }
            } else {
              console.log('❌ FRONTEND DEBUG: No variants or variantId');
            }

            const transformedItem = {
              productId: item.productId._id,
              variantId: variantId,
              sku: sku,
              product: {
                _id: item.productId._id,
                name: item.productId.name,
                images: item.productId.bannerUrls || []
              },
              quantity: item.quantity,
              price: price,
              size: size,
              color: color
            };

            console.log('🔍 FRONTEND DEBUG: Transformed item:', JSON.stringify(transformedItem, null, 2));
            return transformedItem;
          });

          console.log('🔍 FRONTEND DEBUG: Final stripe cart items:', JSON.stringify(stripeCartItems, null, 2));

          // Create Stripe checkout session
          await checkoutService.createStripeCheckout(
            stripeCartItems,
            shippingWithState,
            useShippingAddress ? shippingWithState : undefined
          );

          // The user will be redirected to Stripe checkout
          // No need to handle success here as Stripe will redirect back
        } catch (error: any) {
          console.error('Stripe checkout error:', error);
          toast.error(error.message || 'Failed to initialize payment. Please try again.');
          setIsSubmitting(false);
        }
        return;
      }

      // For non-Stripe payment methods (if any)
      if (paymentMethod === 'cod') {
        // Handle cash on delivery or other payment methods
        const orderData: OrderRequest = {
          shippingAddress: shippingData,
          paymentMethod: {
            type: 'cod'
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
        <p className="text-gray-600 mt-2">Cart items: {cartItems.length}</p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        {/* Email Section */}
        <div className="space-y-2">
          <label className="checkout-label block font-medium">
            Email
            {getCurrentUser() && (
              <span className="text-sm text-green-600 font-normal ml-2">
                <i className="fas fa-check-circle mr-1"></i>
                Auto-filled from your account
              </span>
            )}
          </label>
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
              <label className="checkout-label block font-medium">
                First Name
                {getCurrentUser()?.firstName && (
                  <span className="text-sm text-green-600 font-normal ml-2">
                    <i className="fas fa-check-circle mr-1"></i>
                    Auto-filled
                  </span>
                )}
              </label>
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
              <label className="checkout-label block font-medium">
                Last Name
                {getCurrentUser()?.lastName && (
                  <span className="text-sm text-green-600 font-normal ml-2">
                    <i className="fas fa-check-circle mr-1"></i>
                    Auto-filled
                  </span>
                )}
              </label>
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

          {/* City and State */}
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
              <label className="checkout-label block font-medium">State/Province</label>
              <input
                type="text"
                placeholder="State/Province"
                value={shippingData.state}
                onChange={(e) => updateShippingData('state', e.target.value)}
                className="checkout-input w-full px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>

          {/* Postal Code */}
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

            {/* Stripe Payment Option */}
            <label className="bg-gray-50 border border-gray-300 rounded-lg p-4 shadow-sm cursor-pointer block">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-3">
                    <input
                      type="radio"
                      name="payment_method"
                      value="stripe"
                      className="checkout-radio mt-1"
                      checked={paymentMethod === "stripe"}
                      onChange={() => {
                        setPaymentMethod("stripe");
                        updatePaymentData('type', 'card');
                      }}
                    />
                    <div>
                      <p className="checkout-label font-medium">Pay with Credit/Debit Card (Stripe)</p>
                      <p className="checkout-input text-sm text-gray-600">Secure payment via Stripe Checkout</p>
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

                {/* Stripe Information */}
                {paymentMethod === "stripe" && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <i className="fas fa-info-circle mr-2"></i>
                      You will be securely redirected to Stripe to complete your payment.
                      Your card details are never stored on our servers.
                    </p>
                  </div>
                )}
              </div>
            </label>

            {/* Cash on Delivery Option */}
            <label className="bg-gray-50 border border-gray-300 rounded-lg p-4 shadow-sm cursor-pointer hover:bg-gray-100 transition-colors duration-200 block">
              <div className="flex items-start space-x-3">
                <input
                  type="radio"
                  name="payment_method"
                  value="cod"
                  className="checkout-radio mt-1"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                />
                <div>
                  <p className="checkout-label font-medium">Cash on Delivery</p>
                  <p className="checkout-input text-sm text-gray-600">Pay when you receive your order</p>
                </div>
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