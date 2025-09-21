"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

const FeaturedStories: React.FC = () => {
  return (
    <section
      id="featured"
      className="px-4 sm:px-12 lg:px-28 py-12 sm:py-16 lg:py-20 gym-blog-custom-bg-darker text-white"
    >
      <div className="mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-montserrat font-bold text-3xl sm:text-4xl uppercase tracking-wide mb-4">
            Featured Stories
          </h2>
          <div className="w-24 h-1 gym-blog-custom-bg-green mx-auto mb-6"></div>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Inspiring transformation stories from our community members
          </p>
        </div>

        {/* Large Featured Card */}
        <div className="mb-16">
          <article className="relative overflow-hidden rounded-2xl gym-blog-hover-lift transition-all duration-500 group">
            <div className="relative h-96 lg:h-[500px]">
              <Image
                src="/images/gym-large.svg"
                alt="Amazing Transformation Story"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
                priority
              />
              <div className="gym-blog-image-overlay absolute inset-0"></div>
              <div className="absolute bottom-0 left-0 right-0 p-4 lg:p-12">
                <span className="gym-blog-custom-bg-green text-black px-4 py-2 rounded-full text-sm font-bold uppercase mb-4 inline-block">
                  Transformation
                </span>
                <h3 className="font-montserrat font-bold text-3xl lg:text-5xl mb-4 text-white">
                  From Couch to Competition: Sarah&apos;s Journey
                </h3>
                <p className="text-lg lg:text-xl text-gray-200 mb-6 max-w-3xl">
                  How one woman transformed her life in 12 months, going from
                  never stepping foot in a gym to competing in her first
                  bodybuilding competition.
                </p>
                <div className="flex items-center gap-2 sm:gap-4 lg:gap-6  text-gray-300">
                  <div className="flex items-center gap-2">
                    <i className="far fa-clock gym-blog-custom-text-green"></i>
                    <span className="text-sm sm:text-base md:text-lg lg:text-xl">
                      8 min read
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <i className="far fa-eye gym-blog-custom-text-green"></i>
                    <span className="text-sm sm:text-base md:text-lg lg:text-xl">
                      12.5k views
                    </span>
                  </div>
                  <Link
                    href="/blogs-detail"
                    className="gym-blog-custom-text-green font-semibold hover:underline flex items-center gap-2 text-sm sm:text-base md:text-lg lg:text-xl"
                  >
                    Read Story <i className="fas fa-arrow-right"></i>
                  </Link>
                </div>
              </div>
            </div>
          </article>
        </div>

        {/* Featured Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Link href="/blogs-detail" className="block">
            <article className="gym-blog-card-gradient rounded-xl overflow-hidden gym-blog-hover-lift transition-all duration-500 group">
              <div className="relative h-48 overflow-hidden">
                <Image
                  src="/images/gym-blog-3.svg"
                  alt="Weight Loss Journey"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4">
                  <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase">
                    Weight Loss
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-semibold text-xl mb-3 group-hover:gym-blog-custom-text-green transition-colors">
                  Lost 50lbs in 6 Months
                </h3>
                <p className="text-gray-400 text-sm mb-4">
                  Mark&apos;s incredible weight loss journey through consistent
                  training and meal prep dedication.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">5 min read</span>
                  <i className="fas fa-arrow-up-right gym-blog-custom-text-green group-hover:transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"></i>
                </div>
              </div>
            </article>
          </Link>

          <Link href="/blogs-detail" className="block">
            <article className="gym-blog-card-gradient rounded-xl overflow-hidden gym-blog-hover-lift transition-all duration-500 group">
              <div className="relative h-48 overflow-hidden">
                <Image
                  src="/images/gym-blog-2.svg"
                  alt="Strength Training"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4">
                  <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase">
                    Strength
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-semibold text-xl mb-3 group-hover:gym-blog-custom-text-green transition-colors">
                  Deadlifting 400lbs at 55
                </h3>
                <p className="text-gray-400 text-sm mb-4">
                  How Jessica proved that age is just a number by achieving her
                  strength goals later in life.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">6 min read</span>
                  <i className="fas fa-arrow-up-right gym-blog-custom-text-green group-hover:transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"></i>
                </div>
              </div>
            </article>
          </Link>

          <Link href="/blogs-detail" className="block">
            <article className="gym-blog-card-gradient rounded-xl overflow-hidden gym-blog-hover-lift transition-all duration-500 group">
              <div className="relative h-48 overflow-hidden">
                <Image
                  src="/images/gym-blog-1.svg"
                  alt="Marathon Training"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4">
                  <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase">
                    Endurance
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-semibold text-xl mb-3 group-hover:gym-blog-custom-text-green transition-colors">
                  First Marathon at 40
                </h3>
                <p className="text-gray-400 text-sm mb-4">
                  David&apos;s journey from casual jogger to marathon finisher in
                  just 8 months of training.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">7 min read</span>
                  <i className="fas fa-arrow-up-right gym-blog-custom-text-green group-hover:transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"></i>
                </div>
              </div>
            </article>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedStories;