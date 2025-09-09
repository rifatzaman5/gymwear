"use client";
import React, { useState } from "react";
import Image from "next/image";

interface ProductImageGalleryProps {
  images: string[];
  productName: string;
}

const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({
  images,
  productName
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHover, setIsHover] = useState(false);
  const [bgPos, setBgPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const zoom = 2; // 2x zoom on hover

  // Carousel helpers
  const prevImage = () => setActiveIndex((i) => (i - 1 + images.length) % images.length);
  const nextImage = () => setActiveIndex((i) => (i + 1) % images.length);
  
  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setBgPos({ x, y });
  };

  if (!images || images.length === 0) {
    return (
      <div className="lg:col-span-6 lg:sticky lg:top-24 h-fit">
        <div className="space-y-4">
          <div className="relative w-full h-64 sm:h-72 lg:h-80 overflow-hidden rounded-lg bg-gray-100 flex items-center justify-center">
            <span className="text-gray-500">No images available</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:col-span-6 lg:sticky lg:top-24 h-fit">
      <div className="space-y-4">
        {/* Main viewer */}
        <div
          className="relative w-full h-64 sm:h-72 lg:h-80 overflow-hidden rounded-lg bg-gray-50 group"
          onMouseEnter={() => setIsHover(true)}
          onMouseLeave={() => setIsHover(false)}
          onMouseMove={handleMove}
        >
          <Image
            src={images[activeIndex]}
            alt={`${productName} - Image ${activeIndex + 1}`}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03] cursor-zoom-in"
            priority
          />

          {/* Hover zoom overlay (desktop) */}
          {isHover && (
            <div
              className="absolute inset-0 hidden lg:block pointer-events-none rounded-lg"
              style={{
                backgroundImage: `url(${images[activeIndex]})`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: `${bgPos.x}% ${bgPos.y}%`,
                backgroundSize: `${zoom * 100}%`,
                boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)",
              }}
            />
          )}

          {/* Navigation buttons */}
          {images.length > 1 && (
            <>
              <button
                aria-label="Previous image"
                onClick={prevImage}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white p-2 rounded-full shadow transition"
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              <button
                aria-label="Next image"
                onClick={nextImage}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white p-2 rounded-full shadow transition"
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="grid grid-cols-4 gap-3">
            {images.map((src, idx) => (
              <button
                key={src + idx}
                onClick={() => setActiveIndex(idx)}
                className={`relative w-full h-16 sm:h-20 rounded-md overflow-hidden border transition ${
                  activeIndex === idx ? "border-black" : "border-transparent hover:border-gray-300"
                }`}
                aria-label={`Select image ${idx + 1}`}
              >
                <Image
                  src={src}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  fill
                  sizes="25vw"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductImageGallery;