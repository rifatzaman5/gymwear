"use client";
import React, { useState } from "react";

interface ProductHighlightProps {
  productName: string;
}

const ProductHighlight: React.FC<ProductHighlightProps> = ({

}) => {
  const [accordionOpen, setAccordionOpen] = useState<{ [key: string]: boolean }>({});

  const toggleAccordion = (section: string) => {
    setAccordionOpen((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <div className="mt-6 pt-6 border-t border-gray-200">
      <header className="flex justify-between items-center mb-6">
        <h2 className="product-highlight__title text-black text-xl">Product Highlight</h2>
      </header>

      <div className="space-y-8">
       

        {/* Accordions */}
        <div className="space-y-0">
          {/* Purpose */}
          <article className="product-highlight__accordion-item border-b border-gray-200" id="purpose">
            <button
              className="product-highlight__accordion-button w-full flex justify-between items-center py-4 text-left hover:bg-gray-50 transition-colors"
              onClick={() => toggleAccordion("purpose")}
            >
              <h3 className="product-highlight__section-title text-black text-base font-medium">Purpose</h3>
              <i
                className={`fas transition-transform duration-300 text-gray-700 ${
                  accordionOpen.purpose ? "fa-chevron-up" : "fa-chevron-down"
                }`}
              ></i>
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                accordionOpen.purpose ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="pb-4 text-gray-700 px-2">
                <p>
                  Designed for active individuals who demand both performance and style. This premium product
                  offers superior comfort and enhanced functionality for all-day wear during
                  workouts, daily activities, or professional settings.
                </p>
              </div>
            </div>
          </article>

          {/* Features & Fit */}
          <article className="product-highlight__accordion-item border-b border-gray-200" id="features">
            <button
              className="product-highlight__accordion-button w-full flex justify-between items-center py-4 text-left hover:bg-gray-50 transition-colors"
              onClick={() => toggleAccordion("features")}
            >
              <h3 className="product-highlight__section-title text-black text-base font-medium">Features & Fit</h3>
              <i
                className={`fas transition-transform duration-300 text-gray-700 ${
                  accordionOpen.features ? "fa-chevron-up" : "fa-chevron-down"
                }`}
              ></i>
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                accordionOpen.features ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="pb-4 text-gray-700 px-2">
                <ul className="space-y-2">
                  <li>• Premium quality construction for durability</li>
                  <li>• Enhanced comfort design</li>
                  <li>• Moisture-wicking properties</li>
                  <li>• Available in multiple sizes for perfect fit</li>
                  <li>• Professional athletic design</li>
                </ul>
              </div>
            </div>
          </article>

          {/* Materials & Care */}
          <article className="product-highlight__accordion-item border-b border-gray-200" id="materials">
            <button
              className="product-highlight__accordion-button w-full flex justify-between items-center py-4 text-left hover:bg-gray-50 transition-colors"
              onClick={() => toggleAccordion("materials")}
            >
              <h3 className="product-highlight__section-title text-black text-base font-medium">Materials & Care</h3>
              <i
                className={`fas transition-transform duration-300 text-gray-700 ${
                  accordionOpen.materials ? "fa-chevron-up" : "fa-chevron-down"
                }`}
              ></i>
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                accordionOpen.materials ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="pb-4 text-gray-700 px-2">
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold">Materials:</h4>
                    <p>Premium blend of high-performance synthetic materials</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Care Instructions:</h4>
                    <p>Machine wash cold, tumble dry low, do not bleach</p>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Reviews */}
          <article className="product-highlight__accordion-item border-b border-gray-200" id="reviews">
            <button
              className="product-highlight__accordion-button w-full flex justify-between items-center py-4 text-left hover:bg-gray-50 transition-colors"
              onClick={() => toggleAccordion("reviews")}
            >
              <div className="flex items-center justify-between w-full">
                <h3 className="product-highlight__section-title text-black text-base font-medium">Reviews</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1" aria-label="5 out of 5 stars">
                    <i className="fas fa-star text-yellow-400 text-sm"></i>
                    <i className="fas fa-star text-yellow-400 text-sm"></i>
                    <i className="fas fa-star text-yellow-400 text-sm"></i>
                    <i className="fas fa-star text-yellow-400 text-sm"></i>
                    <i className="fas fa-star text-yellow-400 text-sm"></i>
                  </div>
                  <i
                    className={`fas transition-transform duration-300 text-gray-700 ${
                      accordionOpen.reviews ? "fa-chevron-up" : "fa-chevron-down"
                    }`}
                  ></i>
                </div>
              </div>
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                accordionOpen.reviews ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="pb-4 text-gray-700 space-y-4 px-2">
                <div className="border-l-4 border-green-400 pl-4">
                  <p className="font-medium">&quot;Incredibly comfortable and durable&quot;</p>
                  <p className="text-sm text-gray-600">- Sarah M. ⭐⭐⭐⭐⭐</p>
                </div>
                <div className="border-l-4 border-green-400 pl-4">
                  <p className="font-medium">&quot;Perfect fit and great quality materials&quot;</p>
                  <p className="text-sm text-gray-600">- Mike R. ⭐⭐⭐⭐⭐</p>
                </div>
                <div className="text-center pt-2">
                  <button className="text-blue-600 hover:text-blue-800 font-medium">
                    View All Reviews →
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};

export default ProductHighlight;