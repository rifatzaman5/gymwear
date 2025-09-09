import { WishlistItem } from '../types/wishlist';

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';

class WishlistService {
  async getWishlistItems(): Promise<WishlistItem[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/wishlist`);
      if (!response.ok) {
        throw new Error('Failed to fetch wishlist items');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching wishlist items:', error);
      // Return empty array as fallback
      return [];
    }
  }

  async addToWishlist(productId: string | number): Promise<WishlistItem | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/wishlist`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to add item to wishlist');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      return null;
    }
  }

  async removeFromWishlist(itemId: number): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/wishlist/${itemId}`, {
        method: 'DELETE',
      });
      
      return response.ok;
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      return false;
    }
  }

  async removeMultipleFromWishlist(itemIds: number[]): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/wishlist/bulk-delete`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ itemIds }),
      });
      
      return response.ok;
    } catch (error) {
      console.error('Error removing multiple items from wishlist:', error);
      return false;
    }
  }

  async moveToCart(itemIds: number[]): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/cart/from-wishlist`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ itemIds }),
      });
      
      return response.ok;
    } catch (error) {
      console.error('Error moving items to cart:', error);
      return false;
    }
  }

  async clearWishlist(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/wishlist/clear`, {
        method: 'DELETE',
      });
      
      return response.ok;
    } catch (error) {
      console.error('Error clearing wishlist:', error);
      return false;
    }
  }
}

export const wishlistService = new WishlistService();