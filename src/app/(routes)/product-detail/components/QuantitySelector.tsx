"use client";
import React from "react";

interface QuantitySelectorProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  maxQuantity?: number;
}

const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  quantity,
  onQuantityChange,
  maxQuantity = 99
}) => {
  const increaseQuantity = () => {
    if (quantity < maxQuantity) {
      onQuantityChange(quantity + 1);
    }
  };
  
  const decreaseQuantity = () => {
    if (quantity > 1) {
      onQuantityChange(quantity - 1);
    }
  };

  return (
    <div className="quantity-selection-section space-y-1.5">
      <h3 className="quantity-label text-black font-semibold text-base tracking-tight">QUANTITY</h3>
      <div className="quantity-controls flex items-center gap-4">
        <button
          onClick={decreaseQuantity}
          disabled={quantity <= 1}
          className="qty-btn bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed text-black w-10 h-10 rounded-lg flex items-center justify-center font-bold transition-colors"
        >
          -
        </button>
        <span className="quantity-display text-black font-semibold text-lg min-w-[2rem] text-center">
          {quantity}
        </span>
        <button
          onClick={increaseQuantity}
          disabled={quantity >= maxQuantity}
          className="qty-btn bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed text-black w-10 h-10 rounded-lg flex items-center justify-center font-bold transition-colors"
        >
          +
        </button>
      </div>
    </div>
  );
};

export default QuantitySelector;