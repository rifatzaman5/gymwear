// src/app/(routes)/product-detail/services/productDetailService.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '';

// Product detail interfaces
export interface ProductVariant {
  color: string;
  size: string;
  price: number;
  discountedPrice?: number;
  stock: number;
  sku?: string;
}

export interface ColorMediaData {
  thumbnailUrl?: string;
  bannerUrls: string[];
  thumbName?: string;
}

export interface ProductDetailResponse {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  price: number;
  discountedPrice?: number;
  category: string;
  brand?: string;
  sku?: string;
  thumbnailUrl?: string;
  bannerUrls?: string[];
  colorMedia?: Record<string, ColorMediaData>;
  variants?: ProductVariant[];
  productType?: 'single' | 'variant';
  tags?: string[];
  features?: string;
  specifications?: { [key: string]: string };
  status: 'published' | 'draft';
  inStock: boolean;
  stockQuantity: number;
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RelatedProductsResponse {
  products: ProductDetailResponse[];
  total: number;
}

export interface ProductReviewsResponse {
  reviews: ProductReview[];
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export interface ProductReview {
  _id: string;
  userId: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  verified: boolean;
  helpful: number;
  createdAt: string;
}

class ProductDetailService {
  // Get product by ID or slug (public endpoint - no authentication required)
  async getProductDetail(idOrSlug: string): Promise<ProductDetailResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/product-detail/${idOrSlug}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'force-cache', // Cache for better performance
        next: { revalidate: 300 } // Revalidate every 5 minutes
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Product not found');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch product');
      }

      return data.product;
    } catch (error) {
      console.error('Error fetching product detail:', error);
      throw error;
    }
  }

  // Get related products (public endpoint)
  async getRelatedProducts(productId: string, limit = 4): Promise<RelatedProductsResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/product-detail/${productId}/related?limit=${limit}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'force-cache',
        next: { revalidate: 600 } // Cache for 10 minutes
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch related products');
      }

      return {
        products: data.products || [],
        total: data.total || 0
      };
    } catch (error) {
      console.error('Error fetching related products:', error);
      // Return empty result instead of throwing to avoid breaking the UI
      return { products: [], total: 0 };
    }
  }

  // Get products from same category (public endpoint)
  async getProductsByCategory(category: string, excludeId?: string, limit = 8): Promise<RelatedProductsResponse> {
    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        status: 'published'
      });
      
      if (excludeId) {
        params.append('exclude', excludeId);
      }

      const response = await fetch(`${API_BASE_URL}/products-by-category/${encodeURIComponent(category)}?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store'
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch category products');
      }

      return {
        products: data.products || [],
        total: data.total || 0
      };
    } catch (error) {
      console.error('Error fetching category products:', error);
      return { products: [], total: 0 };
    }
  }

  // Get product reviews (public endpoint)
  async getProductReviews(productId: string, page = 1, limit = 10): Promise<ProductReviewsResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/product-detail/${productId}/reviews?page=${page}&limit=${limit}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'force-cache',
        next: { revalidate: 300 }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch reviews');
      }

      return {
        reviews: data.reviews || [],
        averageRating: data.averageRating || 0,
        totalReviews: data.totalReviews || 0,
        ratingDistribution: data.ratingDistribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      };
    } catch (error) {
      console.error('Error fetching product reviews:', error);
      return {
        reviews: [],
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      };
    }
  }

  // Get featured products (public endpoint)
  async getFeaturedProducts(limit = 8): Promise<RelatedProductsResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/products/featured?limit=${limit}&status=published`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'force-cache',
        next: { revalidate: 600 } // Cache for 10 minutes
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch featured products');
      }

      return {
        products: data.products || [],
        total: data.total || 0
      };
    } catch (error) {
      console.error('Error fetching featured products:', error);
      return { products: [], total: 0 };
    }
  }

  // Search products (public endpoint)
  async searchProducts(query: string, filters?: {
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    brand?: string;
    inStock?: boolean;
    page?: number;
    limit?: number;
    sortBy?: 'name' | 'price' | 'createdAt' | 'rating';
    sortOrder?: 'asc' | 'desc';
  }): Promise<RelatedProductsResponse & { hasNextPage: boolean; totalPages: number }> {
    try {
      const params = new URLSearchParams({
        q: query,
        page: (filters?.page || 1).toString(),
        limit: (filters?.limit || 12).toString(),
        status: 'published'
      });

      if (filters?.category) params.append('category', filters.category);
      if (filters?.minPrice) params.append('minPrice', filters.minPrice.toString());
      if (filters?.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
      if (filters?.brand) params.append('brand', filters.brand);
      if (filters?.inStock !== undefined) params.append('inStock', filters.inStock.toString());
      if (filters?.sortBy) params.append('sortBy', filters.sortBy);
      if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder);

      const response = await fetch(`${API_BASE_URL}/products/search?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to search products');
      }

      return {
        products: data.products || [],
        total: data.total || 0,
        hasNextPage: data.hasNextPage || false,
        totalPages: data.totalPages || 0
      };
    } catch (error) {
      console.error('Error searching products:', error);
      return {
        products: [],
        total: 0,
        hasNextPage: false,
        totalPages: 0
      };
    }
  }

  // Helper method to get full image URL
  getImageUrl(imagePath: string): string {
    if (!imagePath || imagePath.trim() === '') return '/images/gym-5.svg';

    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }

    if (imagePath.startsWith('/uploads/')) {
      return `${API_BASE_URL}${imagePath}`;
    }

    return imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  }

  // Helper method to format price
  formatPrice(price: number): string {
    return `Rs ${price.toLocaleString()}`;
  }

  // Helper method to calculate discount percentage
  getDiscountPercentage(originalPrice: number, discountedPrice: number): number {
    if (!discountedPrice || discountedPrice >= originalPrice) return 0;
    return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
  }

  // Helper method to check if product is on sale
  isOnSale(product: ProductDetailResponse): boolean {
    return !!(product.discountedPrice && product.discountedPrice < product.price);
  }

  // Helper method to get available colors from variants
  getAvailableColors(product: ProductDetailResponse): string[] {
    if (!product.variants || product.variants.length === 0) {
      return Object.keys(product.colorMedia || {});
    }
    return [...new Set(product.variants.map(v => v.color))];
  }

  // Helper method to get available sizes for a color
  getAvailableSizesForColor(product: ProductDetailResponse, color: string): string[] {
    if (!product.variants || product.variants.length === 0) {
      return ['S', 'M', 'L', 'XL']; // Default sizes
    }
    return product.variants
      .filter(v => v.color.toLowerCase() === color.toLowerCase())
      .map(v => v.size);
  }

  // Helper method to get variant by color and size
  getVariant(product: ProductDetailResponse, color: string, size: string): ProductVariant | null {
    if (!product.variants) return null;
    return product.variants.find(
      v => v.color.toLowerCase() === color.toLowerCase() && v.size.toLowerCase() === size.toLowerCase()
    ) || null;
  }
}

export const productDetailService = new ProductDetailService();