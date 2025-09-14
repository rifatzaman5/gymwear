import { getAuthToken } from "../../../../helper/helper";
import { loadStripe } from '@stripe/stripe-js';

export interface ShippingAddress {
  email: string;
  country: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  address: string;
  city: string;
  state?: string;
  postalCode?: string;
  zipCode?: string;
  phoneNumber: string;
  phone?: string;
}

export interface PaymentMethod {
  type: 'card' | 'cod' | 'other';
  cardNumber?: string;
  expirationDate?: string;
  securityCode?: string;
  cardHolderName?: string;
  useShippingAddress?: boolean;
}

export interface OrderRequest {
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  dutiesTaxes: 'pay_now' | 'pay_on_delivery';
  discountCode?: string;
}

export interface OrderResponse {
  _id: string;
  userId: string;
  orderNumber: string;
  items: Array<{
    productId: {
      _id: string;
      name: string;
      price: number;
      discountedPrice?: number;
      thumbnailUrl?: string;
    };
    quantity: number;
    variant?: {
      color?: string;
      size?: string;
      price?: number;
    };
    price: number;
  }>;
  shippingAddress: ShippingAddress;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed';
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

class CheckoutService {
  private baseUrl: string;
  private stripePromise: ReturnType<typeof loadStripe> | null = null;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';
  }

  private async getStripe() {
    if (!this.stripePromise) {
      const response = await fetch(`${this.baseUrl}/api/payment/stripe-public-key`);
      const data = await response.json();
      if (data.success && data.publicKey) {
        this.stripePromise = loadStripe(data.publicKey);
      }
    }
    return this.stripePromise;
  }

  private getAuthHeaders(): Record<string, string> {
    const token = getAuthToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  }

