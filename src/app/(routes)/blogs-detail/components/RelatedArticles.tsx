"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

interface RelatedArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  thumbnail: string;
  category: string;
  readingTime: string;
  publishDate: string;
  author: {
    name: string;
    avatar: string;
  };
  views: number;
}

interface RelatedArticlesProps {
  articles?: RelatedArticle[];
  currentArticleId?: string;
}

const RelatedArticles: React.FC<RelatedArticlesProps> = ({
  articles = [],
  currentArticleId
}) => {
  const defaultArticles: RelatedArticle[] = [
    {
      id: "1",
      title: "Essential Pre-Workout Nutrition Guide",
      slug: "pre-workout-nutrition-guide",
      excerpt: "Discover the best foods and supplements to fuel your workouts and maximize your performance in the gym.",
      thumbnail: "/images/gym-blog-1.svg",
      category: "Nutrition",
      readingTime: "6 min read",
      publishDate: "Dec 10, 2024",
      author: {
        name: "Dr. Sarah Chen",
        avatar: "/images/author-sarah.svg"
      },
      views: 2340
    },
    {
      id: "2",
      title: "Recovery Techniques for Athletes",
      slug: "recovery-techniques-athletes",
      excerpt: "Learn advanced recovery methods including sleep optimization, mobility work, and active recovery strategies.",
      thumbnail: "/images/gym-blog-2.svg",
      category: "Recovery",
      readingTime: "8 min read",
      publishDate: "Dec 8, 2024",
      author: {
        name: "Mike Johnson",
        avatar: "/images/author-mike.svg"
      },
      views: 1890
    },
    {
      id: "3",
      title: "Building Mental Toughness in Training",
      slug: "mental-toughness-training",
      excerpt: "Develop the psychological skills needed to push through challenging workouts and achieve your goals.",
      thumbnail: "/images/gym-blog-3.svg",
      category: "Mindset",
      readingTime: "7 min read",
      publishDate: "Dec 5, 2024",
      author: {
        name: "Lisa Rodriguez",
        avatar: "/images/author-lisa.svg"
      },
      views: 1567
    },
    {
      id: "4",
      title: "Progressive Overload Principles",
      slug: "progressive-overload-principles",
      excerpt: "Master the fundamental principle of progressive overload to ensure continuous strength and muscle gains.",
      thumbnail: "/images/gym-blog-4.svg",
      category: "Training",
      readingTime: "5 min read",
      publishDate: "Dec 3, 2024",
      author: {
        name: "Alex Johnson",
        avatar: "/images/trainer-alex.svg"
      },
      views: 3210
    }
  ];

  const displayArticles = articles.length > 0 ? articles : defaultArticles;

  // Filter out current article if provided
  const filteredArticles = currentArticleId
    ? displayArticles.filter(article => article.id !== currentArticleId)
    : displayArticles;

  const getCategoryColor = (category: string): string => {
    const colors: { [key: string]: string } = {
      'Nutrition': 'bg-green-500',
      'Recovery': 'bg-blue-500',
      'Mindset': 'bg-purple-500',
      'Training': 'bg-red-500',
      'Strength': 'bg-orange-500',
      'Cardio': 'bg-pink-500',
      'default': 'bg-gray-500'
    };
    return colors[category] || colors.default;
  };

  const formatTimeAgo = (dateString: string): string => {
    // Simple date formatting - in real implementation, you'd use a proper date library
    return dateString;
  };

  return (
    <section className="py-16 gym-blog-custom-bg-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-montserrat font-bold text-3xl sm:text-4xl text-white mb-4">
            Related Articles
          </h2>
          <div className="w-24 h-1 gym-blog-custom-bg-green mx-auto mb-6"></div>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Continue your fitness journey with these hand-picked articles
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredArticles.slice(0, 4).map((article, index) => (
            <Link href={`/blogs/${article.slug}`} key={article.id} className="block group">
              <article className="gym-blog-custom-bg-darker rounded-2xl overflow-hidden gym-blog-hover-lift transition-all duration-500 h-full">
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={article.thumbnail}
                    alt={article.title}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className={`${getCategoryColor(article.category)} text-white px-3 py-1 rounded-full text-xs font-bold uppercase`}>
                      {article.category}
                    </span>
                  </div>
                  <div className="absolute top-4 right-4">
                    <button className="w-8 h-8 bg-black bg-opacity-50 text-white rounded-full flex items-center justify-center hover:bg-opacity-70 transition-colors">
                      <i className="far fa-bookmark text-sm"></i>
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="font-bold text-lg text-white mb-3 line-clamp-2 group-hover:gym-blog-custom-text-green transition-colors">
                    {article.title}
                  </h3>

                  <p className="text-gray-400 text-sm mb-4 line-clamp-3 leading-relaxed">
                    {article.excerpt}
                  </p>

                  <div className="flex items-center gap-3 mb-4">
                    <div className="relative w-8 h-8">
                      <Image
                        src={article.author.avatar}
                        alt={article.author.name}
                        fill
                        className="rounded-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">
                        {article.author.name}
                      </p>
                      <p className="text-gray-400 text-xs">
                        {formatTimeAgo(article.publishDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-400 pt-4 border-t border-gray-700">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <i className="far fa-clock"></i>
                        {article.readingTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <i className="far fa-eye"></i>
                        {article.views.toLocaleString()}
                      </span>
                    </div>
                    <i className="fas fa-arrow-up-right gym-blog-custom-text-green group-hover:transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"></i>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>

        {/* View All Articles Button */}
        <div className="text-center mt-12">
          <Link
            href="/blogs"
            className="gym-blog-custom-bg-green text-black px-8 py-4 rounded-full font-bold hover:scale-105 transition-all duration-300 inline-flex items-center gap-2"
          >
            View All Articles <i className="fas fa-arrow-right"></i>
          </Link>
        </div>

        {/* Newsletter Signup Section */}
        <div className="mt-16 gym-blog-custom-bg-darker rounded-2xl p-8 lg:p-12 text-center">
          <h3 className="font-montserrat font-bold text-2xl lg:text-3xl text-white mb-4">
            Never Miss a Workout
          </h3>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Get the latest fitness tips, workout routines, and nutrition advice delivered straight to your inbox every week.
          </p>
          <form className="max-w-md mx-auto flex gap-4">
            <input
              type="email"
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3 gym-blog-custom-bg-dark text-white rounded-lg border border-gray-600 focus:border-gym-green focus:outline-none"
            />
            <button
              type="submit"
              className="gym-blog-custom-bg-green text-black px-6 py-3 rounded-lg font-semibold hover:scale-105 transition-all duration-300 whitespace-nowrap"
            >
              Subscribe
            </button>
          </form>
          <p className="text-gray-400 text-sm mt-4">
            Join 10,000+ fitness enthusiasts. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  );
};

export default RelatedArticles;