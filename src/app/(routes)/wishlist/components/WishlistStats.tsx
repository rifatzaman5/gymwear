"use client";

import React from 'react';

interface WishlistStatsProps {
  itemCount: number;
  totalSavings: number;
}

export default function WishlistStats({ itemCount, totalSavings }: WishlistStatsProps) {
  return (
    <section className="px-4 sm:px-6 lg:px-20 py-12 sm:py-16 bg-white border-t border-gray-200">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
        <div className="text-center">
          <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-custom-green rounded-full flex items-center justify-center">
            <i className="fas fa-heart text-black text-lg sm:text-2xl" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-black mb-2 font-sora">{itemCount} Items Saved</h3>
          <p className="text-custom-gray-500 font-manrope text-sm sm:text-base">Keep track of your favorite products</p>
        </div>

        <div className="text-center">
          <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-green-100 rounded-full flex items-center justify-center">
            <i className="fas fa-piggy-bank text-custom-green text-lg sm:text-2xl" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-black mb-2 font-sora">Rs {totalSavings.toLocaleString()} Saved</h3>
          <p className="text-custom-gray-500 font-manrope text-sm sm:text-base">Total savings on wishlist items</p>
        </div>

        <div className="text-center">
          <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-blue-100 rounded-full flex items-center justify-center">
            <i className="fas fa-shipping-fast text-blue-500 text-lg sm:text-2xl" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-black mb-2 font-sora">Free Delivery</h3>
          <p className="text-custom-gray-500 font-manrope text-sm sm:text-base">On orders above Rs 2,500</p>
        </div>
      </div>
    </section>
  );
}