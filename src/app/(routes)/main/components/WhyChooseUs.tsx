"use client";
import React, { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import "@fortawesome/fontawesome-free/css/all.css";
import { featuredCategoriesService, type FeaturedCategoryWithProducts } from "../services/featuredCategoriesService";

const WhyChooseUs: React.FC = () => {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [categoriesWithProducts, setCategoriesWithProducts] = useState<FeaturedCategoryWithProducts[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch featured categories with their products
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const data = await featuredCategoriesService.getFeaturedCategoriesWithProductsSmart();
        setCategoriesWithProducts(data);
      } catch (err) {
        console.error('Failed to fetch featured categories with products:', err);
        setError('Failed to load featured categories and products');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const toggleFavorite = useCallback((productId: string) => {
    setFavorites(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  }, []);

  const handleAddToCart = useCallback((productId: string) => {
    console.log(`Added product ${productId} to cart`);
    // Add your cart logic here
  }, []);

  const handleProductClick = useCallback((productId: string) => {
    // Optional: analytics before navigating
    console.log(`Clicked on product ${productId}`);
  }, []);


  return (
    <>
      <section className="section3-container border-b border-gray-200 px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20">
        {/* Header */}
        <div className="section3-header flex flex-col gap-4 mb-20 items-center text-center">
       
          <h2 className="section3-main-title">
            Premium Quality Gymwear for Every Athlete
          </h2>
        </div>

        {/* Main Content Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
              <span className="text-gray-600">Loading categories and products...</span>
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="text-red-500 mb-2">Error loading data</div>
            <div className="text-gray-500 text-sm">{error}</div>
          </div>
        ) : categoriesWithProducts.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-500">No featured categories available</div>
          </div>
        ) : (
          <div className="space-y-16">
            {categoriesWithProducts.map((category) => {
              
              return (
                <div key={category._id} className="section3-category-section">
                

                  {/* Category Products Grid */}
                  {category.products.length > 0 ? (
                    <div className="section3-content-grid grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                      {/* Left Side - Category Banner */}
                      <div className="section3-image-container">
                        <div className="section3-sticky-image">
                          <div className="relative w-full h-96 lg:h-[500px] rounded-xl shadow-lg">
                            <Image
                              src={category.bannerUrl || category.thumbnailUrl || "/images/gym-large.svg"}
                              alt={`${category.name} Banner`}
                              fill
                              className="object-cover rounded-xl"
                              sizes="(max-width: 1024px) 100vw, 50vw"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-20 rounded-xl flex items-end p-6">
                              <div className="text-white">
                                <h4 className="text-xl font-bold mb-1">{category.name}</h4>
                                <p className="text-sm opacity-90">{category.products.length} Products</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Side - Product Cards */}
                      <div className="section3-cards-container">
                        <div className="section3-cards-grid grid grid-cols-1 sm:grid-cols-2 gap-6">
                          {category.products.map((product) => (
                            <Link
                              key={product._id}
                              href={`/product-detail/${product._id}`}
                              className="section3-card overflow-hidden"
                              onClick={() => handleProductClick(product._id)}
                              aria-label={`${product.name} - view details`}
                            >
                              <div className="relative">
                                <div className="relative aspect-square w-full">
                                  <Image
                                    src={product.thumbnailUrl || "/images/gym-5.svg"}
                                    alt={product.name}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                  />
                                </div>
                                <button
                                  className="absolute top-3 right-3 p-2"
                                  onClick={(e) => {
                                    e.stopPropagation(); // prevent Link navigation
                                    toggleFavorite(product._id);
                                  }}
                                  aria-label={favorites.includes(product._id) ? "Remove from wishlist" : "Add to wishlist"}
                                >
                                  <i
                                    className={`${
                                      favorites.includes(product._id) ? "fas" : "far"
                                    } fa-heart section3-heart-icon text-lg`}
                                  ></i>
                                </button>
                              </div>
                              <div className="p-4">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="section3-brand font-medium text-gray-800">{product.name}</p>
                                    <p className="section3-price font-bold text-lg">
                                      {product.discountedPrice ? (
                                        <>
                                          <span className="text-green-600">${product.discountedPrice}</span>
                                          <span className="text-gray-400 line-through ml-2 text-sm">${product.price}</span>
                                        </>
                                      ) : (
                                        <span className="text-gray-900">${product.price}</span>
                                      )}
                                    </p>
                                  </div>
                                  <button
                                    className="section3-plus-icon w-8 h-8 rounded-full flex items-center justify-center"
                                    onClick={(e) => {
                                      e.stopPropagation(); // prevent Link navigation
                                      handleAddToCart(product._id);
                                    }}
                                    aria-label="Add to cart"
                                  >
                                    <i className="fas fa-plus text-sm"></i>
                                  </button>
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <div className="text-gray-500">No products available in this category</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
};

export default WhyChooseUs;