  // Create Stripe checkout session
  async createStripeCheckout(cartItems: any[], shippingAddress: ShippingAddress, billingAddress?: ShippingAddress) {
    try {
      console.log('💳 Creating Stripe checkout session...');

      // Format address for Stripe
      const formattedShipping = {
        fullName: shippingAddress.fullName || `${shippingAddress.firstName} ${shippingAddress.lastName}`,
        email: shippingAddress.email,
        phone: shippingAddress.phone || shippingAddress.phoneNumber,
        address: shippingAddress.address,
        city: shippingAddress.city,
        state: shippingAddress.state || '',
        zipCode: shippingAddress.zipCode || shippingAddress.postalCode || '',
        country: shippingAddress.country || 'United States'
      };

      const formattedBilling = billingAddress ? {
        fullName: billingAddress.fullName || `${billingAddress.firstName} ${billingAddress.lastName}`,
        email: billingAddress.email,
        phone: billingAddress.phone || billingAddress.phoneNumber,
        address: billingAddress.address,
        city: billingAddress.city,
        state: billingAddress.state || '',
        zipCode: billingAddress.zipCode || billingAddress.postalCode || '',
        country: billingAddress.country || 'United States'
      } : formattedShipping;

      const response = await fetch(`${this.baseUrl}/api/payment/create-checkout-session`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          cartItems,
          shippingAddress: formattedShipping,
          billingAddress: formattedBilling
        }),
      });

      const result = await response.json();
      console.log('- Checkout session result:', result);

      if (result.success) {
        const stripe = await this.getStripe();
        if (!stripe) {
          throw new Error('Stripe not initialized');
        }

        // Redirect to Stripe checkout
        const { error } = await stripe.redirectToCheckout({
          sessionId: result.sessionId
        });

        if (error) {
          throw new Error(error.message);
        }

        return result;
      }

      throw new Error(result.message || 'Failed to create checkout session');
    } catch (error) {
      console.error('❌ Error creating Stripe checkout:', error);
      throw error;
    }
  }

  // Verify payment after redirect from Stripe
  async verifyPayment(sessionId: string) {
    try {
      console.log('✅ Verifying payment for session:', sessionId);

      const response = await fetch(`${this.baseUrl}/api/payment/verify/${sessionId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      const result = await response.json();
      console.log('- Verification result:', result);

      return result;
    } catch (error) {
      console.error('❌ Error verifying payment:', error);
      throw error;
    }
  }

  // Get Stripe public key
  async getStripePublicKey() {
    try {
      const response = await fetch(`${this.baseUrl}/api/payment/stripe-public-key`);
      const data = await response.json();
      return data.publicKey;
    } catch (error) {
      console.error('❌ Error getting Stripe public key:', error);
      return null;
    }
  }

  // Create order
  async createOrder(orderData: OrderRequest): Promise<OrderResponse | null> {
    try {
      console.log('🛒 Creating order...');
      console.log('- Order data:', orderData);

      const response = await fetch(`${this.baseUrl}/api/orders`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(orderData),
      });

      console.log('- Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to create order: ${response.status} - ${errorText}`);
      }

      const result: ApiResponse<OrderResponse> = await response.json();
      console.log('- Order created:', result);

      if (result.success && result.data) {
        return result.data;
      }

      throw new Error(result.error || 'Failed to create order');
    } catch (error) {
      console.error('❌ Error creating order:', error);
      throw error;
    }
  }

  // Get order by ID
  async getOrder(orderId: string): Promise<OrderResponse | null> {
    try {
      console.log('📦 Fetching order:', orderId);

      const response = await fetch(`${this.baseUrl}/api/orders/${orderId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      console.log('- Response status:', response.status);

      if (!response.ok) {
        throw new Error(`Failed to fetch order: ${response.status}`);
      }

      const result: ApiResponse<OrderResponse> = await response.json();
      console.log('- Order data:', result);

      if (result.success && result.data) {
        return result.data;
      }

      return null;
    } catch (error) {
      console.error('❌ Error fetching order:', error);
      throw error;
    }
  }

  // Get user's orders
  async getUserOrders(): Promise<OrderResponse[]> {
    try {
      console.log('📦 Fetching user orders...');

      const response = await fetch(`${this.baseUrl}/api/orders`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      console.log('- Response status:', response.status);

      if (!response.ok) {
        throw new Error(`Failed to fetch orders: ${response.status}`);
      }

      const result: ApiResponse<OrderResponse[]> = await response.json();
      console.log('- Orders data:', result);

      if (result.success && result.data) {
        return result.data;
      }

      return [];
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      throw error;
    }
  }

  // Apply discount code
  async applyDiscount(code: string): Promise<{ valid: boolean; discount: number; message: string }> {
    try {
      console.log('🎟️ Applying discount code:', code);

      const response = await fetch(`${this.baseUrl}/api/discounts/apply`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ code }),
      });

      console.log('- Response status:', response.status);

      if (!response.ok) {
        return { valid: false, discount: 0, message: 'Invalid discount code' };
      }

      const result = await response.json();
      console.log('- Discount result:', result);

      return {
        valid: result.success,
        discount: result.data?.discount || 0,
        message: result.message || 'Discount applied successfully'
      };
    } catch (error) {
      console.error('❌ Error applying discount:', error);
      return { valid: false, discount: 0, message: 'Failed to apply discount' };
    }
  }

  // Validate payment details (client-side validation)
  validatePaymentDetails(payment: PaymentMethod): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (payment.type === 'card') {
      if (!payment.cardNumber) {
        errors.push('Card number is required');
      } else if (payment.cardNumber.replace(/\s/g, '').length < 13) {
        errors.push('Card number must be at least 13 digits');
      }

      if (!payment.expirationDate) {
        errors.push('Expiration date is required');
      } else if (!/^\d{2}\/\d{4}$/.test(payment.expirationDate)) {
        errors.push('Expiration date must be in MM/YYYY format');
      }

      if (!payment.securityCode) {
        errors.push('Security code is required');
      } else if (!/^\d{3,4}$/.test(payment.securityCode)) {
        errors.push('Security code must be 3 or 4 digits');
      }

      if (!payment.cardHolderName) {
        errors.push('Card holder name is required');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Validate shipping address
  validateShippingAddress(address: ShippingAddress): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!address.email) {
      errors.push('Email is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email)) {
      errors.push('Please enter a valid email address');
    }

    if (!address.firstName?.trim()) errors.push('First name is required');
    if (!address.lastName?.trim()) errors.push('Last name is required');
    if (!address.country?.trim()) errors.push('Country is required');
    if (!address.address?.trim()) errors.push('Address is required');
    if (!address.city?.trim()) errors.push('City is required');
    if (!address.phoneNumber?.trim()) errors.push('Phone number is required');

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Format card number for display
  formatCardNumber(cardNumber: string): string {
    return cardNumber.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
  }

  // Format expiration date for display
  formatExpirationDate(date: string): string {
    const cleaned = date.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{2})(\d{0,4})$/);
    if (match) {
      return match[2] ? `${match[1]}/${match[2]}` : match[1];
    }
    return date;
  }
}

export const checkoutService = new CheckoutService();