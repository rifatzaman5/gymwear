"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { productDetailService, type ProductDetailResponse } from '../services/productDetailService';

interface RecommendedProductsProps {
  currentProductId?: string;
  currentCategory?: string;
}

export default function RecommendedProductsNew({ 
  currentProductId, 
  currentCategory 
}: RecommendedProductsProps) {
  const [products, setProducts] = useState<ProductDetailResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecommendedProducts = async () => {
      if (!currentCategory) return;

      try {
        setLoading(true);
        setError(null);

        // Get latest 4 products from the same category, excluding current product
        const categoryResponse = await productDetailService.getProductsByCategory(
          currentCategory, 
          currentProductId, // This will be excluded
          4
        );
        
        console.log('Fetched category products:', categoryResponse.products);
        setProducts(categoryResponse.products);
      } catch (err) {
        console.error('Error fetching category products:', err);
        setError('Failed to load recommended products');
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendedProducts();
  }, [currentProductId, currentCategory]);

  if (loading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
            Recommended Products
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="bg-gray-200 aspect-square rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
                <div className="h-6 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error || products.length === 0) {
    return null; // Don't show anything if there's an error or no products
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 text-gray-900">
          Recommended Products
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {products.map((product) => {
            const isOnSale = productDetailService.isOnSale(product);
            const discountPercentage = isOnSale 
              ? productDetailService.getDiscountPercentage(product.price, product.discountedPrice!)
              : 0;

            return (
              <Link
                key={product._id}
                href={`/product-detail/${product._id}`}
                className="group bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300"
              >
                {/* Product Image */}
                <div className="relative aspect-square overflow-hidden bg-gray-100">
                  {(() => {
                    // For variant products, try to get image from first variant
                    let imageUrl = '';
                    
                    // Check if it's a variant product and has variants
                    if (product.productType === 'variant' && product.variants && product.variants.length > 0) {
                      const firstVariant = product.variants[0];
                      
                      // Try to get image from colorMedia using first variant's color
                      if (product.colorMedia && firstVariant.color && product.colorMedia[firstVariant.color]) {
                        imageUrl = product.colorMedia[firstVariant.color].thumbnailUrl || '';
                      }
                    }
                    
                    // If no variant image found, try colorMedia (any color)
                    if (!imageUrl && product.colorMedia && typeof product.colorMedia === 'object') {
                      const colorKeys = Object.keys(product.colorMedia);
                      if (colorKeys.length > 0) {
                        const firstColor = product.colorMedia[colorKeys[0]];
                        imageUrl = firstColor?.thumbnailUrl || '';
                      }
                    }
                    
                    // Fallback to main thumbnailUrl
                    if (!imageUrl) {
                      imageUrl = product.thumbnailUrl || '';
                    }
                    
                    if (imageUrl) {
                      return (
                        <Image
                          src={productDetailService.getImageUrl(imageUrl)}
                          alt={product.name}
                          fill
                          sizes="(max-width: 768px) 50vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            console.error('Image failed to load:', imageUrl);
                          }}
                        />
                      );
                    } else {
                      return (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                          <div className="text-center p-4">
                            <div className="w-16 h-16 mx-auto mb-2 bg-gray-300 rounded-lg flex items-center justify-center">
                              <svg className="w-8 h-8 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <p className="text-xs text-gray-500 font-medium truncate">{product.name}</p>
                          </div>
                        </div>
                      );
                    }
                  })()}
                  
                  {/* Discount Badge */}
                  {isOnSale && (
                    <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-md text-sm font-semibold z-10">
                      -{discountPercentage}% OFF
                    </div>
                  )}
                  
                </div>

                {/* Product Details */}
                <div className="p-4">
                  {/* Category */}
                  <p className="text-sm text-gray-500 font-medium mb-1 uppercase tracking-wide">
                    {product.category}
                  </p>
                  
                  {/* Product Name */}
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                    {product.name}
                  </h3>
                  
                  {/* Brand */}
                  {product.brand && (
                    <p className="text-sm text-gray-600 mb-3 font-medium">
                      {product.brand}
                    </p>
                  )}
                  
                  {/* Price */}
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-gray-900">
                      {productDetailService.formatPrice(product.discountedPrice || product.price)}
                    </span>
                    {isOnSale && (
                      <>
                        <span className="text-sm text-gray-500 line-through">
                          {productDetailService.formatPrice(product.price)}
                        </span>
                        <span className="text-sm text-green-600 font-semibold bg-green-50 px-2 py-1 rounded">
                          Save {productDetailService.formatPrice(product.price - product.discountedPrice!)}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* View All Products Button */}
        <div className="text-center mt-12">
          <Link
            href="/products"
            className="inline-flex items-center px-8 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:border-indigo-500 hover:text-indigo-600 transition-colors"
          >
            <span>View All Products</span>
            <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}