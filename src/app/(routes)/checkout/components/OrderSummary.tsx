import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { cartService, type CartItemResponse } from '../../cart/services/cartService';
import { checkoutService } from '../services/checkoutService';
import { toast } from '../../../../helper/toastHelper';

interface OrderSummaryProps {
  discountCode?: string;
  onDiscountApply?: (code: string, discount: number) => void;
}

const OrderSummary: React.FC<OrderSummaryProps> = ({
  discountCode,
  onDiscountApply
}) => {
  const [cartItems, setCartItems] = useState<CartItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [discountInput, setDiscountInput] = useState('');
  const [applyingDiscount, setApplyingDiscount] = useState(false);

  useEffect(() => {
    fetchCartData();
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

  const handleApplyDiscount = async () => {
    if (!discountInput.trim()) {
      toast.error('Please enter a discount code');
      return;
    }

    try {
      setApplyingDiscount(true);
      const result = await checkoutService.applyDiscount(discountInput.trim());

      if (result.valid) {
        setDiscount(result.discount);
        toast.success(result.message);
        onDiscountApply?.(discountInput.trim(), result.discount);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to apply discount code');
    } finally {
      setApplyingDiscount(false);
    }
  };

  // Calculate totals
  const totals = cartService.calculateCartTotals(cartItems);
  const discountAmount = (totals.subtotal * discount) / 100;
  const finalSubtotal = totals.subtotal - discountAmount;
  const finalTax = finalSubtotal * 0.1; // 10% tax
  const shipping = finalSubtotal > 100 ? 0 : 10;
  const finalTotal = finalSubtotal + finalTax + shipping;

  if (loading) {
    return (
      <div className="lg:pl-8">
        <div className="sticky top-24 bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-600"></div>
            <span className="ml-3 text-gray-600">Loading order summary...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error || cartItems.length === 0) {
    return (
      <div className="lg:pl-8">
        <div className="sticky top-24 bg-white rounded-lg shadow-sm p-6">
          <div className="text-center py-8">
            <div className="text-gray-500 mb-4">
              {error || 'No items in cart'}
            </div>
            <a href="/cart" className="text-blue-600 hover:text-blue-800">
              Go to cart
            </a>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="lg:pl-8">
      <div className="sticky top-24 bg-white rounded-lg shadow-sm p-6 space-y-8">
        {/* Product Items */}
        <div className="space-y-6">
          {cartItems.map((item) => {
            // Get variant details from the specific variant (only one variant is sent per item)
            const specificVariant = item.productId.variants?.[0];
            const itemPrice = specificVariant?.discountedPrice || specificVariant?.price || item.productId.discountedPrice || item.productId.price;
            return (
              <div key={item._id} className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center gap-4">
                  {/* Product Image */}
                  <div className="flex-shrink-0 relative w-20 h-20 md:w-24 md:h-24">
                    <Image
                      className="checkout-product-image rounded-lg"
                      src={cartService.getImageUrl(
                        item.productId.thumbnailUrl,
                        item.variantThumbnailUrl,
                        item.productId.colorMedia,
                        specificVariant?.color
                      )}
                      alt={item.productId.name}
                      fill
                      style={{ objectFit: 'cover' }}
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 min-w-0">
                    <div className="space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                        <h3 className="checkout-product-title flex-1 pr-2 font-medium">
                          {item.productId.name}
                        </h3>
                        <div className="checkout-shipping-price flex-shrink-0 font-medium">
                          Rs {(itemPrice * item.quantity).toLocaleString()}
                        </div>
                      </div>
                      {specificVariant && (
                        <div className="space-y-1">
                          {specificVariant.color && (
                            <p className="checkout-product-size text-sm text-gray-600">
                              COLOR: {specificVariant.color.toUpperCase()}
                            </p>
                          )}
                          {specificVariant.size && (
                            <p className="checkout-product-size text-sm text-gray-600">
                              SIZE: {specificVariant.size.toUpperCase()}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quantity Badge */}
                  <div className="flex-shrink-0">
                    <span className="checkout-quantity-badge inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-200 text-gray-800 font-medium text-sm">
                      {item.quantity}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Discount Code Field */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Discount code or gift card"
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                className="checkout-input w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                disabled={applyingDiscount}
              />
            </div>
            <button
              type="button"
              onClick={handleApplyDiscount}
              disabled={applyingDiscount}
              className="px-6 py-3 bg-gray-50 border border-gray-300 rounded-lg shadow-sm hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors checkout-input duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {applyingDiscount ? 'APPLYING...' : 'APPLY'}
            </button>
          </div>

          {discount > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-green-800 font-medium">Discount Applied</span>
                <span className="text-green-800 font-medium">-{discount}%</span>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          {/* Subtotal */}
          <div className="flex items-center justify-between">
            <span className="checkout-subtotal-label text-gray-600">Subtotal</span>
            <span className="checkout-shipping-price font-medium">
              Rs {totals.subtotal.toLocaleString()}
            </span>
          </div>

          {/* Discount */}
          {discount > 0 && (
            <div className="flex items-center justify-between">
              <span className="checkout-subtotal-label text-green-600">Discount ({discount}%)</span>
              <span className="checkout-shipping-price font-medium text-green-600">
                -Rs {discountAmount.toFixed(2)}
              </span>
            </div>
          )}

          {/* Tax */}
          <div className="flex items-center justify-between">
            <span className="checkout-subtotal-label text-gray-600">Tax (10%)</span>
            <span className="checkout-shipping-price font-medium">
              Rs {finalTax.toFixed(2)}
            </span>
          </div>

          {/* Shipping */}
          <div className="flex items-center justify-between">
            <span className="checkout-subtotal-label text-gray-600">
              Shipping {finalSubtotal > 100 && '(Free over Rs 100)'}
            </span>
            <span className="checkout-shipping-price font-medium">
              {shipping === 0 ? 'Free' : `Rs ${shipping.toFixed(2)}`}
            </span>
          </div>

          {/* Total */}
          <div className="pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <span className="checkout-total-label font-bold text-lg">Total</span>
              <span className="checkout-total-price font-bold text-lg">
                Rs {finalTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;