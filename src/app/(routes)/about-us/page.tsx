"use client";

import React, { useState, useEffect, useRef } from 'react';

const AboutUsComponent: React.FC = () => {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const totalSlides = 5;

  // Carousel navigation functions
  const scrollToSlide = (slideIndex: number) => {
    if (carouselRef.current) {
      const cardWidth = 320; // Width of each card including gap
      carouselRef.current.scrollTo({
        left: cardWidth * slideIndex,
        behavior: 'smooth'
      });
      setCurrentSlide(slideIndex);
    }
  };

  const nextSlide = () => {
    const newSlide = (currentSlide + 1) % totalSlides;
    scrollToSlide(newSlide);
  };

  const prevSlide = () => {
    const newSlide = (currentSlide - 1 + totalSlides) % totalSlides;
    scrollToSlide(newSlide);
  };

  const handleLeftArrow = () => {
    prevSlide();
  };

  const handleRightArrow = () => {
    nextSlide();
  };

  const handlePrevBtn = () => {
    prevSlide();
  };

  const handleNextBtn = () => {
    nextSlide();
  };

  useEffect(() => {
    const handleResize = () => {
      if (carouselRef.current) {
        scrollToSlide(currentSlide);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [currentSlide]);

  return (
    <main className="pt-20">
      <section style={{ backgroundColor: '#ffffff' }} className="overflow-hidden">
        {/* Hero with Modern Design */}
        <div className="relative about-us-section1-gradient-bg py-16 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-20">
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.5) 0%, rgba(174, 175, 178, 0.3) 100%)',
            }}
          ></div>
          <div className="relative z-10 mx-auto">
            <div className="text-center space-y-8 about-us-section1-fade-in">
              <div
                className="inline-block px-6 py-2 backdrop-blur-sm rounded-full"
                style={{
                  background: 'rgba(255, 255, 255, 0.8)',
                  border: '1px solid rgba(174, 175, 178, 0.5)',
                }}
              >
                <span className="about-us-section1-hero-subtitle text-sm sm:text-base">
                  Our Story
                </span>
              </div>
              <h1 className="about-us-section1-hero-title text-5xl sm:text-6xl lg:text-7xl xl:text-8xl leading-tight about-us-section1-floating">
                We All Started<br />
                <span className="about-us-section1-highlight">Somewhere</span>
              </h1>
              <p
                className="text-xl sm:text-2xl max-w-3xl mx-auto leading-relaxed"
                style={{ color: '#6a6b70' }}
              >
                From passionate fitness enthusiasts to premium gymwear innovators
              </p>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="py-12 px-4 sm:px-8 lg:px-20" style={{ backgroundColor: '#ffffff' }}>
          <div className="mx-auto about-us-section1-fade-in">
            <div className="about-us-section1-stats-grid">
              <div className="about-us-section1-stat-card">
                <div className="text-3xl font-bold mb-2" style={{ color: '#000000' }}>
                  2019
                </div>
                <div style={{ color: '#6a6b70' }}>Founded</div>
              </div>
              <div className="about-us-section1-stat-card">
                <div className="text-3xl font-bold mb-2" style={{ color: '#000000' }}>
                  50K+
                </div>
                <div style={{ color: '#6a6b70' }}>Happy Athletes</div>
              </div>
              <div className="about-us-section1-stat-card">
                <div className="text-3xl font-bold mb-2" style={{ color: '#000000' }}>
                  15+
                </div>
                <div style={{ color: '#6a6b70' }}>Countries</div>
              </div>
              <div className="about-us-section1-stat-card">
                <div className="text-3xl font-bold mb-2" style={{ color: '#000000' }}>
                  100%
                </div>
                <div style={{ color: '#6a6b70' }}>Quality Promise</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Image with Enhanced Design */}
        <div className="py-12 px-4 sm:px-8 lg:px-20" style={{ backgroundColor: '#ffffff' }}>
          <div className="mx-auto about-us-section1-fade-in">
            <div className="about-us-section1-image-overlay about-us-section1-hover-card">
              <img
                src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMJA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
                alt="Modern gym with premium equipment"
                className="w-full h-96 sm:h-[500px] lg:h-[600px] object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center z-10 opacity-0 hover:opacity-100 transition-opacity duration-400">
                <div
                  className="backdrop-blur-sm px-8 py-4 rounded-full"
                  style={{ background: 'rgba(255, 255, 255, 0.9)' }}
                >
                  <span className="font-semibold" style={{ color: '#000000' }}>
                    Where It All Began
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mission & Vision with Modern Layout */}
        <div className="py-16 px-4 sm:px-8 lg:px-20 about-us-section1-dark-gradient bg-white">
          <div className="mx-auto about-us-section1-fade-in">
            <div className="text-center space-y-12">
              <div className="space-y-6">
                <h2
                  className="mission-heading text-3xl sm:text-4xl lg:text-5xl"
                  style={{ color: '#000000' }}
                >
                  Mission & Vision
                </h2>
                <div
                  className="w-24 h-1 mx-auto rounded-full"
                  style={{ background: 'linear-gradient(to right, #bee304, #bee304)' }}
                ></div>
              </div>

              <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
                <div className="about-us-section1-glass-card p-8 rounded-2xl text-center">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
                    style={{ backgroundColor: '#bee304' }}
                  >
                    <svg
                      className="w-8 h-8"
                      style={{ color: '#000000' }}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold mb-4" style={{ color: '#ffffff' }}>
                    Our Mission
                  </h3>
                  <p className="leading-relaxed" style={{ color: '#aeafb2' }}>
                    To empower every athlete with premium gymwear that enhances
                    performance and confidence.
                  </p>
                </div>

                <div className="about-us-section1-glass-card p-8 rounded-2xl text-center">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
                    style={{ backgroundColor: '#bee304' }}
                  >
                    <svg
                      className="w-8 h-8"
                      style={{ color: '#000000' }}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path
                        fillRule="evenodd"
                        d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold mb-4" style={{ color: '#ffffff' }}>
                    Our Vision
                  </h3>
                  <p className="leading-relaxed" style={{ color: '#aeafb2' }}>
                    To be the global leader in innovative, sustainable, and
                    performance-driven athletic wear.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Image with Quote Overlay */}
        <div className="relative">
          <div
            className="w-full h-96 sm:h-[600px] lg:h-[700px] overflow-hidden"
            style={{ backgroundColor: '#aeafb2' }}
          >
            <img
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&ixid=M3wxMJA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
              alt="Athletes training together"
              className="w-full h-full object-cover"
            />
          </div>
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ background: 'rgba(0, 0, 0, 0.4)' }}
          >
            <div className="max-w-4xl mx-auto px-4 text-center about-us-section1-fade-in">
              <blockquote className="about-us-section1-quote-card">
                <p className="text-2xl sm:text-3xl lg:text-4xl font-light leading-relaxed mb-6">
                  "Quality gymwear that moves with you, supports your goals, and
                  stands the test of time."
                </p>
                <div
                  className="w-16 h-1 mx-auto mb-4"
                  style={{ backgroundColor: '#ffffff' }}
                ></div>
                <cite className="text-lg not-italic" style={{ color: '#aeafb2' }}>
                  Our Promise to Every Athlete
                </cite>
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      <section className="about-us-carousel-section px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20">
        <div className="mx-auto">
          {/* Header */}
          <header className="text-center mb-24">
            <div className="flex flex-col items-center gap-6 mb-8">
              {/* Badge */}
              <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-transparent">
                <div className="about-us-carousel-badge-icon"></div>
                <span className="about-us-carousel-badge-text text-sm font-semibold lowercase tracking-wide">
                  JOURNEY
                </span>
              </div>

              {/* Title */}
              <h1 className="about-us-carousel-title text-3xl sm:text-4xl lg:text-5xl xl:text-6xl leading-tight text-center">
                The Journey So Far
              </h1>
            </div>
          </header>

          {/* Carousel Container */}
          <div className="relative">
            {/* Left Navigation Arrow (Desktop Only) */}
            <button
              onClick={handleLeftArrow}
              className="about-us-carousel-nav-button hidden lg:flex absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-16 w-12 h-12 rounded-full items-center justify-center z-10"
              aria-label="Previous slide"
            >
              <i className="fas fa-chevron-left text-white text-lg"></i>
            </button>

            {/* Right Navigation Arrow (Desktop Only) */}
            <button
              onClick={handleRightArrow}
              className="about-us-carousel-nav-button hidden lg:flex absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-16 w-12 h-12 rounded-full items-center justify-center z-10"
              aria-label="Next slide"
            >
              <i className="fas fa-chevron-right text-white text-lg"></i>
            </button>

            {/* Cards Container */}
            <div
              ref={carouselRef}
              className="about-us-carousel-container flex gap-6 overflow-x-auto pb-4 scrollbar-hide"
            >
              {/* Card 1 - 2020 */}
              <article className="about-us-carousel-card flex-shrink-0 rounded-lg overflow-hidden">
                <a href="#" className="block h-full">
                  <div className="h-2/3">
                    <img
                      src="./images/gym-2.svg"
                      alt="Gymwear brand founding in 2020"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="about-us-carousel-card-content h-1/3 p-4 flex flex-col justify-center">
                    <div className="space-y-2">
                      <h3 className="about-us-carousel-card-year font-bold text-lg">
                        2020
                      </h3>
                      <p className="about-us-carousel-card-text text-sm leading-relaxed font-normal">
                        Founded our premium gymwear brand with a vision to
                        revolutionize athletic apparel through innovative design
                        and superior quality materials.
                      </p>
                    </div>
                  </div>
                </a>
              </article>

              {/* Card 2 - 2021 */}
              <article className="about-us-carousel-card flex-shrink-0 rounded-lg overflow-hidden">
                <a href="#" className="block h-full">
                  <div className="h-2/3">
                    <img
                     src="./images/gym-3.svg" alt="Gymwear product launch in 2021"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="about-us-carousel-card-content h-1/3 p-4 flex flex-col justify-center">
                    <div className="space-y-2">
                      <h3 className="about-us-carousel-card-year font-bold text-lg">
                        2021
                      </h3>
                      <p className="about-us-carousel-card-text text-sm leading-relaxed font-normal">
                        Launched our first collection featuring moisture-wicking
                        fabrics and ergonomic designs, gaining recognition from
                        fitness enthusiasts worldwide.
                      </p>
                    </div>
                  </div>
                </a>
              </article>

              {/* Card 3 - 2022 */}
              <article className="about-us-carousel-card flex-shrink-0 rounded-lg overflow-hidden">
                <a href="#" className="block h-full">
                  <div className="h-2/3">
                    <img
                     src="./images/gym-4.svg"alt="Gymwear expansion in 2022"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="about-us-carousel-card-content h-1/3 p-4 flex flex-col justify-center">
                    <div className="space-y-2">
                      <h3 className="about-us-carousel-card-year font-bold text-lg">
                        2022
                      </h3>
                      <p className="about-us-carousel-card-text text-sm leading-relaxed font-normal">
                        Expanded internationally and introduced sustainable
                        materials, partnering with eco-friendly suppliers to
                        reduce our environmental impact.
                      </p>
                    </div>
                  </div>
                </a>
              </article>

              {/* Card 4 - 2023 */}
              <article className="about-us-carousel-card flex-shrink-0 rounded-lg overflow-hidden">
                <a href="#" className="block h-full">
                  <div className="h-2/3">
                    <img
                     src="./images/gym-5.svg"alt="Gymwear innovation in 2023"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="about-us-carousel-card-content h-1/3 p-4 flex flex-col justify-center">
                    <div className="space-y-2">
                      <h3 className="about-us-carousel-card-year font-bold text-lg">
                        2023
                      </h3>
                      <p className="about-us-carousel-card-text text-sm leading-relaxed font-normal">
                        Reached 50,000+ satisfied customers globally and
                        launched our premium performance line with advanced
                        compression technology.
                      </p>
                    </div>
                  </div>
                </a>
              </article>

              {/* Card 5 - 2024 */}
              <article className="about-us-carousel-card flex-shrink-0 rounded-lg overflow-hidden">
                <a href="#" className="block h-full">
                  <div className="h-2/3">
                    <img
                      src="./images/gym-6.svg"alt="Gymwear future in 2024"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="about-us-carousel-card-content h-1/3 p-4 flex flex-col justify-center">
                    <div className="space-y-2">
                      <h3 className="about-us-carousel-card-year font-bold text-lg">
                        2024
                      </h3>
                      <p className="about-us-carousel-card-text text-sm leading-relaxed font-normal">
                        Continuing innovation with smart fabric technology and
                        expanding our community of athletes who trust our brand
                        for peak performance.
                      </p>
                    </div>
                  </div>
                </a>
              </article>
            </div>

            {/* Navigation Buttons (Mobile Only) */}
            <div className="flex justify-center items-center gap-8 mt-8 lg:hidden">
              <button
                onClick={handlePrevBtn}
                className="about-us-carousel-nav-button w-12 h-12 rounded-full flex items-center justify-center"
                aria-label="Previous slide"
              >
                <i className="fas fa-chevron-left text-white text-lg"></i>
              </button>

              <button
                onClick={handleNextBtn}
                className="about-us-carousel-nav-button w-12 h-12 rounded-full flex items-center justify-center"
                aria-label="Next slide"
              >
                <i className="fas fa-chevron-right text-white text-lg"></i>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="about-us-context-section py-20 px-4 sm:px-8 lg:px-20">
        <div className="mx-auto">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-20 items-start about-us-context-flex-container">
            {/* Title Section */}
            <div className="lg:flex-shrink-0 lg:w-1/3 about-us-context-left-section">
              <h2 className="about-us-context-title">Our Values</h2>
              <p
                className="text-lg leading-relaxed mt-6 mb-8"
                style={{ color: '#6a6b70', fontFamily: "'Inter', sans-serif" }}
              >
                The principles that drive every stitch, every design, and every
                relationship we build with our athletic community.
              </p>
            </div>

            {/* Values Container */}
            <div className="about-us-context-values-container flex-1 w-full">
              <div className="space-y-6">
                {/* Value 1 */}
                <article className="about-us-context-value-card">
                  <div className="about-us-context-value-number">01</div>
                  <div className="about-us-context-value-icon">
                    <i className="fas fa-trophy text-2xl" style={{ color: '#000000' }}></i>
                  </div>
                  <h3 className="about-us-context-value-title">Performance Excellence</h3>
                  <p className="about-us-context-value-description">
                    Push your limits with premium gymwear engineered for maximum
                    performance. Every fabric, every cut, every detail is
                    designed to help you achieve greatness in your fitness
                    journey.
                  </p>
                </article>

                {/* Value 2 */}
                <article className="about-us-context-value-card">
                  <div className="about-us-context-value-number">02</div>
                  <div className="about-us-context-value-icon">
                    <i className="fas fa-users text-2xl" style={{ color: '#000000' }}></i>
                  </div>
                  <h3 className="about-us-context-value-title">Community Strength</h3>
                  <p className="about-us-context-value-description">
                    Build unbreakable bonds with fellow athletes who share your
                    passion. Together, we create a supportive ecosystem where
                    everyone thrives and achieves their personal best.
                  </p>
                </article>

                {/* Value 3 */}
                <article className="about-us-context-value-card">
                  <div className="about-us-context-value-icon">
                    <i className="fas fa-leaf text-2xl" style={{ color: '#000000' }}></i>
                  </div>
                  <div className="about-us-context-value-number">03</div>
                  <h3 className="about-us-context-value-title">Sustainable Innovation</h3>
                  <p className="about-us-context-value-description">
                    Create positive impact through eco-conscious materials and
                    revolutionary designs. We're committed to protecting the
                    planet while delivering cutting-edge athletic wear.
                  </p>
                </article>

                {/* Value 4 */}
                <article className="about-us-context-value-card">
                  <div className="about-us-context-value-number">04</div>
                  <div className="about-us-context-value-icon">
                    <i className="fas fa-fire text-2xl" style={{ color: '#000000' }}></i>
                  </div>
                  <h3 className="about-us-context-value-title">Fearless Pursuit</h3>
                  <p className="about-us-context-value-description">
                    Embrace every challenge as an opportunity to grow stronger.
                    We believe in transforming setbacks into comebacks, turning
                    every workout into a victory.
                  </p>
                </article>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-us-journey-section about-us-journey-flex-container">
        {/* Left Sticky Title Section */}
        <div className="about-us-journey-left-section">
          <h2 className="about-us-journey-title">Starting of our journey</h2>
        </div>

        {/* Main Content Section */}
        <div className="about-us-journey-main">
          {/* Content Block 1 */}
          <div className="about-us-journey-content-block">
            <h3 className="about-us-journey-block-title">Starting of our journey</h3>
            <p className="about-us-journey-description">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
              enim ad minim veniam, quis nostrud exercitation ullamco laboris
              nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in
              reprehenderit in voluptate velit esse cillum dolore eu fugiat
              nulla pariatur. Excepteur sint occaecat cupidatat non proident,
              sunt in culpa qui officia deserunt mollit anim id est laborum.
            </p>
          </div>

          {/* Image 1 */}
          <img
            className="about-us-journey-image"
            src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
            alt="Journey Image 1"
          />

          {/* Content Block 2 */}
          <div className="about-us-journey-content-block">
            <h3 className="about-us-journey-block-title">Building our foundation</h3>
            <p className="about-us-journey-description">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
              enim ad minim veniam, quis nostrud exercitation ullamco laboris
              nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in
              reprehenderit in voluptate velit esse cillum dolore eu fugiat
              nulla pariatur. Excepteur sint occaecat cupidatat non proident,
              sunt in culpa qui officia deserunt mollit anim id est laborum.
            </p>
          </div>

          {/* Image 2 */}
          <img
            className="about-us-journey-image"
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
            alt="Journey Image 2"
          />

          {/* Content Block 3 */}
          <div className="about-us-journey-content-block">
            <h3 className="about-us-journey-block-title">Growing our community</h3>
            <p className="about-us-journey-description">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
              enim ad minim veniam, quis nostrud exercitation ullamco laboris
              nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in
              reprehenderit in voluptate velit esse cillum dolore eu fugiat
              nulla pariatur. Excepteur sint occaecat cupidatat non proident,
              sunt in culpa qui officia deserunt mollit anim id est laborum.
            </p>
          </div>

          {/* Image 3 */}
          <img
            className="about-us-journey-image"
            src="https://images.unsplash.com/photo-1549476464-37392f717541?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2087&q=80"
            alt="Journey Image 3"
          />
        </div>
      </section>
    </main>
  );
};
export default AboutUsComponent;