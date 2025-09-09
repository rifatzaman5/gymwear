"use client";
import React, { useState, useEffect, useCallback } from "react";
import "@fortawesome/fontawesome-free/css/all.css";
import { productService, type ProductUI } from "../../admin/products/services/productService";
import { useParams } from "next/navigation";
import ProductImageGallery from "../components/ProductImageGallery";
import ProductInfo from "../components/ProductInfo";
import ProductHighlight from "../components/ProductHighlight";
import RecommendedProducts from "../components/RecommendedProducts";
import { ColorOption } from "../components/ColorSelector";
import Link from "next/link";
const ProductDetail: React.FC = () => {
  const params = useParams();
  const productId = params.id as string;

  // Product data state
  const [product, setProduct] = useState<ProductUI | null>(null);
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
        
        const productData = await productService.getProductById(productId);
        setProduct(productData);

        // Set up gallery images - prioritize colorMedia if available
        let images = [];
        
        // If product has colorMedia, use the first available color's images
        if (productData.colorMedia && Object.keys(productData.colorMedia).length > 0) {
          const firstColor = Object.keys(productData.colorMedia)[0];
          const colorData = productData.colorMedia[firstColor];
          
          if (colorData.thumbnailUrl) {
            images.push(productData.colorMedia[firstColor].thumbnailUrl);
          }
          if (colorData.bannerUrls && colorData.bannerUrls.length > 0) {
            images.push(...colorData.bannerUrls);
          }
        }
        
        // Fallback to root level images if no colorMedia images
        if (images.length === 0) {
          if (productData.thumbnailUrl) images.push(productData.thumbnailUrl);
          if (productData.bannerUrls && productData.bannerUrls.length > 0) {
            images.push(...productData.bannerUrls);
          }
        }
        
        // Final fallback to default images
        if (images.length === 0) {
          images.push("/images/gym-2.svg", "/images/gym-3.svg", "/images/gym-4.svg", "/images/gym-5.svg");
        }
        
        // Convert relative paths to absolute URLs
        images = images.filter(img => img !== undefined && img !== null).map(img => {
          if (img.startsWith('http')) return img;
          if (img.startsWith('/uploads/')) {
            return `${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000'}${img}`;
          }
          return img.startsWith('/') ? img : `/${img}`;
        });
        
        setGalleryImages(images);

        // Set up variants if available
        if (productData.variants && productData.variants.length > 0) {
          // Extract unique colors and sizes from variants
          const colors = [...new Set(productData.variants.map(v => v.color))];
          const sizes = [...new Set(productData.variants.map(v => v.size))];
          
          // Create color options using colorMedia if available
          const colorOpts: ColorOption[] = colors.map(color => {
            let colorImage = "/images/gym-2.svg"; // fallback
            
            // Try to get image from colorMedia
            if (productData.colorMedia && productData.colorMedia[color]) {
              const colorData = productData.colorMedia[color];
              if (colorData.thumbnailUrl) {
                colorImage = colorData.thumbnailUrl.startsWith('/uploads/') 
                  ? `${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000'}${colorData.thumbnailUrl}`
                  : colorData.thumbnailUrl;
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
          if (productData.colorMedia && Object.keys(productData.colorMedia).length > 0) {
            const colors = Object.keys(productData.colorMedia);
            const colorOpts: ColorOption[] = colors.map(color => {
              const colorData = productData.colorMedia![color];
              let colorImage = "/images/gym-2.svg";
              
              if (colorData.thumbnailUrl) {
                colorImage = colorData.thumbnailUrl.startsWith('/uploads/')
                  ? `${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000'}${colorData.thumbnailUrl}`
                  : colorData.thumbnailUrl;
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
          const thumbnailUrl = colorMedia.thumbnailUrl.startsWith('/uploads/')
            ? `${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000'}${colorMedia.thumbnailUrl}`
            : colorMedia.thumbnailUrl;
          newImages.push(thumbnailUrl);
        }
        
        if (colorMedia.bannerUrls && colorMedia.bannerUrls.length > 0) {
          const bannerUrls = colorMedia.bannerUrls.map(url => 
            url.startsWith('/uploads/')
              ? `${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000'}${url}`
              : url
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

  const handleAddToCart = useCallback(async () => {
    console.log(`Added to cart: ${product?.name}, Color: ${selectedColor}, Size: ${selectedSize}, Quantity: ${quantity}`);
    // Add your cart logic here
  }, [product?.name, selectedColor, selectedSize, quantity]);

  // Helper function to get current variant price
  const getCurrentPrice = () => {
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
  };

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
              />
              
              <ProductHighlight 
                productName={product.name}
              />
            </div>
            {/* End right column */}
          </div>
        </div>
      </section>

      <RecommendedProducts />
    </main>
  );
};

export default ProductDetail;