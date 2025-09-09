"use client";

import React from 'react';
import { ViewMode } from '../types/wishlist';

interface WishlistHeaderProps {
  itemCount: number;
  totalSavings: number;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onShare: () => void;
  onClear: () => void;
}

export default function WishlistHeader({
  itemCount,
  totalSavings,
  viewMode,
  onViewModeChange,
  onShare,
  onClear,
}: WishlistHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8 lg:mb-10 gap-4">
      <div className="space-y-2 sm:space-y-3">
        <h1 className="font-sora text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-black leading-tight tracking-tight">
          My Wishlist
        </h1>
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-custom-gray-500 font-manrope text-sm sm:text-base lg:text-lg">
          <span>
            {itemCount} item{itemCount !== 1 ? "s" : ""}
          </span>
          <span className="w-1 h-1 bg-custom-gray-300 rounded-full" />
          <span className="font-semibold text-custom-green">Save Rs {totalSavings.toLocaleString()}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-stretch gap-3 w-full lg:w-auto">
        {/* View Toggle */}
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => onViewModeChange("list")}
            className={`px-3 sm:px-4 py-2 rounded-md font-medium transition-colors ${
              viewMode === "list" ? "bg-custom-green text-black" : "text-custom-gray-500 hover:text-custom-gray-900"
            }`}
          >
            <i className="fas fa-list mr-2" />
            List
          </button>
          <button
            onClick={() => onViewModeChange("grid")}
            className={`px-3 sm:px-4 py-2 rounded-md font-medium transition-colors ${
              viewMode === "grid" ? "bg-custom-green text-black" : "text-custom-gray-500 hover:text-custom-gray-900"
            }`}
          >
            <i className="fas fa-th-large mr-2" />
            Grid
          </button>
        </div>

        {/* Share / Clear */}
        <div className="flex gap-2">
          <button
            onClick={onShare}
            className="px-4 py-2 border-2 border-gray-300 rounded-lg hover:border-custom-green hover:text-custom-green font-semibold"
            title="Share wishlist"
          >
            <i className="fas fa-share-alt mr-2" />
            Share
          </button>
          {itemCount > 0 && (
            <button
              onClick={onClear}
              className="px-4 py-2 border-2 border-red-300 text-red-600 rounded-lg hover:border-red-500 font-semibold"
              title="Clear wishlist"
            >
              <i className="fas fa-trash-alt mr-2" />
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}