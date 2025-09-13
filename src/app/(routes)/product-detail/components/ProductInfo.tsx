"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ProductUI } from "../../admin/products/services/productService";
import ColorSelector, { ColorOption } from "./ColorSelector";
import SizeSelector from "./SizeSelector";
import QuantitySelector from "./QuantitySelector";
import { toggleWishlist, isInWishlist } from "../../../../helper/wishlistHelper";

interface ProductInfoProps {
  product: ProductUI;
  colorOptions: ColorOption[];
  selectedColor: string;
  selectedSize: string;
  availableSizes: string[];
  quantity: number;
  price: number;
  discountedPrice: number | null;
  onColorChange: (color: ColorOption) => void;
  onSizeChange: (size: string) => void;
  onQuantityChange: (quantity: number) => void;
  onAddToCart: () => void;
  isValidSelection: boolean;
  hasVariants: boolean;
  hasColorMedia: boolean;
}

const ProductInfo: React.FC<ProductInfoProps> = ({
  product,
  colorOptions,
  selectedColor,
  selectedSize,
  availableSizes,
  quantity,
  price,
  discountedPrice,
  onColorChange,
  onSizeChange,
  onQuantityChange,
  onAddToCart,
  isValidSelection,
  hasVariants,
  hasColorMedia
}) => {
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isInWishlistState, setIsInWishlistState] = useState(false);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);

  // Check wishlist status on component mount
  useEffect(() => {
    setIsInWishlistState(isInWishlist(product.id));

    // Listen for wishlist updates
    const handleWishlistUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<{productId: string, isAdded: boolean}>;
      if (customEvent.detail.productId === product.id) {
        setIsInWishlistState(customEvent.detail.isAdded);
      }
    };

    window.addEventListener('wishlistUpdated', handleWishlistUpdate as EventListener);
    return () => window.removeEventListener('wishlistUpdated', handleWishlistUpdate as EventListener);
  }, [product.id]);

  const handleAddToCart = async () => {
    if (!isValidSelection) {
      return;
    }

    setIsAddingToCart(true);
    await onAddToCart();

    setTimeout(() => {
      setIsAddingToCart(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1000);
  };

  // Get validation message for button
  const getValidationMessage = () => {
    if (hasVariants) {
      if (!selectedColor && !selectedSize) {
        return 'Select color and size';
      }
      if (!selectedColor) {
        return 'Select color';
      }
      if (!selectedSize) {
        return 'Select size';
      }
    } else if (hasColorMedia && !selectedColor) {
      return 'Select color';
    }
    return 'ADD TO CART';
  };

  const handleWishlistToggle = async () => {
    setIsWishlistLoading(true);
    
    try {
      // Get thumbnail URL for wishlist display
      let thumbnailUrl = product.thumbnailUrl;
      if (product.colorMedia && selectedColor) {
        const colorKey = Object.keys(product.colorMedia).find(
          key => key.toLowerCase() === selectedColor.toLowerCase()
        );
        if (colorKey && product.colorMedia[colorKey]?.thumbnailUrl) {
          thumbnailUrl = product.colorMedia[colorKey].thumbnailUrl;
        }
      }

      await toggleWishlist({
        productId: product.id,
        productName: product.name,
        price: price,
        discountedPrice: discountedPrice || undefined,
        thumbnailUrl: thumbnailUrl,
        category: product.category
      });
    } catch (error) {
      console.error('Error toggling wishlist:', error);
    } finally {
      setIsWishlistLoading(false);
    }
  };

  return (
    <div className="lg:col-span-6 space-y-10">
      {/* Product Info */}
      <div className="product-info-container space-y-8">
        {/* Header */}
        <div className="product-header-section space-y-6">
          <div className="product-title-section space-y-4">
            <div className="product-name-brand space-y-1">
              <h1 className="product-name text-black font-bold text-xl uppercase tracking-tight opacity-90">
                {product.name}
              </h1>
              <p className="product-brand text-gray-600 text-sm font-normal">{product.category}</p>
            </div>
            <div className="product-price text-gray-600 font-semibold text-base">
              {discountedPrice ? (
                <>
                  <span className="text-green-600 font-bold">${discountedPrice}</span>
                  <span className="text-gray-400 line-through ml-2">${price}</span>
                </>
              ) : (
                <span>${price}</span>
              )}
            </div>
          </div>

          {/* Actions header */}
          <div className="product-actions-header flex items-center justify-between">
            <div className="product-logo-points flex items-center gap-2">
              <span className="product-logo text-black font-bold text-base tracking-tight">LOGO</span>
              <span className="points-text text-black font-medium text-base tracking-tight">
                EARN <span id="vipPoints">291</span> PACKVIP POINTS
              </span>
            </div>

            <div className="product-rating-actions flex items-center gap-2">
              <div className="rating-display flex items-center gap-1.5">
                <span className="rating-number text-black text-sm">5.0</span>
                <i className="fas fa-star text-yellow-400 text-xs"></i>
              </div>
              <div className="action-icons flex items-center gap-1.5">
                <button 
                  onClick={handleWishlistToggle}
                  disabled={isWishlistLoading}
                  className="action-btn p-2 rounded-full hover:bg-gray-100 transition-colors" 
                  title={isInWishlistState ? "Remove from Wishlist" : "Add to Wishlist"}
                >
                  {isWishlistLoading ? (
                    <i className="fas fa-spinner fa-spin text-black text-lg"></i>
                  ) : (
                    <i className={`${isInWishlistState ? 'fas' : 'far'} fa-heart ${isInWishlistState ? 'text-red-500' : 'text-black'} text-lg`}></i>
                  )}
                </button>
                <button className="action-btn p-2 rounded-full hover:bg-gray-100 transition-colors" title="Download">
                  <i className="fas fa-download text-black text-lg"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Color selection */}
        <ColorSelector 
          colorOptions={colorOptions}
          selectedColor={selectedColor}
          onColorChange={onColorChange}
        />

        {/* Size selection */}
        <SizeSelector 
          availableSizes={availableSizes}
          selectedSize={selectedSize}
          onSizeChange={onSizeChange}
        />

        {/* Quantity */}
        <QuantitySelector 
          quantity={quantity}
          onQuantityChange={onQuantityChange}
          maxQuantity={product.stock}
        />

        {/* Add to cart */}
        <div className="add-to-cart-section">
          <button
            onClick={handleAddToCart}
            disabled={isAddingToCart || !isValidSelection}
            className={`add-to-cart-btn font-semibold text-sm py-3 px-6 rounded-lg w-full shadow-lg transition-all duration-200 transform ${
              isValidSelection && !isAddingToCart
                ? 'text-black bg-green-400 hover:bg-green-500 hover:scale-[1.02] active:scale-[0.98] cursor-pointer'
                : 'text-gray-500 bg-gray-200 cursor-not-allowed'
            }`}
          >
            {isAddingToCart ? (
              <span className="btn-loading">
                <i className="fas fa-spinner fa-spin mr-2"></i>
                ADDING...
              </span>
            ) : (
              <span className="btn-text">{getValidationMessage()}</span>
            )}
          </button>

          {/* Validation message below button */}
          {!isValidSelection && !isAddingToCart && (
            <div className="validation-message mt-2 text-center">
              <p className="text-red-500 text-sm">
                {hasVariants && (!selectedColor || !selectedSize) && (
                  <>
                    <i className="fas fa-exclamation-circle mr-1"></i>
                    {!selectedColor && !selectedSize
                      ? 'Please select both color and size'
                      : !selectedColor
                      ? 'Please select a color'
                      : 'Please select a size'}
                  </>
                )}
                {!hasVariants && hasColorMedia && !selectedColor && (
                  <>
                    <i className="fas fa-exclamation-circle mr-1"></i>
                    Please select a color
                  </>
                )}
              </p>
            </div>
          )}
        </div>

        {/* Success message */}
        {showSuccess && (
          <div className="success-message bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
            <div className="flex items-center">
              <i className="fas fa-check-circle mr-2"></i>
              <span>Product added to cart successfully!</span>
              <Link href="/cart" className="ml-3 underline font-semibold">
                View Cart
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductInfo;