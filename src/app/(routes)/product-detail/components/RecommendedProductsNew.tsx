"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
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
      if (!currentProductId && !currentCategory) return;

      try {
        setLoading(true);
        setError(null);

        let fetchedProducts: ProductDetailResponse[] = [];

        if (currentProductId) {
          // Try to get related products first
          const relatedResponse = await productDetailService.getRelatedProducts(currentProductId, 4);
          fetchedProducts = relatedResponse.products;
        }

        // If we don't have enough products and have category, fetch by category
        if (fetchedProducts.length < 4 && currentCategory) {
          const categoryResponse = await productDetailService.getProductsByCategory(
            currentCategory, 
            currentProductId, 
            8 - fetchedProducts.length
          );
          
          // Merge products avoiding duplicates
          const existingIds = new Set(fetchedProducts.map(p => p._id));
          const additionalProducts = categoryResponse.products.filter(p => !existingIds.has(p._id));
          fetchedProducts = [...fetchedProducts, ...additionalProducts];
        }

        // If still not enough, get featured products
        if (fetchedProducts.length < 4) {
          const featuredResponse = await productDetailService.getFeaturedProducts(8);
          const existingIds = new Set(fetchedProducts.map(p => p._id));
          const additionalProducts = featuredResponse.products.filter(p => 
            !existingIds.has(p._id) && p._id !== currentProductId
          );
          fetchedProducts = [...fetchedProducts, ...additionalProducts];
        }

        // Limit to 8 products max
        setProducts(fetchedProducts.slice(0, 8));
      } catch (err) {
        console.error('Error fetching recommended products:', err);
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
                href={`/product-detail/${product.slug || product._id}`}
                className="group bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300"
              >
                {/* Product Image */}
                <div className="relative aspect-square overflow-hidden">
                  <img
                    src={productDetailService.getImageUrl(product.thumbnailUrl || '')}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  
                  {/* Discount Badge */}
                  {isOnSale && (
                    <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-md text-sm font-semibold">
                      -{discountPercentage}% OFF
                    </div>
                  )}
                  
                  {/* Stock Status */}
                  {!product.inStock && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-white font-semibold px-3 py-1 bg-red-500 rounded-md text-sm">
                        Out of Stock
                      </span>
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