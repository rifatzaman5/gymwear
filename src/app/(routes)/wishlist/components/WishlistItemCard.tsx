"use client";

import React from 'react';
import Image from "next/image";
import Link from "next/link";
import { WishlistItem } from '../types/wishlist';

interface WishlistItemCardProps {
  item: WishlistItem;
  isSelected: boolean;
  onSelect: (id: number) => void;
  onRemove: (id: number) => void;
  onMoveToCart: (ids: number[]) => void;
}

export default function WishlistItemCard({
  item,
  isSelected,
  onSelect,
  onRemove,
  onMoveToCart,
}: WishlistItemCardProps) {
  const slugify = (text: string) =>
    text.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 hover:border-custom-green transition-all duration-300 hover:shadow-xl overflow-hidden">
      {/* Checkbox */}
      <div className="p-3 border-b border-gray-100">
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onSelect(item.id)}
            className="w-4 h-4 text-custom-green border-2 border-gray-300 rounded focus:ring-2 focus:ring-custom-green"
          />
          <span className="text-sm font-medium text-custom-gray-900">Select</span>
        </label>
      </div>

      {/* Product Image */}
      <div className="relative aspect-square">
        <Link href={`/product-detail/${(item as any).productId || item.id}`} className="block">
          <Image src={item.image} alt={item.name} fill style={{ objectFit: "cover" }} />
        </Link>

        {/* Discount Badge */}
        {item.discount > 0 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
            -{item.discount}%
          </div>
        )}

        {/* Stock Status */}
        {!item.inStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-semibold px-3 py-1 bg-red-500 rounded-full text-sm">Out of Stock</span>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="p-4 space-y-3">
        <Link
          href={{ pathname: "/main", query: { category: slugify(item.category) } }}
          className="inline-block px-2 py-1 bg-gray-100 text-custom-gray-500 text-xs font-medium rounded-full font-manrope hover:text-custom-green"
        >
          {item.category}
        </Link>

        <div>
          <Link href={`/product-detail/${(item as any).productId || item.id}`} className="font-bold text-custom-gray-900 text-sm leading-tight font-sora line-clamp-2 hover:underline">
            {item.name}
          </Link>
          <p className="text-custom-gray-500 font-medium font-manrope text-sm mt-1">{item.brand}</p>
        </div>

        <p className="text-custom-gray-500 text-xs font-manrope">Color: {item.color}</p>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <i key={i} className={`fas fa-star text-xs ${i < Math.floor(item.rating) ? "text-yellow-400" : "text-gray-300"}`} />
            ))}
          </div>
          <span className="text-custom-gray-500 text-xs font-medium font-manrope">({item.rating})</span>
        </div>

        {/* Sizes */}
        <div className="flex flex-wrap gap-1">
          {item.sizes.map((size) => (
            <span key={size} className="text-xs px-2 py-1 bg-gray-100 text-custom-gray-900 rounded font-medium">
              {size}
            </span>
          ))}
        </div>

        {/* Price */}
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg text-black font-sora">Rs {item.price.toLocaleString()}</span>
            {item.originalPrice > item.price && (
              <span className="text-custom-gray-300 line-through font-manrope text-sm">
                Rs {item.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
          {item.originalPrice > item.price && (
            <p className="text-custom-green font-semibold font-manrope text-xs">
              Save Rs {(item.originalPrice - item.price).toLocaleString()}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <button
            disabled={!item.inStock}
            onClick={() => onMoveToCart([item.id])}
            className={`flex-1 px-4 py-2 font-semibold rounded-lg transition-all duration-200 font-sora text-sm ${
              item.inStock ? "bg-custom-green text-black hover:bg-green-400 hover:shadow-lg" : "bg-gray-200 text-custom-gray-300 cursor-not-allowed"
            }`}
          >
            <i className={`${item.inStock ? "fas fa-shopping-cart" : "fas fa-exclamation-triangle"} mr-2`} />
            {item.inStock ? "Move to Cart" : "Out of Stock"}
          </button>

          <button
            onClick={() => onRemove(item.id)}
            className="p-2 text-custom-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
            title="Remove from wishlist"
          >
            <i className="fas fa-trash text-sm" />
          </button>
        </div>
      </div>
    </div>
  );
}