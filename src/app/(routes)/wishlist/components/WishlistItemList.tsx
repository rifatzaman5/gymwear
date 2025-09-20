"use client";

import React from 'react';
import Image from "next/image";
import Link from "next/link";
import { WishlistItem } from '../types/wishlist';

interface WishlistItemListProps {
  item: WishlistItem;
  isSelected: boolean;
  onSelect: (id: number) => void;
  onRemove: (id: number) => void;
  onMoveToCart: (ids: number[]) => void;
}

export default function WishlistItemList({
  item,
  isSelected,
  onSelect,
  onRemove,
  onMoveToCart,
}: WishlistItemListProps) {
  const slugify = (text: string | undefined) =>
    (text || '').toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 hover:border-custom-green transition-all duration-300 hover:shadow-xl p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(item.id)}
          className="w-4 h-4 sm:w-5 sm:h-5 text-custom-green border-2 border-gray-300 rounded focus:ring-2 focus:ring-custom-green mt-1 sm:mt-2 order-1 sm:order-none"
        />

        {/* Product Image */}
        <div className="relative w-full sm:w-24 md:w-32 lg:w-40 aspect-square flex-shrink-0 order-2 sm:order-none">
          <Link href={`/product-detail/${(item as any).productId || item.id}`} className="block">
            <Image src={item.image} alt={item.name} fill style={{ objectFit: "cover" }} className="rounded-lg" />
          </Link>

          {/* Discount Badge */}
          {item.discount > 0 && (
            <div className="absolute -top-1 sm:-top-2 -right-1 sm:-right-2 bg-red-500 text-white text-xs font-bold px-2 sm:px-3 py-1 rounded-full shadow-lg">
              -{item.discount}%
            </div>
          )}

          {/* Stock Status */}
          {!item.inStock && (
            <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
              <span className="text-white font-semibold px-2 sm:px-3 py-1 bg-red-500 rounded-full text-xs sm:text-sm">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="flex-1 min-w-0 order-3 sm:order-none w-full sm:w-auto">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="space-y-2 min-w-0 flex-1">
              {/* Category */}
              <Link
                href={{ pathname: "/main", query: { category: slugify(item.category) } }}
                className="inline-block px-2 sm:px-3 py-1 bg-gray-100 text-custom-gray-500 text-xs font-medium rounded-full font-manrope hover:text-custom-green"
              >
                {item.category}
              </Link>

              <Link
                href={`/product-detail/${(item as any).productId || item.id}`}
                className="font-bold text-custom-gray-900 text-base sm:text-lg leading-tight font-sora break-words hover:underline"
              >
                {item.name}
              </Link>

              <p className="text-custom-gray-500 font-medium font-manrope text-sm sm:text-base">{item.brand}</p>
              <p className="text-custom-gray-500 text-xs sm:text-sm font-manrope">Color: {item.color}</p>

              {/* Rating */}
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <i key={i} className={`fas fa-star text-xs sm:text-sm ${i < Math.floor(item.rating) ? "text-yellow-400" : "text-gray-300"}`} />
                  ))}
                </div>
                <span className="text-custom-gray-500 text-xs sm:text-sm font-medium font-manrope">({item.rating})</span>
              </div>

              {/* Sizes */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-custom-gray-500 text-xs sm:text-sm font-manrope">Sizes:</span>
                <div className="flex flex-wrap gap-1">
                  {item.sizes.map((size) => (
                    <span key={size} className="text-xs px-2 py-1 bg-gray-100 text-custom-gray-900 rounded font-medium">
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Price & Actions */}
            <div className="flex flex-col items-start lg:items-end space-y-3 sm:space-y-4 lg:min-w-[192px]">
              <div className="text-left lg:text-right">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1">
                  <span className="font-bold text-lg sm:text-xl text-black font-sora">Rs {item.price.toLocaleString()}</span>
                  {item.originalPrice > item.price && (
                    <span className="text-custom-gray-300 line-through font-manrope text-sm sm:text-base">
                      Rs {item.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>
                {item.originalPrice > item.price && (
                  <p className="text-custom-green font-semibold font-manrope text-xs sm:text-sm">
                    Save Rs {(item.originalPrice - item.price).toLocaleString()}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 sm:gap-3 w-full lg:w-auto">
                <button
                  disabled={!item.inStock}
                  onClick={() => onMoveToCart([item.id])}
                  className={`flex-1 lg:flex-none px-4 sm:px-6 py-2 sm:py-3 font-semibold rounded-lg transition-all duration-200 font-sora text-xs sm:text-sm ${
                    item.inStock
                      ? "bg-custom-green text-black hover:bg-green-400 hover:shadow-lg transform hover:scale-105"
                      : "bg-gray-200 text-custom-gray-300 cursor-not-allowed"
                  }`}
                >
                  <i className={`${item.inStock ? "fas fa-shopping-cart" : "fas fa-exclamation-triangle"} mr-1 sm:mr-2`} />
                  {item.inStock ? "Move to Cart" : "Out of Stock"}
                </button>

                <button
                  onClick={() => onRemove(item.id)}
                  className="p-2 sm:p-3 text-custom-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
                  title="Remove from wishlist"
                >
                  <i className="fas fa-trash text-sm" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}