"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { publicProductService, type PublicProduct } from "../../main/services/publicProductService";
import { addToCart, type AddToCartParams } from "../../../../helper/cartHelper";

// Helper function to get proper image URL
const getProductImageUrl = (product: PublicProduct): string => {
  const rawUrl = product.productType === 'variant' && product.colorMedia
    ? Object.values(product.colorMedia)[0]?.thumbnailUrl
    : product.thumbnailUrl;

  if (!rawUrl || rawUrl.trim() === '') {
    return '/images/gym-5.svg';
  }

  // If it's already a full URL, return as is
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
    return rawUrl;
  }

  // Otherwise prepend backend URL
  return `${process.env.NEXT_PUBLIC_BACKEND_URL || ''}${rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`}`;
};

export default function ProductsContent() {
  const searchParams = useSearchParams();
  const categoryFilter = searchParams.get('category');
  
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        let response;
        if (categoryFilter) {
          console.log('Fetching products for category:', categoryFilter);
          // Fetch products by category
          response = await publicProductService.getProductsByCategory(
            categoryFilter,
            20,
            currentPage
          );
          console.log('Category products response:', response);
        } else {
          console.log('Fetching all products');
          // Fetch all products
          response = await publicProductService.getAllProducts(
            20,
            currentPage,
            sortBy,
            sortOrder
          );
        }
        
        setProducts(response.data || []);
        setTotalPages(response.totalPages || 1);
      } catch (err) {
        console.error('Failed to fetch products:', err);
        setError('Failed to load products');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [currentPage, sortBy, sortOrder, categoryFilter]);

  // Reset to page 1 when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter]);

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [newSortBy, newSortOrder] = e.target.value.split('-');
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
    setCurrentPage(1);
  };

  const handleAddToCart = async (product: PublicProduct) => {
    const cartParams: AddToCartParams = {
      productId: product._id,
      productName: product.name,
      price: product.price,
      discountedPrice: product.discountedPrice,
      quantity: 1,
      thumbnailUrl: product.productType === 'variant' && product.colorMedia
        ? Object.values(product.colorMedia)[0]?.thumbnailUrl
        : product.thumbnailUrl,
      stock: product.stock,
    };

    await addToCart(cartParams);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          {categoryFilter ? `${categoryFilter.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} Products` : 'All Products'}
        </h1>
        {categoryFilter && (
          <Link 
            href="/products" 
            className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            View All Products
          </Link>
        )}
        
        {/* Sort Controls */}
        <div className="flex justify-between items-center">
          <div className="text-gray-600">
            Showing {products.length} products
            {categoryFilter && (
              <span className="text-blue-600 ml-1">
                in {categoryFilter.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </span>
            )}
          </div>
          <select
            onChange={handleSortChange}
            value={`${sortBy}-${sortOrder}`}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={false}
          >
            <option value="createdAt-desc">Latest First</option>
            <option value="createdAt-asc">Oldest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
          </select>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
            <span className="text-gray-600">Loading products...</span>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="text-center py-20">
          <div className="text-red-500 mb-2">Error loading products</div>
          <div className="text-gray-500 text-sm">{error}</div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && products.length === 0 && (
        <div className="text-center py-20">
          <div className="text-gray-500">No products available</div>
        </div>
      )}

      {/* Products Grid */}
      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
          {products.map((product) => (
            <div
              key={product._id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow w-full max-w-sm"
            >
              <Link href={`/product-detail/${product._id}`}>
                <div className="relative h-64 bg-gray-100">
                  <Image
                    src={getProductImageUrl(product)}
                    alt={product.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  {product.featured && (
                    <span className="absolute top-2 right-2 bg-yellow-400 text-xs font-bold px-2 py-1 rounded">
                      FEATURED
                    </span>
                  )}
                  {product.discountedPrice && (
                    <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                      SALE
                    </span>
                  )}
                </div>
              </Link>

              <div className="p-4">
                <Link href={`/product-detail/${product._id}`}>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-blue-600 transition-colors">
                    {product.name}
                  </h3>
                </Link>
                
                <p className="text-sm text-gray-600 mb-2">{product.category}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {product.discountedPrice ? (
                      <>
                        <span className="text-lg font-bold text-green-600">
                          ${product.discountedPrice}
                        </span>
                        <span className="text-sm text-gray-400 line-through">
                          ${product.price}
                        </span>
                      </>
                    ) : (
                      <span className="text-lg font-bold text-gray-900">
                        ${product.price}
                      </span>
                    )}
                  </div>
                  
                  {product.stock > 0 ? (
                    <span className="text-sm text-green-600">In Stock</span>
                  ) : (
                    <span className="text-sm text-red-600">Out of Stock</span>
                  )}
                </div>

                {product.productType === 'variant' && product.variants && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500">
                      {product.variants.length} variants available
                    </p>
                  </div>
                )}

                {/* Add to Cart Button */}
                <div className="mt-4">
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6.01" />
                    </svg>
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && totalPages > 1 && (
        <div className="mt-8 flex justify-center">
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index + 1}
                onClick={() => setCurrentPage(index + 1)}
                className={`px-4 py-2 border rounded-md ${
                  currentPage === index + 1
                    ? 'bg-blue-500 text-white border-blue-500'
                    : 'border-gray-300 hover:bg-gray-100'
                }`}
              >
                {index + 1}
              </button>
            ))}
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}