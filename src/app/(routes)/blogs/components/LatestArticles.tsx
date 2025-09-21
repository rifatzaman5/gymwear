"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

const LatestArticles: React.FC = () => {
  return (
    <section className="px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20 gym-blog-custom-bg-dark text-white">
      <div className="mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-16">
          <div>
            <h2 className="font-montserrat font-bold text-3xl sm:text-4xl uppercase tracking-wide mb-4">
              Latest Articles
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl">
              Fresh content from our experts and community members
            </p>
          </div>
          <a
            href="#"
            className="mt-6 lg:mt-0 gym-blog-custom-gradient-green text-black font-bold px-6 py-3 rounded-full hover:scale-105 transition-all duration-300  gap-2"
          >
            View All Articles <i className="fas fa-arrow-right"></i>
          </a>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/blogs-detail" className="block">
            <article className="gym-blog-custom-bg-darker rounded-xl overflow-hidden gym-blog-hover-lift transition-all duration-500 group">
              <div className="relative h-40 overflow-hidden">
                <Image
                  src="/images/gym-blog-1.svg"
                  alt="Recovery Tips"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-green-500 text-white px-2 py-1 rounded text-xs font-bold uppercase">
                    Recovery
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-sm mb-2 group-hover:gym-blog-custom-text-green transition-colors line-clamp-2">
                  5 Recovery Hacks That Actually Work
                </h3>
                <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                  Science-backed recovery strategies to maximize your gains and
                  minimize fatigue.
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>3 min read</span>
                  <span>2 days ago</span>
                </div>
              </div>
            </article>
          </Link>

          <Link href="/blogs-detail" className="block">
            <article className="gym-blog-custom-bg-darker rounded-xl overflow-hidden gym-blog-hover-lift transition-all duration-500 group">
              <div className="relative h-40 overflow-hidden">
                <Image
                  src="/images/gym-blog-2.svg"
                  alt="Home Gym Setup"
                  width={400}
                  height={160}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-orange-500 text-white px-2 py-1 rounded text-xs font-bold uppercase">
                    Home Gym
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-sm mb-2 group-hover:gym-blog-custom-text-green transition-colors line-clamp-2">
                  Build a Home Gym Under $500
                </h3>
                <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                  Essential equipment for creating an effective home workout
                  space on a budget.
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>5 min read</span>
                  <span>4 days ago</span>
                </div>
              </div>
            </article>
          </Link>

          <Link href="/blogs-detail" className="block">
            <article className="gym-blog-custom-bg-darker rounded-xl overflow-hidden gym-blog-hover-lift transition-all duration-500 group">
              <div className="relative h-40 overflow-hidden">
                <Image
                  src="/images/gym-blog-3.svg"
                  alt="Mental Health & Fitness"
                  width={400}
                  height={160}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-purple-500 text-white px-2 py-1 rounded text-xs font-bold uppercase">
                    Mental Health
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-sm mb-2 group-hover:gym-blog-custom-text-green transition-colors line-clamp-2">
                  Fitness for Mental Wellness
                </h3>
                <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                  How exercise becomes a powerful tool for managing stress and
                  anxiety.
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>6 min read</span>
                  <span>1 week ago</span>
                </div>
              </div>
            </article>
          </Link>

          <Link href="/blogs-detail" className="block">
            <article className="gym-blog-custom-bg-darker rounded-xl overflow-hidden gym-blog-hover-lift transition-all duration-500 group">
              <div className="relative h-40 overflow-hidden">
                <Image
                  src="/images/gym-blog-1.svg"
                  alt="Beginner Mistakes"
                  width={400}
                  height={160}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-bold uppercase">
                    Beginner Tips
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-sm mb-2 group-hover:gym-blog-custom-text-green transition-colors line-clamp-2">
                  10 Gym Mistakes to Avoid
                </h3>
                <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                  Common pitfalls that prevent beginners from reaching their
                  fitness goals.
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>4 min read</span>
                  <span>1 week ago</span>
                </div>
              </div>
            </article>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default LatestArticles;