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

// Transform function to convert ProductDetailResponse to ProductForUI
export function transformProductForUI(product: any): ProductForUI {
  // Ensure colorMedia has proper bannerUrls arrays
  const transformedColorMedia: Record<string, ColorMediaData> = {};
  if (product.colorMedia) {
    Object.keys(product.colorMedia).forEach(color => {
      const colorData = product.colorMedia[color];
      transformedColorMedia[color] = {
        thumbnailUrl: colorData.thumbnailUrl,
        bannerUrls: colorData.bannerUrls || [], // Ensure it's always an array
        thumbName: colorData.thumbName
      };
    });
  }

  return {
    ...product,
    id: product._id,
    stock: product.stockQuantity || 0,
    bannerUrls: product.bannerUrls || [], // Ensure it's always an array
    colorMedia: Object.keys(transformedColorMedia).length > 0 ? transformedColorMedia : undefined
  };
}