"use client";
import React, { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import "@fortawesome/fontawesome-free/css/all.css";
import { publicProductService, type PublicProduct } from "../services/publicProductService";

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

const TheBest: React.FC = () => {
  const [wishlistStates, setWishlistStates] = useState<{ [key: string]: boolean }>({});
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);

  // Fetch latest 10 products
  useEffect(() => {
    const fetchLatestProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await publicProductService.getLatestProducts(10);
        setProducts(response.data || []);
      } catch (err) {
        console.error('Failed to fetch latest products:', err);
        setError('Failed to load products');
        // Fallback to empty array
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLatestProducts();
  }, []);

  const handleWishlistClick = useCallback((productId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setWishlistStates((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));

    const isWishlisted = !wishlistStates[productId];
    console.log(isWishlisted ? "Added to wishlist" : "Removed from wishlist");
  }, [wishlistStates]);

  const handleAddToCart = useCallback((productId: string, productName: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    console.log(`Added to cart: ${productName} (ID: ${productId})`);

    const target = e.currentTarget as HTMLElement;
    target.style.transform = "scale(1.2)";
    setTimeout(() => (target.style.transform = ""), 200);
  }, []);

  const scroll = useCallback((direction: "left" | "right") => {
    if (cardsContainerRef.current) {
      const scrollAmount = 320; // Card width + gap
      const currentScroll = cardsContainerRef.current.scrollLeft;
      const targetScroll =
        direction === "left" ? currentScroll - scrollAmount : currentScroll + scrollAmount;

      cardsContainerRef.current.scrollTo({
        left: targetScroll,
        behavior: "smooth",
      });
    }
  }, []);

  return (
    <section
      id="section4-in-the-best"
      className="border-b border-gray-200 px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto">
        {/* Header with Navigation */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 sm:gap-4 mb-12 sm:mb-16">
          <div className="flex-1">
            <h2 className="section4-font-montserrat text-2xl sm:text-3xl lg:text-4xl font-bold text-black uppercase tracking-tight opacity-92 leading-tight">
              In The Best
            </h2>
          </div>

          {/* Navigation Controls */}
          <nav className="flex items-center gap-5" aria-label="Product carousel navigation">
            <button
              onClick={() => scroll("left")}
              className="section4-nav-btn w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full border border-gray-300 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400"
              aria-label="Previous products"
            >
              <i className="fas fa-chevron-left text-gray-700 text-sm sm:text-base"></i>
            </button>
            <button
              onClick={() => scroll("right")}
              className="section4-nav-btn w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full border border-gray-300 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400"
              aria-label="Next products"
            >
              <i className="fas fa-chevron-right text-gray-700 text-sm sm:text-base"></i>
            </button>
          </nav>
        </header>

        {/* Cards Container */}
        <div className="relative overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
                <span className="text-gray-600">Loading latest products...</span>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <div className="text-red-500 mb-2">Error loading products</div>
              <div className="text-gray-500 text-sm">{error}</div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-gray-500">No products available</div>
            </div>
          ) : (
            <div
              ref={cardsContainerRef}
              className="section4-cards-container flex gap-4 sm:gap-6 overflow-x-auto pb-4 scroll-smooth hide-scrollbar"
              style={{ scrollSnapType: "x mandatory" }}
            >
              {products.map((product, index) => (
                <div
                  key={product._id}
                  className="section4-product-card flex-shrink-0 w-72 sm:w-80 lg:w-[290px] rounded-xl overflow-hidden group relative"
                  style={{ scrollSnapAlign: "start" }}
                >
                  <article className="h-full flex flex-col">
                    {/* Image Container */}
                    <div className="relative overflow-hidden h-80 sm:h-96 bg-gray-100">
                      <Link
                        href={`/product-detail/${product._id}`}
                        aria-label={`${product.name} - view details`}
                        className="block h-full"
                      >
                        <div className="relative w-full h-full">
                          <Image
                            src={getProductImageUrl(product)}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            priority={index < 3} // Load first 3 images with priority
                          />
                        </div>
                      </Link>

                      {/* Wishlist Button */}
                      <button
                        onClick={(e) => handleWishlistClick(product._id, e)}
                        className="section4-wishlist-btn absolute top-4 right-4 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-gray-400"
                        aria-label="Add to wishlist"
                      >
                        <i
                          className={`${wishlistStates[product._id] ? "fas" : "far"} fa-heart text-lg`}
                          style={{
                            color: wishlistStates[product._id] ? "#ef4444" : "#6b7280",
                          }}
                        ></i>
                      </button>
                    </div>

                    {/* Product Info with Add Button */}
                    <div className="relative">
                      <div className="section4-brand-container px-4 py-3 flex items-center justify-between">
                        <Link
                          href={`/product-detail/${product._id}`}
                          className="flex-1 mr-3"
                          aria-label={`${product.name} - view details`}
                        >
                          <div className="section4-brand-tag text-black text-sm font-bold uppercase tracking-wide truncate">
                            {product.name}
                          </div>
                          <div className="text-gray-600 text-xs mt-1">
                            {product.discountedPrice ? (
                              <>
                                <span className="text-green-600 font-semibold">${product.discountedPrice}</span>
                                <span className="text-gray-400 line-through ml-1">${product.price}</span>
                              </>
                            ) : (
                              <span className="font-semibold">${product.price}</span>
                            )}
                          </div>
                        </Link>
                        <button
                          onClick={(e) => handleAddToCart(product._id, product.name, e)}
                          className="section4-add-btn w-8 h-8 bg-black hover:bg-gray-800 rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-black group-hover:scale-110"
                          aria-label="Add to cart"
                        >
                          <i className="fas fa-plus text-white text-sm"></i>
                        </button>
                      </div>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default TheBest;