"use client";
import React from "react";
import "@fortawesome/fontawesome-free/css/all.css";
import { useParams } from "next/navigation";
import ProductImageGallery from "../components/ProductImageGallery";
import ProductInfo from "../components/ProductInfo";
import ProductHighlight from "../components/ProductHighlight";
import RecommendedProductsNew from "../components/RecommendedProductsNew";
import { ColorOption } from "../components/ColorSelector";
import Link from "next/link";
import {
  useProductData,
  useVariantSelection,
  useGalleryImages,
  useAddToCart
} from "../hooks";
const ProductDetail: React.FC = () => {
  const params = useParams();
  const productId = params.id as string;

  // Use custom hooks
  const { product, loading, error } = useProductData(productId);

  const {
    selectedColor,
    selectedSize,
    quantity,
    colorOptions,
    availableSizes,
    handleColorChange: onColorChange,
    handleSizeChange,
    handleQuantityChange,
    getCurrentPrice,
    isVariantSelectionValid
  } = useVariantSelection(product);

  const { galleryImages, updateGalleryForColor } = useGalleryImages(product, selectedColor);

  const { handleAddToCart } = useAddToCart({
    product,
    selectedColor,
    selectedSize,
    quantity,
    getCurrentPrice,
    isVariantSelectionValid
  });


  // Handle color change with gallery update
  const handleColorChange = (color: ColorOption) => {
    onColorChange(color);
    updateGalleryForColor(color);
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
                availableSizes={availableSizes}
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