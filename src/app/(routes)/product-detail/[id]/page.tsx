"use client";
import React, { useState, useEffect, useCallback } from "react";
import "@fortawesome/fontawesome-free/css/all.css";
import { productDetailService } from "../services/productDetailService";
import { transformProductForUI, type ProductForUI } from "../types/product";
import { useParams } from "next/navigation";
import ProductImageGallery from "../components/ProductImageGallery";
import ProductInfo from "../components/ProductInfo";
import ProductHighlight from "../components/ProductHighlight";
import RecommendedProductsNew from "../components/RecommendedProductsNew";
import { ColorOption } from "../components/ColorSelector";
import Link from "next/link";
import { addToCart, type AddToCartParams } from "../../../../helper/cartHelper";
import { toast } from "../../../../helper/toastHelper";
const ProductDetail: React.FC = () => {
  const params = useParams();
  const productId = params.id as string;

  // Product data state
  const [product, setProduct] = useState<ProductForUI | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Product interaction state
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [colorOptions, setColorOptions] = useState<ColorOption[]>([]);
  const [availableSizes, setAvailableSizes] = useState<string[]>([]);

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) return;

      try {
        setLoading(true);
        setError(null);
        
        const productData = await productDetailService.getProductDetail(productId);
        const transformedProduct = transformProductForUI(productData);
        setProduct(transformedProduct);

        // Set up gallery images - prioritize colorMedia if available
        let images = [];
        
        // If product has colorMedia, use the first available color's images
        if (transformedProduct.colorMedia && Object.keys(transformedProduct.colorMedia).length > 0) {
          const firstColor = Object.keys(transformedProduct.colorMedia)[0];
          const colorData = transformedProduct.colorMedia[firstColor];
          
          if (colorData.thumbnailUrl) {
            images.push(transformedProduct.colorMedia[firstColor].thumbnailUrl);
          }
          if (colorData.bannerUrls && colorData.bannerUrls.length > 0) {
            images.push(...colorData.bannerUrls);
          }
        }
        
        // Fallback to root level images if no colorMedia images
        if (images.length === 0) {
          if (transformedProduct.thumbnailUrl) images.push(transformedProduct.thumbnailUrl);
          if (transformedProduct.bannerUrls && transformedProduct.bannerUrls.length > 0) {
            images.push(...transformedProduct.bannerUrls);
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

        // Set up variants if available
        if (transformedProduct.variants && transformedProduct.variants.length > 0) {
          // Extract unique colors and sizes from variants
          const colors = [...new Set(transformedProduct.variants.map(v => v.color))];
          const sizes = [...new Set(transformedProduct.variants.map(v => v.size))];
          
          // Create color options using colorMedia if available
          const colorOpts: ColorOption[] = colors.map(color => {
            let colorImage = "/images/gym-2.svg"; // fallback
            
            // Try to get image from colorMedia
            if (transformedProduct.colorMedia && transformedProduct.colorMedia[color]) {
              const colorData = transformedProduct.colorMedia[color];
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
          setSelectedSize(sizes[0] || "");
        } else {
          // Single product without variants - check if there's still colorMedia
          if (transformedProduct.colorMedia && Object.keys(transformedProduct.colorMedia).length > 0) {
            const colors = Object.keys(transformedProduct.colorMedia);
            const colorOpts: ColorOption[] = colors.map(color => {
              const colorData = transformedProduct.colorMedia![color];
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
          setSelectedSize("S");
        }

      } catch (err) {
        console.error('Failed to fetch product:', err);
        setError('Failed to load product details');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  // Handlers
  const handleColorChange = useCallback((color: ColorOption) => {
    setSelectedColor(color.name);
    
    // Update gallery images based on selected color
    if (product?.colorMedia) {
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
    }
  }, [product]);

  const handleSizeChange = useCallback((size: string) => {
    setSelectedSize(size);
  }, []);

  const handleQuantityChange = useCallback((newQuantity: number) => {
    setQuantity(newQuantity);
  }, []);

  // Helper function to get current variant price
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

  // Helper function to get available sizes for selected color
  const getAvailableSizesForColor = () => {
    if (!product?.variants || !selectedColor) return availableSizes;
    
    return product.variants
      .filter(v => v.color.toLowerCase() === selectedColor.toLowerCase())
      .map(v => v.size);
  };

  if (loading) {
    return (
      <main className="pt-24">
        <div className="flex items-center justify-center py-20">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
            <span className="text-gray-600">Loading product details...</span>
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="pt-24">
        <div className="text-center py-20">
          <div className="text-red-500 mb-2">Error loading product</div>
          <div className="text-gray-500 text-sm">{error}</div>
          <Link href="/" className="mt-4 inline-block px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800">
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  const { price, discountedPrice } = getCurrentPrice();

  return (
    <main className="pt-24">
      {/* Combined layout */}
      <section className="bg-white px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20">
        <div className="mx-auto">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 flex flex-col gap-12">
            <ProductImageGallery 
              images={galleryImages}
              productName={product.name}
            />

            <div className="lg:col-span-6 space-y-10">
              <ProductInfo
                product={product}
                colorOptions={colorOptions}
                selectedColor={selectedColor}
                selectedSize={selectedSize}
                availableSizes={getAvailableSizesForColor()}
                quantity={quantity}
                price={price}
                discountedPrice={discountedPrice}
                onColorChange={handleColorChange}
                onSizeChange={handleSizeChange}
                onQuantityChange={handleQuantityChange}
                onAddToCart={handleAddToCart}
                isValidSelection={isVariantSelectionValid()}
                hasVariants={!!(product.variants && product.variants.length > 0)}
                hasColorMedia={!!(product.colorMedia && Object.keys(product.colorMedia).length > 0)}
              />
              
              <ProductHighlight 
                productName={product.name}
              />
            </div>
            {/* End right column */}
          </div>
        </div>
      </section>

      <RecommendedProductsNew 
        currentProductId={product?._id}
        currentCategory={product?.category}
      />
    </main>
  );
};

export default ProductDetail;