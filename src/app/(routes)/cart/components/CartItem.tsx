import Image from "next/image";
import Link from "next/link";
import { CartItemResponse } from "../services/cartService";
import { useState } from "react";

interface CartItemProps {
  item: CartItemResponse;
  onUpdateQuantity: (itemId: string, newQuantity: number) => void;
  onRemove: (itemId: string) => void;
  getImageUrl: (imagePath?: string) => string;
}

export const CartItem = ({ item, onUpdateQuantity, onRemove, getImageUrl }: CartItemProps) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const handleQuantityChange = async (change: number) => {
    const newQuantity = item.quantity + change;
    if (newQuantity < 1) return;
    
    setIsUpdating(true);
    await onUpdateQuantity(item._id, newQuantity);
    setIsUpdating(false);
  };

  const handleRemove = async () => {
    setIsRemoving(true);
    await onRemove(item._id);
    setIsRemoving(false);
  };

  const itemPrice = item.variant?.price || item.productId.discountedPrice || item.productId.price;
  const totalPrice = itemPrice * item.quantity;

  return (
    <article className="gym-cart-card">
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-start">
        <div className="flex gap-3 sm:gap-4 flex-1">
          <div className="flex-shrink-0">
            <Link href={`/product-detail/${item.productId._id}`} className="block">
              <Image 
                src={getImageUrl(item.productId.thumbnailUrl)} 
                alt={item.productId.name}
                width={96}
                height={96}
                className="gym-cart-product-image flex-shrink-0"
              />
            </Link>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col gap-2 mb-2">
              <Link href={`/product-detail/${item.productId._id}`} className="gym-cart-product-title text-black hover:underline">
                {item.productId.name}
              </Link>
              <p className="gym-cart-product-size text-black">
                {item.productId.category}
                {item.variant && (
                  <>
                    {item.variant.size && ` • SIZE: ${item.variant.size}`}
                    {item.variant.color && ` • COLOR: ${item.variant.color}`}
                  </>
                )}
              </p>
            </div>
            <div className="gym-cart-product-price">
              {item.productId.discountedPrice && item.productId.discountedPrice !== item.productId.price ? (
                <>
                  <span className="text-green-600 font-semibold">${item.productId.discountedPrice}</span>
                  <span className="text-gray-400 line-through ml-2">${item.productId.price}</span>
                </>
              ) : (
                <span className="font-semibold">${itemPrice}</span>
              )}
              <div className="text-sm text-gray-600 mt-1">
                Total: ${totalPrice.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="gym-cart-quantity-controls">
            <button
              className="gym-cart-quantity-btn decrease-btn"
              onClick={() => handleQuantityChange(-1)}
              disabled={isUpdating || item.quantity <= 1}
              aria-label="Decrease quantity"
              type="button"
            >
              <i className="fas fa-minus"></i>
            </button>
            <span className="gym-cart-quantity-number item-quantity">
              {isUpdating ? "..." : item.quantity}
            </span>
            <button
              className="gym-cart-quantity-btn increase-btn"
              onClick={() => handleQuantityChange(1)}
              disabled={isUpdating || item.quantity >= item.productId.stock}
              aria-label="Increase quantity"
              type="button"
            >
              <i className="fas fa-plus"></i>
            </button>
          </div>
          <button
            className="gym-cart-remove-btn"
            onClick={handleRemove}
            disabled={isRemoving}
            aria-label="Remove item"
            type="button"
          >
            {isRemoving ? (
              <i className="fas fa-spinner fa-spin"></i>
            ) : (
              <i className="fas fa-trash-alt"></i>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};