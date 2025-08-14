"use client";
import React, { useRef } from "react";
import Link from "next/link";
import "@fortawesome/fontawesome-free/css/all.css";

const Collection: React.FC = () => {
  const carouselRef = useRef<HTMLDivElement>(null);

  const scrollCarousel = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const scrollAmount = 300;
      const currentScroll = carouselRef.current.scrollLeft;

      if (direction === "left") {
        carouselRef.current.scrollTo({
          left: currentScroll - scrollAmount,
          behavior: "smooth",
        });
      } else {
        carouselRef.current.scrollTo({
          left: currentScroll + scrollAmount,
          behavior: "smooth",
        });
      }
    }
  };

  return (
    <>
      <section className="section5-classes bg-black py-16 md:py-20 px-4 md:px-8 lg:px-20 relative overflow-hidden">
        <div className="mx-auto">
          {/* Header */}
          <header className="text-center mb-16 md:mb-24">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full border border-transparent">
              <div className="section5-badge-icon w-2 h-2 rounded-full"></div>
              <span className="section5-badge-text text-sm font-semibold">Collection</span>
            </div>

            {/* Main Title */}
            <h1 className="section5-main-title text-2xl md:text-3xl lg:text-4xl font-bold mb-6 max-w-4xl mx-auto">
              Premium Gymwear Collection
            </h1>

            {/* Description */}
            <p className="section5-description text-base md:text-lg max-w-3xl mx-auto leading-relaxed">
              Discover our high-performance athletic wear designed for every
              workout. From moisture-wicking fabrics to ergonomic designs, our
              gymwear collection empowers you to push your limits in style and
              comfort.
            </p>
          </header>

          {/* Carousel Container */}
          <div className="relative">
            {/* Navigation Buttons */}
            <button
              className="section5-nav-btn absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full flex items-center justify-center text-white hover:text-black transition-colors duration-300"
              onClick={() => scrollCarousel("left")}
            >
              <i className="fas fa-chevron-left text-lg"></i>
            </button>

            <button
              className="section5-nav-btn absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full flex items-center justify-center text-white hover:text-black transition-colors duration-300"
              onClick={() => scrollCarousel("right")}
            >
              <i className="fas fa-chevron-right text-lg"></i>
            </button>

            {/* Cards Container */}
            <div ref={carouselRef} className="section5-carousel-container flex gap-6 overflow-x-auto pb-4">
              {/* Power Yoga Card */}
              <article className="section5-card flex-shrink-0 w-72 h-96 md:h-[420px] rounded-lg overflow-hidden">
                <div className="h-full flex flex-col">
                  <div className="flex-1">
                    <Link href="/product-detail" className="block h-full">
                      <img src="images/gym-2.svg" alt="Power Yoga Class" className="section5-card-image" />
                    </Link>
                  </div>
                  <div className="section5-card-context p-3 flex items-center justify-between">
                    <Link href="/product-detail" className="section5-class-name text-lg font-bold">
                      Power Yoga
                    </Link>
                    <Link href="/product-detail" className="section5-plus-btn text-xl hover:text-gray-700" aria-label="View Power Yoga">
                      <i className="fas fa-plus"></i>
                    </Link>
                  </div>
                </div>
              </article>

              {/* Battle Box Card */}
              <article className="section5-card flex-shrink-0 w-72 h-96 md:h-[420px] rounded-lg overflow-hidden">
                <div className="h-full flex flex-col">
                  <div className="flex-1">
                    <Link href="/product-detail" className="block h-full">
                      <img src="images/gym-3.svg" alt="Battle Box Class" className="section5-card-image" />
                    </Link>
                  </div>
                  <div className="section5-card-context p-3 flex items-center justify-between">
                    <Link href="/product-detail" className="section5-class-name text-lg font-bold">
                      Battle Box
                    </Link>
                    <Link href="/product-detail" className="section5-plus-btn text-xl hover:text-gray-700" aria-label="View Battle Box">
                      <i className="fas fa-plus"></i>
                    </Link>
                  </div>
                </div>
              </article>

              {/* Boxing Card */}
              <article className="section5-card flex-shrink-0 w-72 h-96 md:h-[420px] rounded-lg overflow-hidden">
                <div className="h-full flex flex-col">
                  <div className="flex-1">
                    <Link href="/product-detail" className="block h-full">
                      <img src="images/gym-4.svg" alt="Boxing Class" className="section5-card-image" />
                    </Link>
                  </div>
                  <div className="section5-card-context p-3 flex items-center justify-between">
                    <Link href="/product-detail" className="section5-class-name text-lg font-bold">
                      Boxing
                    </Link>
                    <Link href="/product-detail" className="section5-plus-btn text-xl hover:text-gray-700" aria-label="View Boxing">
                      <i className="fas fa-plus"></i>
                    </Link>
                  </div>
                </div>
              </article>

              {/* Cardio Card */}
              <article className="section5-card flex-shrink-0 w-72 h-96 md:h-[420px] rounded-lg overflow-hidden">
                <div className="h-full flex flex-col">
                  <div className="flex-1">
                    <Link href="/product-detail" className="block h-full">
                      <img src="images/gym-5.svg" alt="Cardio Class" className="section5-card-image" />
                    </Link>
                  </div>
                  <div className="section5-card-context p-3 flex items-center justify-between">
                    <Link href="/product-detail" className="section5-class-name text-lg font-bold">
                      Cardio
                    </Link>
                    <Link href="/product-detail" className="section5-plus-btn text-xl hover:text-gray-700" aria-label="View Cardio">
                      <i className="fas fa-plus"></i>
                    </Link>
                  </div>
                </div>
              </article>

              {/* Strength Card */}
              <article className="section5-card flex-shrink-0 w-72 h-96 md:h-[420px] rounded-lg overflow-hidden">
                <div className="h-full flex flex-col">
                  <div className="flex-1">
                    <Link href="/product-detail" className="block h-full">
                      <img src="images/gym-6.svg" alt="Strength Training" className="section5-card-image" />
                    </Link>
                  </div>
                  <div className="section5-card-context p-3 flex items-center justify-between">
                    <Link href="/product-detail" className="section5-class-name text-lg font-bold">
                      Strength
                    </Link>
                    <Link href="/product-detail" className="section5-plus-btn text-xl hover:text-gray-700" aria-label="View Strength">
                      <i className="fas fa-plus"></i>
                    </Link>
                  </div>
                </div>
              </article>

              {/* HIIT Card */}
              <article className="section5-card flex-shrink-0 w-72 h-96 md:h-[420px] rounded-lg overflow-hidden">
                <div className="h-full flex flex-col">
                  <div className="flex-1">
                    <Link href="/product-detail" className="block h-full">
                      <img src="images/gym-7.svg" alt="HIIT Training" className="section5-card-image" />
                    </Link>
                  </div>
                  <div className="section5-card-context p-3 flex items-center justify-between">
                    <Link href="/product-detail" className="section5-class-name text-lg font-bold">
                      HIIT
                    </Link>
                    <Link href="/product-detail" className="section5-plus-btn text-xl hover:text-gray-700" aria-label="View HIIT">
                      <i className="fas fa-plus"></i>
                    </Link>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Collection;