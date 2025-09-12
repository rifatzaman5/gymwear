import { getAuthToken } from "../../../../helper/helper";
import { addToCart } from "../../../../helper/cartHelper";

export interface WishlistItemResponse {
  productId: {
    _id: string;
    name: string;
    category: string;
    price: number;
    discountedPrice?: number;
    thumbnailUrl?: string;
    stock: number;
    status: string;
  };
  addedAt: string;
}

export interface WishlistResponse {
  products: WishlistItemResponse[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

class WishlistService {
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

  // Get user's wishlist
  async getWishlist(): Promise<WishlistItemResponse[]> {
    try {
      console.log('❤️ Fetching wishlist data...');
      
      const response = await fetch(`${this.baseUrl}/api/wishlist`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      console.log('- Response status:', response.status);
      
      if (!response.ok) {
        if (response.status === 404) {
          // No wishlist found, return empty array
          return [];
        }
        throw new Error(`Failed to fetch wishlist: ${response.status}`);
      }

      const result: ApiResponse<WishlistResponse> = await response.json();
      console.log('- Wishlist data:', result);

      if (result.success && result.data) {
        return result.data.products || [];
      }

      return [];
    } catch (error) {
      console.error('❌ Error fetching wishlist:', error);
      return [];
    }
  }

  // Add product to wishlist
  async addToWishlist(productId: string): Promise<boolean> {
    try {
      console.log('❤️ Adding to wishlist:', productId);
      
      const response = await fetch(`${this.baseUrl}/api/wishlist`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ productId }),
      });

      console.log('- Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.text();
        console.error('- Error response:', errorData);
        throw new Error(`Failed to add to wishlist: ${response.status}`);
      }

      const result: ApiResponse<any> = await response.json();
      console.log('- Add result:', result);

      return result.success;
    } catch (error) {
      console.error('❌ Error adding to wishlist:', error);
      return false;
    }
  }

  // Remove product from wishlist
  async removeFromWishlist(productId: string): Promise<boolean> {
    try {
      console.log('💔 Removing from wishlist:', productId);
      
      const response = await fetch(`${this.baseUrl}/api/wishlist/${productId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      console.log('- Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`Failed to remove from wishlist: ${response.status}`);
      }

      const result: ApiResponse<any> = await response.json();
      console.log('- Remove result:', result);

      return result.success;
    } catch (error) {
      console.error('❌ Error removing from wishlist:', error);
      return false;
    }
  }

  // Remove multiple products from wishlist
  async removeMultipleFromWishlist(productIds: string[]): Promise<boolean> {
    try {
      console.log('💔 Removing multiple items from wishlist:', productIds);
      
      const results = await Promise.all(
        productIds.map(productId => this.removeFromWishlist(productId))
      );
      
      // Return true if all removals were successful
      return results.every(result => result === true);
    } catch (error) {
      console.error('❌ Error removing multiple items from wishlist:', error);
      return false;
    }
  }

  // Move wishlist items to cart
  async moveToCart(wishlistItems: WishlistItemResponse[]): Promise<boolean> {
    try {
      console.log('🛒 Moving items to cart:', wishlistItems.length);
      
      const results = await Promise.all(
        wishlistItems.map(async (item) => {
          try {
            await addToCart({
              productId: item.productId._id,
              productName: item.productId.name,
              price: item.productId.discountedPrice || item.productId.price,
              discountedPrice: item.productId.discountedPrice,
              quantity: 1,
              thumbnailUrl: item.productId.thumbnailUrl,
              stock: item.productId.stock
            });
            
            // Remove from wishlist after successful cart add
            return await this.removeFromWishlist(item.productId._id);
          } catch (error) {
            console.error(`Failed to move item ${item.productId.name} to cart:`, error);
            return false;
          }
        })
      );
      
      // Return true if at least one item was successfully moved
      return results.some(result => result === true);
    } catch (error) {
      console.error('❌ Error moving items to cart:', error);
      return false;
    }
  }

  // Clear entire wishlist
  async clearWishlist(): Promise<boolean> {
    try {
      console.log('🗑️ Clearing entire wishlist...');
      
      const response = await fetch(`${this.baseUrl}/api/wishlist`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      console.log('- Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`Failed to clear wishlist: ${response.status}`);
      }

      const result: ApiResponse<any> = await response.json();
      console.log('- Clear result:', result);

      return result.success;
    } catch (error) {
      console.error('❌ Error clearing wishlist:', error);
      return false;
    }
  }

  // Helper to get image URL
  getImageUrl(imagePath?: string): string {
    if (!imagePath) return '/images/gym-2.svg';
    
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    return `${this.baseUrl}${imagePath}`;
  }

  // Calculate wishlist savings
  calculateSavings(items: WishlistItemResponse[]): number {
    return items.reduce((total, item) => {
      const savings = item.productId.price - (item.productId.discountedPrice || item.productId.price);
      return total + savings;
    }, 0);
  }

  // Check if product is in wishlist
  isProductInWishlist(productId: string, wishlistItems: WishlistItemResponse[]): boolean {
    return wishlistItems.some(item => item.productId._id === productId);
  }
}

export const wishlistService = new WishlistService();