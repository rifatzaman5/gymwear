import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';

export interface ProductVariant {
  color: string;
  size: string;
  price: number;
  stock: number;
  sku?: string;
  discountedPrice?: number;
}

export interface ColorMediaData {
  thumbnailUrl?: string;
  bannerUrls: string[];
  thumbName?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug?: string;
  category: string;
  price: number;
  discountedPrice?: number;
  stock: number;
  status: 'published' | 'draft' | 'out_of_stock';
  thumbnailUrl?: string;
  bannerUrls?: string[];
  productType?: 'single' | 'variant';
  variants?: ProductVariant[];
  colorMedia?: Record<string, ColorMediaData>;
}

export interface CollectionProduct {
  id: string;
  name: string;
  price: string;
  discountedPrice?: string;
  image: string;
  slug?: string;
}

interface ApiResponse<T> {
  message: string;
  data: T;
}

export const collectionService = {
  /**
   * Get random 10 products for the collection section
   * Uses the dedicated /products/random API endpoint
   */
  async getRandomProducts(): Promise<CollectionProduct[]> {
    try {
      const response = await axios.get<ApiResponse<Product[]>>(`${API_BASE_URL}/products/random?limit=10`);
      
      // Handle different response formats
      const products = response.data?.data || response.data || [];
      
      if (!Array.isArray(products)) {
        throw new Error('Invalid response format');
      }
      
      // Transform to CollectionProduct format
      return products.map(product => ({
        id: product._id,
        name: product.name,
        price: `$${product.discountedPrice || product.price}`,
        discountedPrice: product.discountedPrice ? `$${product.price}` : undefined,
        image: this.getProductImage(product),
        slug: product.slug
      }));
    } catch (error) {
      console.error('Error fetching random products:', error);
      
      // Return fallback products if API fails
      return this.getFallbackProducts();
    }
  },

  /**
   * Helper function to get product image with fallback
   */
  getProductImage(product: Product): string {
    // Priority: thumbnailUrl -> first banner -> fallback
    let imageUrl = product.thumbnailUrl;
    
    if (!imageUrl && product.bannerUrls && product.bannerUrls.length > 0) {
      imageUrl = product.bannerUrls[0];
    }
    
    if (!imageUrl) {
      // Use a variety of fallback images
      const fallbackImages = [
        '/images/gym-2.svg',
        '/images/gym-3.svg', 
        '/images/gym-4.svg',
        '/images/gym-5.svg',
        '/images/gym-6.svg',
        '/images/gym-7.svg'
      ];
      const randomIndex = Math.floor(Math.random() * fallbackImages.length);
      return fallbackImages[randomIndex];
    }
    
    // If it's already a full URL, return as is
    if (imageUrl.startsWith('http')) {
      return imageUrl;
    }
    
    // Otherwise, prepend the backend URL
    return `${API_BASE_URL}${imageUrl}`;
  },

  /**
   * Fallback products when API is not available
   */
  getFallbackProducts(): CollectionProduct[] {
    const fallbackProducts = [
      { id: '1', name: 'Power Tank Top', price: '$45', image: '/images/gym-2.svg' },
      { id: '2', name: 'Battle Shorts', price: '$55', image: '/images/gym-3.svg' },
      { id: '3', name: 'Boxing Gloves', price: '$85', image: '/images/gym-4.svg' },
      { id: '4', name: 'Cardio Leggings', price: '$65', image: '/images/gym-5.svg' },
      { id: '5', name: 'Strength T-Shirt', price: '$40', image: '/images/gym-6.svg' },
      { id: '6', name: 'HIIT Hoodie', price: '$75', image: '/images/gym-7.svg' },
      { id: '7', name: 'Yoga Mat', price: '$30', image: '/images/gym-2.svg' },
      { id: '8', name: 'Training Shoes', price: '$120', image: '/images/gym-3.svg' },
      { id: '9', name: 'Gym Bag', price: '$50', image: '/images/gym-4.svg' },
      { id: '10', name: 'Resistance Bands', price: '$25', image: '/images/gym-5.svg' },
    ];

    // Shuffle and return 10
    return fallbackProducts
      .sort(() => Math.random() - 0.5)
      .slice(0, 10);
  }
};

export default collectionService;