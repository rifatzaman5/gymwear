import { useState, useEffect, useCallback } from 'react';
import { type ProductForUI } from '../types/product';
import { ColorOption } from '../components/ColorSelector';
import { productDetailService } from '../services/productDetailService';

export const useGalleryImages = (product: ProductForUI | null, selectedColor: string) => {
  const [galleryImages, setGalleryImages] = useState<string[]>([]);

  // Set up initial gallery images
  useEffect(() => {
    if (!product) return;

    let images = [];

    // If product has colorMedia, use the first available color's images
    if (product.colorMedia && Object.keys(product.colorMedia).length > 0) {
      const firstColor = Object.keys(product.colorMedia)[0];
      const colorData = product.colorMedia[firstColor];

      if (colorData.thumbnailUrl) {
        images.push(product.colorMedia[firstColor].thumbnailUrl);
      }
      if (colorData.bannerUrls && colorData.bannerUrls.length > 0) {
        images.push(...colorData.bannerUrls);
      }
    }

    // Fallback to root level images if no colorMedia images
    if (images.length === 0) {
      if (product.thumbnailUrl) images.push(product.thumbnailUrl);
      if (product.bannerUrls && product.bannerUrls.length > 0) {
        images.push(...product.bannerUrls);
      }
    }

    // Final fallback to default images
    if (images.length === 0) {
      images.push("/images/gym-2.svg", "/images/gym-3.svg", "/images/gym-4.svg", "/images/gym-5.svg");
    }

    // Convert relative paths to absolute URLs using service helper
    images = images.filter(img => img !== undefined && img !== null).map(img =>
      productDetailService.getImageUrl(img)
    );

    setGalleryImages(images);
  }, [product]);

  // Update gallery images when color changes
  const updateGalleryForColor = useCallback((color: ColorOption) => {
    if (!product?.colorMedia) return;

    // Find the color key that matches (case-insensitive)
    const colorKey = Object.keys(product.colorMedia).find(
      key => key.toLowerCase() === color.name.toLowerCase()
    );

    if (colorKey && product.colorMedia[colorKey]) {
      const colorMedia = product.colorMedia[colorKey];
      const newImages = [];

      if (colorMedia.thumbnailUrl) {
        newImages.push(productDetailService.getImageUrl(colorMedia.thumbnailUrl));
      }

      if (colorMedia.bannerUrls && colorMedia.bannerUrls.length > 0) {
        const bannerUrls = colorMedia.bannerUrls.map(url =>
          productDetailService.getImageUrl(url)
        );
        newImages.push(...bannerUrls);
      }

      if (newImages.length > 0) {
        setGalleryImages(newImages);
      }
    }
  }, [product]);

  return {
    galleryImages,
    updateGalleryForColor
  };
};