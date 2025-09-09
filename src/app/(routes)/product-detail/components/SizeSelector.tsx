"use client";
import React from "react";

interface SizeSelectorProps {
  availableSizes: string[];
  selectedSize: string;
  onSizeChange: (size: string) => void;
}

const SizeSelector: React.FC<SizeSelectorProps> = ({
  availableSizes,
  selectedSize,
  onSizeChange
}) => {
  if (!availableSizes || availableSizes.length === 0) {
    return null;
  }

  return (
    <div className="size-selection-section space-y-1.5">
      <h3 className="size-label text-black font-semibold text-base tracking-tight">
        SIZE: <span>{selectedSize}</span>
      </h3>
      <div className="size-options flex gap-4">
        {availableSizes.map((size) => (
          <button
            key={size}
            className={`size-option-btn py-1.5 px-6 font-bold text-lg tracking-tight w-22 text-center transition-all duration-200 hover:scale-105 ${
              selectedSize === size ? "selected bg-black text-white" : "bg-gray-200 text-black hover:bg-gray-300"
            }`}
            onClick={() => onSizeChange(size)}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SizeSelector;