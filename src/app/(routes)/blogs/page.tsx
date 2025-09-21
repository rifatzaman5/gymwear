"use client";

import React from "react";
import {
  HeroSection,
  FeaturedStories,
  TrainingGuides,
  NutritionHub,
  GearReviews,
  Newsletter,
  StatsSection,
  LatestArticles,
} from "./components";

const Blogs: React.FC = () => {
  return (
    <main className="pt-14">
      <HeroSection />
      <FeaturedStories />
      <TrainingGuides />
      <NutritionHub />
      <GearReviews />
      <Newsletter />
      <StatsSection />
      <LatestArticles />
    </main>
  );
};

export default Blogs;