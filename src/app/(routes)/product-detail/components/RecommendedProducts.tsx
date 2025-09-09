"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";

const RecommendedProducts: React.FC = () => {
  const recommendedProducts = [
    {
      id: 1,
      name: "COMPRESSION LEGGINGS - CHARCOAL GREY",
      price: "4,299.00",
      salePrice: "42.99",
      badge: "Best Seller",
      image: "/images/gym-2.svg",
      href: "/product-detail/1"
    },
    {
      id: 2,
      name: "HIGH SUPPORT SPORTS BRA - OCEAN BLUE",
      price: "2,499.00",
      salePrice: "24.99",
      badge: "New Arrival",
      image: "/images/gym-3.svg",
      href: "/product-detail/2"
    },
    {
      id: 3,
      name: "PERFORMANCE ZIP HOODIE - HEATHER GREY",
      price: "5,999.00",
      salePrice: "59.99",
      badge: "Limited Edition",
      image: "/images/gym-4.svg",
      href: "/product-detail/3"
    }
  ];

  return (
    <section className="wordmark-section-container px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20 bg-white">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
        <h2 className="wordmark-title text-black text-2xl font-bold">You may also like</h2>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
        {recommendedProducts.map((product) => (
          <article key={product.id} className="flex flex-col space-y-8">
            <Link
              href={product.href}
              className="wordmark-card bg-transparent rounded-lg overflow-hidden flex flex-col relative group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex-1 relative overflow-hidden">
                <Image
                  className="wordmark-card-image w-full h-full transition-transform duration-500 group-hover:scale-105"
                  src={product.image}
                  alt={product.name}
                  width={300}
                  height={400}
                />
                <button
                  className="wordmark-icon-button absolute top-3 right-3 p-2 rounded-lg hover:bg-white hover:bg-opacity-80 transition-all duration-200"
                  aria-label="Add to wishlist"
                >
                  <i className="far fa-heart text-black text-lg hover:text-red-500 transition-colors duration-200"></i>
                </button>
              </div>

              <footer className="wordmark-card-footer p-2">
                <div className="flex items-center justify-between space-x-4">
                  <div className="flex-1">
                    <h3 className="wordmark-battle-box text-black text-sm font-semibold">{product.badge}</h3>
                    <p className="wordmark-price text-black font-bold">${product.salePrice}</p>
                  </div>
                  <button 
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors duration-200" 
                    aria-label="Add to cart"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log(`Add to cart: ${product.name}`);
                    }}
                  >
                    <i className="fas fa-plus text-black text-lg"></i>
                  </button>
                </div>
              </footer>
            </Link>

            <div className="space-y-2">
              <h3 className="wordmark-product-title text-black font-bold text-sm uppercase tracking-wide">
                {product.name}
              </h3>
              <p className="wordmark-product-price text-gray-600 font-semibold">
                Rs {product.price}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default RecommendedProducts;