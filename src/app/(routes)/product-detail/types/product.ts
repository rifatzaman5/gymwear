// src/app/(routes)/product-detail/types/product.ts

// Bridge interface to maintain compatibility with existing components
export interface ProductForUI {
  id: string;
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
  tags?: string[];
  features?: string[];
  specifications?: { [key: string]: string };
  status: 'published' | 'draft';
  inStock: boolean;
  stock: number; // Map from stockQuantity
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

export interface ProductVariant {
  variantId?: string;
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

// API response interface for product data
export interface ProductApiResponse {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  shortDescription?: string;
  price: number;
  discountedPrice?: number;
  category: string;
  brand?: string;
  sku?: string;
  thumbnailUrl?: string;
  bannerUrls?: string[];
  colorMedia?: Record<string, {
    thumbnailUrl?: string;
    bannerUrls?: string[];
    thumbName?: string;
  }>;
  variants?: ProductVariant[];
  tags?: string[];
  features?: string[];
  specifications?: { [key: string]: string };
  status: 'published' | 'draft';
  stockQuantity?: number;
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

// Transform function to convert ProductDetailResponse to ProductForUI
export function transformProductForUI(product: ProductApiResponse): ProductForUI {
  // Ensure colorMedia has proper bannerUrls arrays
  const transformedColorMedia: Record<string, ColorMediaData> = {};
  if (product.colorMedia) {
    Object.keys(product.colorMedia).forEach(color => {
      const colorData = product.colorMedia?.[color];
      if (colorData) {
        transformedColorMedia[color] = {
          thumbnailUrl: colorData.thumbnailUrl,
          bannerUrls: colorData.bannerUrls || [], // Ensure it's always an array
          thumbName: colorData.thumbName
        };
      }
    });
  }

  // Create a new object with all required properties explicitly set
  return {
    ...product,
    id: product._id,
    slug: product.slug || '', // Ensure slug is never undefined
    stock: product.stockQuantity || 0,
    stockQuantity: product.stockQuantity || 0, // Ensure stockQuantity is never undefined
    inStock: (product.stockQuantity || 0) > 0, // Add inStock property
    bannerUrls: product.bannerUrls || [], // Ensure it's always an array
    colorMedia: Object.keys(transformedColorMedia).length > 0 ? transformedColorMedia : undefined
  } as ProductForUI; // Use type assertion to help TypeScript understand we're handling all required properties
}