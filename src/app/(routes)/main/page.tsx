"use client";

import React from "react";
import HeroCarousel from "./main/HeroCarousel";
import PopularCatgories from "./main/PopularCatgories";
import WhyChooseUs from "./main/WhyChooseUs";
import TheBest from "./main/TheBest";
import BlogsSection from "./main/BlogsSection";
import Collection from "@/app/(routes)/main/main/Collection";
import TopPick from "@/app/(routes)/main/main/TopPick";

const RoutesPage = () => {
  return (
    <main className="pt-20">
      <HeroCarousel />
      <PopularCatgories />
      <WhyChooseUs/>
      <TheBest />
      <Collection />
      <TopPick/>
      <BlogsSection />
    </main>
  );
};

export default RoutesPage;