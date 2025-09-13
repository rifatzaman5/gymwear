import { getAuthToken } from "../../../../helper/helper";

export interface CartItemResponse {
  _id: string;
  productId: {
    _id: string;
    name: string;
    category: string;
    price: number;
    discountedPrice?: number;
    thumbnailUrl?: string;
    stock: number;
    status: string;
    featured: boolean;
    bannerUrls: string[];
    productType: string;
    variants: Array<{
      variantId: string;
      color: string;
      size: string;
      price: number;
      stock: number;
      sku: string;
      discountedPrice?: number;
      _id: string;
    }>;
    colorMedia: {
      [colorName: string]: {
        thumbnailUrl: string;
        bannerUrls: string[];
      };
    };
  };
  quantity: number;
  variant?: {
    variantId?: string;
    variantSku?: string;
  };
  variantThumbnailUrl?: string;
  addedAt: string;
}

export interface CartResponse {
  _id: string;
  userId: string;
  items: CartItemResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

class CartService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';
  }

  private getAuthHeaders(): Record<string, string> {
    const token = getAuthToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  }

  // Get user's cart
  async getCart(): Promise<CartResponse | null> {
    try {
      console.log('🛒 Fetching cart data...');
      
      const response = await fetch(`${this.baseUrl}/api/cart`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      console.log('- Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch cart: ${response.status}`);
      }

      const result: ApiResponse<CartResponse> = await response.json();
      console.log('- Cart data:', result);

      if (result.success && result.data) {
        return result.data;
      }

      return null;
    } catch (error) {
      console.error('❌ Error fetching cart:', error);
      throw error;
    }
  }

  // Update cart item quantity
  async updateCartItem(itemId: string, quantity: number): Promise<boolean> {
    try {
      console.log('🔄 Updating cart item:', { itemId, quantity });
      
      const response = await fetch(`${this.baseUrl}/api/cart/item/${itemId}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ quantity }),
      });

      console.log('- Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`Failed to update cart item: ${response.status}`);
      }

      const result: ApiResponse<CartResponse> = await response.json();
      console.log('- Update result:', result);

      if (result.success) {
        // Dispatch cart update event
        window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { itemId, quantity } }));
      }

      return result.success;
    } catch (error) {
      console.error('❌ Error updating cart item:', error);
      return false;
    }
  }

  // Remove cart item
  async removeCartItem(itemId: string): Promise<boolean> {
    try {
      console.log('🗑️ Removing cart item:', itemId);
      
      const response = await fetch(`${this.baseUrl}/api/cart/item/${itemId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      console.log('- Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`Failed to remove cart item: ${response.status}`);
      }

      const result: ApiResponse<CartResponse> = await response.json();
      console.log('- Remove result:', result);

      if (result.success) {
        // Dispatch cart update event
        window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { itemId, action: 'removed' } }));
      }

      return result.success;
    } catch (error) {
      console.error('❌ Error removing cart item:', error);
      return false;
    }
  }

  // Clear entire cart
  async clearCart(): Promise<boolean> {
    try {
      console.log('🗑️ Clearing entire cart...');
      
      const response = await fetch(`${this.baseUrl}/api/cart`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      console.log('- Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`Failed to clear cart: ${response.status}`);
      }

      const result: ApiResponse<any> = await response.json();
      console.log('- Clear result:', result);

      if (result.success) {
        // Dispatch cart update event
        window.dispatchEvent(new CustomEvent('cartCleared'));
      }

      return result.success;
    } catch (error) {
      console.error('❌ Error clearing cart:', error);
      return false;
    }
  }

  // Helper to get image URL - prioritizes variant thumbnail over product thumbnail
  getImageUrl(imagePath?: string, variantThumbnailUrl?: string, colorMedia?: {[colorName: string]: {thumbnailUrl: string}}, color?: string): string {
    // Priority: 1. variantThumbnailUrl 2. color-specific thumbnail 3. product thumbnail
    let imageToUse = variantThumbnailUrl;

    // If no variantThumbnailUrl, try to get color-specific image
    if (!imageToUse && colorMedia && color) {
      const colorSpecificMedia = colorMedia[color];
      if (colorSpecificMedia && colorSpecificMedia.thumbnailUrl) {
        imageToUse = colorSpecificMedia.thumbnailUrl;
      }
    }

    // Fallback to product thumbnail
    if (!imageToUse) {
      imageToUse = imagePath;
    }

    console.log('🖼️ Image URL selection:', {
      variantThumbnailUrl,
      productThumbnailUrl: imagePath,
      colorMedia: colorMedia ? Object.keys(colorMedia) : 'none',
      color,
      selectedImage: imageToUse
    });

    if (!imageToUse) return '/images/gym-2.svg';

    if (imageToUse.startsWith('http')) {
      return imageToUse;
    }

    return `${this.baseUrl}${imageToUse}`;
  }

  // Calculate cart totals
  calculateCartTotals(items: CartItemResponse[]) {
    const subtotal = items.reduce((total, item) => {
      // Get variant details from the specific variant (only one variant is sent per item)
      const specificVariant = item.productId.variants?.[0];
      const itemPrice = specificVariant?.discountedPrice || specificVariant?.price || item.productId.discountedPrice || item.productId.price;
      return total + (itemPrice * item.quantity);
    }, 0);

    const tax = subtotal * 0.1; // 10% tax
    const shipping = subtotal > 100 ? 0 : 10; // Free shipping over $100
    const total = subtotal + tax + shipping;

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
      shipping: parseFloat(shipping.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      itemCount: items.reduce((total, item) => total + item.quantity, 0)
    };
  }
}

export const cartService = new CartService();