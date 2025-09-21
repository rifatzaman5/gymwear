"use client";

import React from "react";
import Image from "next/image";

const HeroSection: React.FC = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden text-white">
      <div className="absolute inset-0">
        <Image
          src="/images/hero.svg"
          alt="Fitness Hero"
          fill
          className="object-cover"
          priority
        />
        <div className="gym-blog-hero-overlay absolute inset-0"></div>
      </div>

      <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
        <h1 className="font-montserrat font-black text-4xl sm:text-5xl lg:text-7xl uppercase tracking-wider mb-6 gym-blog-text-shadow">
          OUR COMMUNITY
        </h1>
        <p className="text-xl sm:text-2xl lg:text-3xl font-light mb-8 text-gray-200 max-w-2xl mx-auto">
          Join thousands of fitness enthusiasts sharing their journey, tips,
          and transformations
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="#featured"
            className="gym-blog-custom-gradient-green text-black font-bold px-8 py-4 rounded-full text-lg hover:scale-105 transition-all duration-300"
          >
            Explore Stories
          </a>
          <a
            href="#guides"
            className="gym-blog-glass-effect text-white font-semibold px-8 py-4 rounded-full text-lg hover:scale-105 transition-all duration-300"
          >
            Training Guides
          </a>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 animate-bounce">
        <i className="fas fa-chevron-down text-2xl gym-blog-custom-text-green"></i>
      </div>
    </section>
  );
};

export default HeroSection;