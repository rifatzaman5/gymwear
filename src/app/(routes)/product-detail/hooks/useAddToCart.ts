import { useCallback } from 'react';
import { type ProductForUI } from '../types/product';
import { addToCart, type AddToCartParams } from '../../../../helper/cartHelper';
import { toast } from '../../../../helper/toastHelper';

interface UseAddToCartProps {
  product: ProductForUI | null;
  selectedColor: string;
  selectedSize: string;
  quantity: number;
  getCurrentPrice: () => { price: number; discountedPrice: number | null };
  isVariantSelectionValid: () => boolean;
}

export const useAddToCart = ({
  product,
  selectedColor,
  selectedSize,
  quantity,
  getCurrentPrice,
  isVariantSelectionValid
}: UseAddToCartProps) => {

  const handleAddToCart = useCallback(async () => {
    if (!product) {
      console.error('No product data available');
      return;
    }

    // Validate variant selection for variant products
    if (!isVariantSelectionValid()) {
      const missingSelections = [];
      if (product.variants && product.variants.length > 0) {
        if (!selectedColor) missingSelections.push('color');
        if (!selectedSize) missingSelections.push('size');
      } else if (product.colorMedia && Object.keys(product.colorMedia).length > 0) {
        if (!selectedColor) missingSelections.push('color');
      }

      const message = `Please select ${missingSelections.join(' and ')} before adding to cart`;
      console.warn(message);
      toast.error(message, {
        duration: 4000,
        position: 'top-center',
      });
      return;
    }

    console.log(`Adding to cart: ${product.name}, Color: ${selectedColor}, Size: ${selectedSize}, Quantity: ${quantity}`);

    try {
      const { price: currentPrice, discountedPrice } = getCurrentPrice();

      // Additional size validation for variant products before stock check
      if (product.variants && product.variants.length > 0 && !selectedSize) {
        toast.error('Please select size first', {
          duration: 4000,
          position: 'top-center',
        });
        return;
      }

      // Get the current variant stock if applicable
      let currentStock = product.stock;
      let currentVariant = null;

      if (product.variants && product.variants.length > 0 && selectedColor && selectedSize) {
        currentVariant = product.variants.find(v =>
          v.color.toLowerCase() === selectedColor.toLowerCase() &&
          v.size.toLowerCase() === selectedSize.toLowerCase()
        );
        if (currentVariant) {
          currentStock = currentVariant.stock || 0;
        }
      }

      // Check stock availability
      if (currentStock < quantity) {
        toast.error(`Sorry, only ${currentStock} items available in stock`, {
          duration: 4000,
          position: 'top-center',
        });
        return;
      }

      // Get thumbnail URL for cart display
      let thumbnailUrl = product.thumbnailUrl;
      if (product.colorMedia && selectedColor) {
        const colorKey = Object.keys(product.colorMedia).find(
          key => key.toLowerCase() === selectedColor.toLowerCase()
        );
        if (colorKey && product.colorMedia[colorKey]?.thumbnailUrl) {
          thumbnailUrl = product.colorMedia[colorKey].thumbnailUrl;
        }
      }

      // Prepare variant data - store variantId for unique identification
      const variantData: {
        variantId?: string;
        variantSku?: string;
        originalVariantStock?: number;
      } = {};

      // For variant products, include the unique variantId
      if (currentVariant && currentVariant.variantId) {
        variantData.variantId = currentVariant.variantId;
        if (currentVariant.sku) variantData.variantSku = currentVariant.sku;
        if (currentVariant.stock !== undefined) variantData.originalVariantStock = currentVariant.stock;
      }

      const cartParams: AddToCartParams = {
        productId: product._id,
        productName: product.name,
        price: currentPrice,
        discountedPrice: discountedPrice || undefined,
        quantity: quantity,
        variant: variantData,
        thumbnailUrl: thumbnailUrl,
        stock: currentStock,
      };

      console.log('🛒 Cart params being sent:', cartParams);
      await addToCart(cartParams);
    } catch (error) {
      console.error('Error adding product to cart:', error);
    }
  }, [product, selectedColor, selectedSize, quantity, getCurrentPrice, isVariantSelectionValid]);

  return {
    handleAddToCart
  };
};