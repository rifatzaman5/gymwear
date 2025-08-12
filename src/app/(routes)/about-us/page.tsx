"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import '@fortawesome/fontawesome-free/css/all.css';

const AboutPage = () => {
  // Refs for carousel
  const carouselRef = useRef<HTMLDivElement>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const totalSlides = 5; // Total number of carousel cards

  // Carousel navigation functions
  const scrollToSlide = (slideIndex: number) => {
    if (carouselRef.current) {
      const slideWidth = carouselRef.current.offsetWidth;
      carouselRef.current.scrollTo({
        left: slideWidth * slideIndex,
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

  // Initialize carousel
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
      {/* Hero Section */}
      <section className="overflow-hidden bg-white">
        {/* Hero with Modern Design */}
        <div className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-20 about-us-section1-gradient-bg">
          <div 
            className="absolute inset-0"
            style={{
              background: "linear-gradient(135deg, rgba(255, 255, 255, 0.5) 0%, rgba(174, 175, 178, 0.3) 100%)"
            }}
          ></div>
          <div className="relative z-10 mx-auto">
            <div className="text-center space-y-8 about-us-section1-fade-in">
              <div 
                className="inline-block px-6 py-2 backdrop-blur-sm rounded-full"
                style={{
                  background: "rgba(255, 255, 255, 0.8)",
                  border: "1px solid rgba(174, 175, 178, 0.5)"
                }}
              >
                <span className="about-us-section1-hero-subtitle text-sm sm:text-base">Our Story</span>
              </div>
              <h1 className="about-us-section1-hero-title text-5xl sm:text-6xl lg:text-7xl xl:text-8xl leading-tight about-us-section1-floating">
                We All Started<br />
                <span className="about-us-section1-highlight">Somewhere</span>
              </h1>
              <p className="text-xl sm:text-2xl max-w-3xl mx-auto leading-relaxed" style={{ color: "#6a6b70" }}>
                From passionate fitness enthusiasts to premium gymwear innovators
              </p>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="py-12 px-4 sm:px-8 lg:px-20 bg-white">
          <div className="mx-auto about-us-section1-fade-in">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="p-6 rounded-lg">
                <div className="text-3xl font-bold mb-2" style={{ color: "#000000" }}>
                  2019
                </div>
                <div style={{ color: "#6a6b70" }}>Founded</div>
              </div>
              <div className="p-6 rounded-lg">
                <div className="text-3xl font-bold mb-2" style={{ color: "#000000" }}>
                  50K+
                </div>
                <div style={{ color: "#6a6b70" }}>Happy Athletes</div>
              </div>
              <div className="p-6 rounded-lg">
                <div className="text-3xl font-bold mb-2" style={{ color: "#000000" }}>
                  15+
                </div>
                <div style={{ color: "#6a6b70" }}>Countries</div>
              </div>
              <div className="p-6 rounded-lg">
                <div className="text-3xl font-bold mb-2" style={{ color: "#000000" }}>
                  100%
                </div>
                <div style={{ color: "#6a6b70" }}>Quality Promise</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Image with Enhanced Design */}
        <div className="py-12 px-4 sm:px-8 lg:px-20 bg-white">
          <div className="mx-auto about-us-section1-fade-in">
            <div className="relative overflow-hidden rounded-lg group">
              <Image
                src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMJA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
                alt="Modern gym with premium equipment"
                width={2070}
                height={1000}
                className="w-full h-96 sm:h-[500px] lg:h-[600px] object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-400">
                <div className="backdrop-blur-sm px-8 py-4 rounded-full" style={{ background: "rgba(255, 255, 255, 0.9)" }}>
                  <span className="font-semibold" style={{ color: "#000000" }}>Where It All Began</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mission & Vision with Modern Layout */}
        <div className="py-16 px-4 sm:px-8 lg:px-20 bg-gray-900">
          <div className="mx-auto about-us-section1-fade-in">
            <div className="text-center space-y-12">
              <div className="space-y-6">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl text-white">
                  Mission & Vision
                </h2>
                <div className="w-24 h-1 mx-auto rounded-full" style={{ background: "linear-gradient(to right, #bee304, #bee304)" }}></div>
              </div>

              <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
                <div className="p-8 rounded-2xl text-center bg-gray-800 bg-opacity-50 backdrop-blur">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6" style={{ backgroundColor: "#bee304" }}>
                    <svg className="w-8 h-8" style={{ color: "#000000" }} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-white">
                    Our Mission
                  </h3>
                  <p className="leading-relaxed text-gray-300">
                    To empower every athlete with premium gymwear that enhances
                    performance and confidence.
                  </p>
                </div>

                <div className="p-8 rounded-2xl text-center bg-gray-800 bg-opacity-50 backdrop-blur">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6" style={{ backgroundColor: "#bee304" }}>
                    <svg className="w-8 h-8" style={{ color: "#000000" }} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-white">
                    Our Vision
                  </h3>
                  <p className="leading-relaxed text-gray-300">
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
          <div className="w-full h-96 sm:h-[600px] lg:h-[700px] overflow-hidden bg-gray-400">
            <Image
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&ixid=M3wxMJA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
              alt="Athletes training together"
              width={2070}
              height={1000}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: "rgba(0, 0, 0, 0.4)" }}>
            <div className="max-w-4xl mx-auto px-4 text-center about-us-section1-fade-in">
              <blockquote className="text-white">
                <p className="text-2xl sm:text-3xl lg:text-4xl font-light leading-relaxed mb-6">
                  &quot;Quality gymwear that moves with you, supports your goals, and
                  stands the test of time.&quot;
                </p>
                <div className="w-16 h-1 mx-auto mb-4 bg-white"></div>
                <cite className="text-lg not-italic text-gray-300">
                  Our Promise to Every Athlete
                </cite>
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* Journey Section */}
      <section className="px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20 bg-white">
        <div className="mx-auto">
          {/* Header */}
          <header className="text-center mb-24">
            <div className="flex flex-col items-center gap-6 mb-8">
              {/* Badge */}
              <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-transparent">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-sm font-semibold lowercase tracking-wide">JOURNEY</span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl leading-tight text-center">
                The Journey So Far
              </h1>
            </div>
          </header>

          {/* Carousel Container */}
          <div className="relative">
            {/* Left Navigation Arrow (Desktop Only) */}
            <button
              onClick={prevSlide}
              className="hidden lg:flex absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-16 w-12 h-12 rounded-full items-center justify-center z-10 bg-black bg-opacity-70 text-white"
              aria-label="Previous slide"
            >
              <i className="fas fa-chevron-left text-white text-lg"></i>
            </button>

            {/* Right Navigation Arrow (Desktop Only) */}
            <button
              onClick={nextSlide}
              className="hidden lg:flex absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-16 w-12 h-12 rounded-full items-center justify-center z-10 bg-black bg-opacity-70 text-white"
              aria-label="Next slide"
            >
              <i className="fas fa-chevron-right text-white text-lg"></i>
            </button>

            {/* Cards Container */}
            <div
              ref={carouselRef}
              className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory"
            >
              {/* Card 1 - 2020 */}
              <article className="flex-shrink-0 w-80 rounded-lg overflow-hidden shadow-lg snap-center">
                <Link href="#" className="block h-full">
                  <div className="h-48">
                    <Image
                      src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
                      alt="Gymwear brand founding in 2020"
                      width={500}
                      height={300}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="h-40 p-4 flex flex-col justify-center bg-gray-50">
                    <div className="space-y-2">
                      <h3 className="font-bold text-lg">2020</h3>
                      <p className="text-sm leading-relaxed font-normal">
                        Founded our premium gymwear brand with a vision to
                        revolutionize athletic apparel through innovative design
                        and superior quality materials.
                      </p>
                    </div>
                  </div>
                </Link>
              </article>

              {/* Card 2 - 2021 */}
              <article className="flex-shrink-0 w-80 rounded-lg overflow-hidden shadow-lg snap-center">
                <Link href="#" className="block h-full">
                  <div className="h-48">
                    <Image
                      src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
                      alt="Gymwear product launch in 2021"
                      width={500}
                      height={300}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="h-40 p-4 flex flex-col justify-center bg-gray-50">
                    <div className="space-y-2">
                      <h3 className="font-bold text-lg">2021</h3>
                      <p className="text-sm leading-relaxed font-normal">
                        Launched our first collection featuring moisture-wicking
                        fabrics and ergonomic designs, gaining recognition from
                        fitness enthusiasts worldwide.
                      </p>
                    </div>
                  </div>
                </Link>
              </article>

              {/* Card 3 - 2022 */}
              <article className="flex-shrink-0 w-80 rounded-lg overflow-hidden shadow-lg snap-center">
                <Link href="#" className="block h-full">
                  <div className="h-48">
                    <Image
                      src="https://images.unsplash.com/photo-1549476464-37392f717541?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
                      alt="Gymwear expansion in 2022"
                      width={500}
                      height={300}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="h-40 p-4 flex flex-col justify-center bg-gray-50">
                    <div className="space-y-2">
                      <h3 className="font-bold text-lg">2022</h3>
                      <p className="text-sm leading-relaxed font-normal">
                        Expanded internationally and introduced sustainable
                        materials, partnering with eco-friendly suppliers to
                        reduce our environmental impact.
                      </p>
                    </div>
                  </div>
                </Link>
              </article>

              {/* Card 4 - 2023 */}
              <article className="flex-shrink-0 w-80 rounded-lg overflow-hidden shadow-lg snap-center">
                <Link href="#" className="block h-full">
                  <div className="h-48">
                    <Image
                      src="https://images.unsplash.com/photo-1583500178690-82b2203ad093?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
                      alt="Gymwear innovation in 2023"
                      width={500}
                      height={300}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="h-40 p-4 flex flex-col justify-center bg-gray-50">
                    <div className="space-y-2">
                      <h3 className="font-bold text-lg">2023</h3>
                      <p className="text-sm leading-relaxed font-normal">
                        Reached 50,000+ satisfied customers globally and
                        launched our premium performance line with advanced
                        compression technology.
                      </p>
                    </div>
                  </div>
                </Link>
              </article>

              {/* Card 5 - 2024 */}
              <article className="flex-shrink-0 w-80 rounded-lg overflow-hidden shadow-lg snap-center">
                <Link href="#" className="block h-full">
                  <div className="h-48">
                    <Image
                      src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
                      alt="Gymwear future in 2024"
                      width={500}
                      height={300}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="h-40 p-4 flex flex-col justify-center bg-gray-50">
                    <div className="space-y-2">
                      <h3 className="font-bold text-lg">2024</h3>
                      <p className="text-sm leading-relaxed font-normal">
                        Continuing innovation with smart fabric technology and
                        expanding our community of athletes who trust our brand
                        for peak performance.
                      </p>
                    </div>
                  </div>
                </Link>
              </article>
            </div>

            {/* Navigation Buttons (Mobile Only) */}
            <div className="flex justify-center items-center gap-8 mt-8 lg:hidden">
              <button
                onClick={prevSlide}
                className="w-12 h-12 rounded-full flex items-center justify-center bg-black bg-opacity-70 text-white"
                aria-label="Previous slide"
              >
                <i className="fas fa-chevron-left text-white text-lg"></i>
              </button>

              <button
                onClick={nextSlide}
                className="w-12 h-12 rounded-full flex items-center justify-center bg-black bg-opacity-70 text-white"
                aria-label="Next slide"
              >
                <i className="fas fa-chevron-right text-white text-lg"></i>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 px-4 sm:px-8 lg:px-20 bg-gray-50">
        <div className="mx-auto">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-20 items-start">
            {/* Title Section */}
            <div className="lg:flex-shrink-0 lg:w-1/3">
              <h2 className="text-4xl font-bold">Our Values</h2>
              <p className="text-lg leading-relaxed mt-6 mb-8 text-gray-600">
                The principles that drive every stitch, every design, and every
                relationship we build with our athletic community.
              </p>
            </div>

            {/* Values Container */}
            <div className="flex-1 w-full">
              <div className="space-y-6">
                {/* Value 1 */}
                <article className="p-6 border-l-4 border-green-500 bg-white shadow-md">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="text-xl font-bold text-gray-400">01</div>
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <i className="fas fa-trophy text-2xl text-black"></i>
                    </div>
                    <h3 className="text-xl font-bold">Performance Excellence</h3>
                  </div>
                  <p className="text-gray-600 pl-16">
                    Push your limits with premium gymwear engineered for maximum
                    performance. Every fabric, every cut, every detail is
                    designed to help you achieve greatness in your fitness
                    journey.
                  </p>
                </article>

                {/* Value 2 */}
                <article className="p-6 border-l-4 border-green-500 bg-white shadow-md">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="text-xl font-bold text-gray-400">02</div>
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <i className="fas fa-users text-2xl text-black"></i>
                    </div>
                    <h3 className="text-xl font-bold">Community Strength</h3>
                  </div>
                  <p className="text-gray-600 pl-16">
                    Build unbreakable bonds with fellow athletes who share your
                    passion. Together, we create a supportive ecosystem where
                    everyone thrives and achieves their personal best.
                  </p>
                </article>

                {/* Value 3 */}
                <article className="p-6 border-l-4 border-green-500 bg-white shadow-md">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="text-xl font-bold text-gray-400">03</div>
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <i className="fas fa-leaf text-2xl text-black"></i>
                    </div>
                    <h3 className="text-xl font-bold">Sustainable Innovation</h3>
                  </div>
                  <p className="text-gray-600 pl-16">
                    Create positive impact through eco-conscious materials and
                    revolutionary designs. We&apos;re committed to protecting the
                    planet while delivering cutting-edge athletic wear.
                  </p>
                </article>

                {/* Value 4 */}
                <article className="p-6 border-l-4 border-green-500 bg-white shadow-md">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="text-xl font-bold text-gray-400">04</div>
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <i className="fas fa-fire text-2xl text-black"></i>
                    </div>
                    <h3 className="text-xl font-bold">Fearless Pursuit</h3>
                  </div>
                  <p className="text-gray-600 pl-16">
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

      {/* Journey Timeline Section */}
      <section className="py-20 px-4 sm:px-8 lg:px-20 bg-white">
        <div className="mx-auto">
          <div className="flex flex-col lg:flex-row">
            {/* Left Sticky Title Section */}
            <div className="lg:w-1/3 lg:sticky lg:top-24 lg:self-start mb-10 lg:mb-0 pr-8">
              <h2 className="text-4xl font-bold mb-6">Our Journey</h2>
            </div>

            {/* Main Content Section */}
            <div className="lg:w-2/3 space-y-20">
              {/* Content Block 1 */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold">Starting of our journey</h3>
                <p className="text-gray-600">
                  In 2019, we started with a simple idea: create gymwear that truly understands athletes&apos; needs. 
                  Founded by a team of fitness enthusiasts who were tired of compromising between style, comfort, and performance, 
                  we set out to design apparel that excels in all three areas. Our first collection was created in a small studio 
                  with just five designs, but the response from local fitness communities was overwhelming.
                </p>
                <div className="mt-8">
                  <Image
                    src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
                    alt="Journey Image 1"
                    width={2070}
                    height={1000}
                    className="w-full h-auto rounded-lg shadow-lg"
                  />
                </div>
              </div>

              {/* Content Block 2 */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold">Building our foundation</h3>
                <p className="text-gray-600">
                  By 2021, we had established our core design principles and manufacturing partnerships. 
                  We invested heavily in fabric research, working with textile engineers to develop our signature 
                  moisture-wicking, four-way stretch material that became the foundation of our product line. 
                  This period also marked our expansion into e-commerce, allowing us to reach fitness enthusiasts 
                  beyond our local market and build a digital community around our brand.
                </p>
                <div className="mt-8">
                  <Image
                    src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
                    alt="Journey Image 2"
                    width={2070}
                    height={1000}
                    className="w-full h-auto rounded-lg shadow-lg"
                  />
                </div>
              </div>

              {/* Content Block 3 */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold">Growing our community</h3>
                <p className="text-gray-600">
                  Since 2022, we&apos;ve focused on building a global community of athletes who share our passion for 
                  fitness and quality gymwear. We launched our ambassador program, partnering with trainers and 
                  fitness influencers who authentically represent our values. We&apos;ve expanded to over 15 countries 
                  and introduced sustainable manufacturing practices, reducing our carbon footprint while maintaining 
                  the premium quality our customers expect. Today, with over 50,000 satisfied athletes wearing our gear, 
                  we&apos;re just getting started on our mission to revolutionize gymwear worldwide.
                </p>
                <div className="mt-8">
                  <Image
                    src="https://images.unsplash.com/photo-1549476464-37392f717541?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2087&q=80"
                    alt="Journey Image 3"
                    width={2087}
                    height={1000}
                    className="w-full h-auto rounded-lg shadow-lg"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutPage;
