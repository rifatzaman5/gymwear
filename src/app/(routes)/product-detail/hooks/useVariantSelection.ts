import { useState, useEffect, useCallback } from 'react';
import { type ProductForUI } from '../types/product';
import { ColorOption } from '../components/ColorSelector';
import { productDetailService } from '../services/productDetailService';

export const useVariantSelection = (product: ProductForUI | null) => {
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [colorOptions, setColorOptions] = useState<ColorOption[]>([]);
  const [availableSizes, setAvailableSizes] = useState<string[]>([]);

  useEffect(() => {
    if (!product) return;

    // Set up variants if available
    if (product.variants && product.variants.length > 0) {
      // Extract unique colors and sizes from variants
      const colors = [...new Set(product.variants.map(v => v.color))];
      const sizes = [...new Set(product.variants.map(v => v.size))];

      // Create color options using colorMedia if available
      const colorOpts: ColorOption[] = colors.map(color => {
        let colorImage = "/images/gym-2.svg"; // fallback

        // Try to get image from colorMedia
        if (product.colorMedia && product.colorMedia[color]) {
          const colorData = product.colorMedia[color];
          if (colorData.thumbnailUrl) {
            colorImage = productDetailService.getImageUrl(colorData.thumbnailUrl);
          }
        }

        return {
          name: color.toUpperCase(),
          image: colorImage,
          value: color.toLowerCase().replace(/\s+/g, '-')
        };
      });

      setColorOptions(colorOpts);
      setAvailableSizes(sizes);
      setSelectedColor(colors[0]?.toUpperCase() || "");
      setSelectedSize(sizes[0] || ""); // Select first size by default
    } else {
      // Single product without variants - check if there's still colorMedia
      if (product.colorMedia && Object.keys(product.colorMedia).length > 0) {
        const colors = Object.keys(product.colorMedia);
        const colorOpts: ColorOption[] = colors.map(color => {
          const colorData = product.colorMedia![color];
          let colorImage = "/images/gym-2.svg";

          if (colorData.thumbnailUrl) {
            colorImage = productDetailService.getImageUrl(colorData.thumbnailUrl);
          }

          return {
            name: color.toUpperCase(),
            image: colorImage,
            value: color.toLowerCase().replace(/\s+/g, '-')
          };
        });

        setColorOptions(colorOpts);
        setSelectedColor(colors[0]?.toUpperCase() || "");
      }

      setAvailableSizes(["S", "M", "L"]);
      setSelectedSize("S"); // Select first size by default
    }
  }, [product]);

  const handleColorChange = useCallback((color: ColorOption) => {
    setSelectedColor(color.name);

    // Auto-select first available size for the selected color
    if (product?.variants && product.variants.length > 0) {
      const sizesForColor = product.variants
        .filter(v => v.color.toLowerCase() === color.name.toLowerCase())
        .map(v => v.size);

      if (sizesForColor.length > 0) {
        setSelectedSize(sizesForColor[0]);
      }
    }
  }, [product]);

  const handleSizeChange = useCallback((size: string) => {
    setSelectedSize(size);
  }, []);

  const handleQuantityChange = useCallback((newQuantity: number) => {
    setQuantity(newQuantity);
  }, []);

  // Get current variant price
  const getCurrentPrice = useCallback(() => {
    if (!product) return { price: 0, discountedPrice: null };

    if (product.variants && product.variants.length > 0 && selectedColor && selectedSize) {
      const currentVariant = product.variants.find(v =>
        v.color.toLowerCase() === selectedColor.toLowerCase() &&
        v.size.toLowerCase() === selectedSize.toLowerCase()
      );
      if (currentVariant) {
        return {
          price: currentVariant.price,
          discountedPrice: currentVariant.discountedPrice || null
        };
      }
    }

    return {
      price: product.price,
      discountedPrice: product.discountedPrice || null
    };
  }, [product, selectedColor, selectedSize]);

  // Validation for variant products
  const isVariantSelectionValid = useCallback((): boolean => {
    if (!product) return false;

    // If product has variants, both color and size must be selected
    if (product.variants && product.variants.length > 0) {
      return Boolean(selectedColor) && Boolean(selectedSize);
    }

    // If product has colorMedia but no variants, color must be selected
    if (product.colorMedia && Object.keys(product.colorMedia).length > 0 && !product.variants?.length) {
      return Boolean(selectedColor);
    }

    // For simple products without variants or colorMedia, no validation needed
    return true;
  }, [product, selectedColor, selectedSize]);

  // Helper function to get available sizes for selected color
  const getAvailableSizesForColor = () => {
    if (!product?.variants || !selectedColor) return availableSizes;

    return product.variants
      .filter(v => v.color.toLowerCase() === selectedColor.toLowerCase())
      .map(v => v.size);
  };

  return {
    selectedColor,
    selectedSize,
    quantity,
    colorOptions,
    availableSizes: getAvailableSizesForColor(),
    handleColorChange,
    handleSizeChange,
    handleQuantityChange,
    getCurrentPrice,
    isVariantSelectionValid
  };
};