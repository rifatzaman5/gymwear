"use client";
import React, { Suspense } from "react";
import HeroCarousel from "../main/components/HeroCarousel";
import AllCategories from "./components/AllCategories";
import ProductsContent from "./components/ProductsContent";
import Collection from "../main/components/Collection";
import CartDebug from "./components/CartDebug";

export default function ProductsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Carousel */}
      <HeroCarousel />
      
      {/* All Categories */}
      <AllCategories />
      
      {/* Products Content */}
      <Suspense fallback={
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-600"></div>
        </div>
      }>
        <ProductsContent />
      </Suspense>
      
      {/* Collection */}
      <Collection />
      <br />
      
      {/* Temporary Debug Panel - Remove after testing */}
      <CartDebug />
    </div>
  );
}