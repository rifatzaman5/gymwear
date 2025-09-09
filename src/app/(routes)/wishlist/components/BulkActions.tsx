"use client";

import React from 'react';

interface BulkActionsProps {
  itemCount: number;
  selectedCount: number;
  selectAll: boolean;
  onSelectAll: () => void;
  onMoveToCart: () => void;
  onRemoveSelected: () => void;
}

export default function BulkActions({
  itemCount,
  selectedCount,
  selectAll,
  onSelectAll,
  onMoveToCart,
  onRemoveSelected,
}: BulkActionsProps) {
  if (itemCount === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 p-3 sm:p-4 bg-gray-50 rounded-lg border gap-3 sm:gap-4">
      <label className="flex items-center space-x-2 sm:space-x-3 cursor-pointer">
        <input
          type="checkbox"
          checked={selectAll}
          onChange={onSelectAll}
          className="w-4 h-4 sm:w-5 sm:h-5 text-custom-green border-2 border-gray-300 rounded focus:ring-2 focus:ring-custom-green"
        />
        <span className="font-semibold text-custom-gray-900 font-sora text-sm sm:text-base">Select All</span>
      </label>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full sm:w-auto">
        <span className="text-custom-gray-500 font-medium text-xs sm:text-sm">
          {selectedCount} of {itemCount} selected
        </span>

        <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            disabled={selectedCount === 0}
            onClick={onMoveToCart}
            className={`px-3 sm:px-6 py-2 font-semibold rounded-lg transition-colors font-sora text-xs sm:text-sm ${
              selectedCount > 0 ? "bg-custom-green text-black hover:bg-green-400" : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            <i className="fas fa-shopping-cart mr-1 sm:mr-2" />
            Move to Cart
          </button>
          <button
            disabled={selectedCount === 0}
            onClick={onRemoveSelected}
            className={`px-3 sm:px-6 py-2 font-semibold rounded-lg transition-colors font-sora text-xs sm:text-sm ${
              selectedCount > 0 ? "bg-red-500 text-white hover:bg-red-600" : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            <i className="fas fa-trash mr-1 sm:mr-2" />
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}