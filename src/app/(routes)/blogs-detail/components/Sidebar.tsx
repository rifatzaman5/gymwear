"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

interface Author {
  name: string;
  avatar?: string;
  bio?: string;
  socialLinks?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
}

interface TableOfContentsItem {
  id: string;
  title: string;
  level: number;
}

interface RelatedArticle {
  id: string;
  title: string;
  slug: string;
  thumbnail: string;
  readingTime: string;
  views: number;
}

interface SidebarProps {
  author?: Author;
  tableOfContents?: TableOfContentsItem[];
  relatedArticles?: RelatedArticle[];
}

const Sidebar: React.FC<SidebarProps> = ({
  author,
  tableOfContents = [],
  relatedArticles = []
}) => {
  const defaultAuthor: Author = {
    name: "Alex Johnson",
    avatar: "/images/trainer-alex.svg",
    bio: "Certified personal trainer with 8+ years of experience helping clients achieve their fitness goals through science-based training methods.",
    socialLinks: {
      twitter: "#",
      instagram: "#",
      youtube: "#"
    }
  };

  const defaultTableOfContents: TableOfContentsItem[] = [
    { id: "introduction", title: "Introduction", level: 1 },
    { id: "workout-overview", title: "Workout Overview", level: 1 },
    { id: "exercise-breakdown", title: "Exercise Breakdown", level: 1 },
    { id: "barbell-squats", title: "Barbell Squats", level: 2 },
    { id: "deadlifts", title: "Deadlifts", level: 2 },
    { id: "bench-press", title: "Bench Press", level: 2 },
    { id: "pull-ups", title: "Pull-ups", level: 2 },
    { id: "key-takeaways", title: "Key Takeaways", level: 1 },
    { id: "conclusion", title: "Conclusion", level: 1 }
  ];

  const defaultRelatedArticles: RelatedArticle[] = [
    {
      id: "1",
      title: "5 Essential Warm-Up Exercises",
      slug: "essential-warm-up-exercises",
      thumbnail: "/images/gym-blog-1.svg",
      readingTime: "5 min read",
      views: 892
    },
    {
      id: "2",
      title: "Nutrition for Strength Training",
      slug: "nutrition-strength-training",
      thumbnail: "/images/gym-blog-2.svg",
      readingTime: "8 min read",
      views: 1456
    },
    {
      id: "3",
      title: "Recovery and Rest Days",
      slug: "recovery-rest-days",
      thumbnail: "/images/gym-blog-3.svg",
      readingTime: "6 min read",
      views: 743
    }
  ];

  const displayAuthor = author || defaultAuthor;
  const displayTableOfContents = tableOfContents.length > 0 ? tableOfContents : defaultTableOfContents;
  const displayRelatedArticles = relatedArticles.length > 0 ? relatedArticles : defaultRelatedArticles;

  const handleScrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <aside className="space-y-8">
      {/* Author Info */}
      <div className="gym-blog-custom-bg-darker rounded-2xl p-6">
        <h3 className="font-montserrat font-bold text-xl mb-4 text-white">
          About the Author
        </h3>
        <div className="flex flex-col items-center text-center">
          <div className="relative w-20 h-20 mb-4">
            <Image
              src={displayAuthor.avatar || "/images/default-avatar.svg"}
              alt={displayAuthor.name}
              fill
              className="rounded-full object-cover"
            />
          </div>
          <h4 className="font-bold text-lg text-white mb-2">
            {displayAuthor.name}
          </h4>
          <p className="text-gray-300 text-sm mb-4 leading-relaxed">
            {displayAuthor.bio}
          </p>
          {displayAuthor.socialLinks && (
            <div className="flex gap-3">
              {displayAuthor.socialLinks.twitter && (
                <a
                  href={displayAuthor.socialLinks.twitter}
                  className="w-8 h-8 bg-blue-400 text-white rounded-full flex items-center justify-center hover:bg-blue-500 transition-colors"
                >
                  <i className="fab fa-twitter text-sm"></i>
                </a>
              )}
              {displayAuthor.socialLinks.instagram && (
                <a
                  href={displayAuthor.socialLinks.instagram}
                  className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full flex items-center justify-center hover:from-purple-600 hover:to-pink-600 transition-colors"
                >
                  <i className="fab fa-instagram text-sm"></i>
                </a>
              )}
              {displayAuthor.socialLinks.youtube && (
                <a
                  href={displayAuthor.socialLinks.youtube}
                  className="w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center hover:bg-red-700 transition-colors"
                >
                  <i className="fab fa-youtube text-sm"></i>
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Table of Contents */}
      <div className="gym-blog-custom-bg-darker rounded-2xl p-6">
        <h3 className="font-montserrat font-bold text-xl mb-4 text-white">
          Table of Contents
        </h3>
        <nav className="space-y-2">
          {displayTableOfContents.map((item, index) => (
            <button
              key={index}
              onClick={() => handleScrollToSection(item.id)}
              className={`block w-full text-left text-sm hover:gym-blog-custom-text-green transition-colors ${
                item.level === 1 ? 'text-gray-300 font-medium' : 'text-gray-400 ml-4'
              }`}
            >
              {item.title}
            </button>
          ))}
        </nav>
      </div>

      {/* Newsletter Signup */}
      <div className="gym-blog-custom-bg-darker rounded-2xl p-6">
        <h3 className="font-montserrat font-bold text-xl mb-4 text-white">
          Stay Updated
        </h3>
        <p className="text-gray-300 text-sm mb-4">
          Get the latest fitness tips and workout routines delivered to your inbox.
        </p>
        <form className="space-y-3">
          <input
            type="email"
            placeholder="Enter your email"
            className="w-full px-4 py-3 gym-blog-custom-bg-dark text-white rounded-lg border border-gray-600 focus:border-gym-green focus:outline-none"
          />
          <button
            type="submit"
            className="w-full gym-blog-custom-bg-green text-black py-3 rounded-lg font-semibold hover:scale-105 transition-all duration-300"
          >
            Subscribe
          </button>
        </form>
      </div>

      {/* Related Articles */}
      <div className="gym-blog-custom-bg-darker rounded-2xl p-6">
        <h3 className="font-montserrat font-bold text-xl mb-4 text-white">
          Related Articles
        </h3>
        <div className="space-y-4">
          {displayRelatedArticles.map((article) => (
            <Link href={`/blogs/${article.slug}`} key={article.id} className="block group">
              <article className="flex gap-4 p-3 rounded-lg hover:gym-blog-custom-bg-dark transition-colors">
                <div className="relative w-16 h-16 flex-shrink-0">
                  <Image
                    src={article.thumbnail}
                    alt={article.title}
                    fill
                    className="object-cover rounded-lg"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm text-white mb-1 line-clamp-2 group-hover:gym-blog-custom-text-green transition-colors">
                    {article.title}
                  </h4>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span>{article.readingTime}</span>
                    <span>{article.views} views</span>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="gym-blog-custom-bg-darker rounded-2xl p-6">
        <h3 className="font-montserrat font-bold text-xl mb-4 text-white">
          Quick Actions
        </h3>
        <div className="space-y-3">
          <button className="w-full flex items-center justify-center gap-2 py-3 border border-gray-600 text-gray-300 rounded-lg hover:border-gym-green hover:text-gym-green transition-colors">
            <i className="far fa-bookmark"></i>
            Save Article
          </button>
          <button className="w-full flex items-center justify-center gap-2 py-3 border border-gray-600 text-gray-300 rounded-lg hover:border-gym-green hover:text-gym-green transition-colors">
            <i className="fas fa-share-alt"></i>
            Share Article
          </button>
          <button className="w-full flex items-center justify-center gap-2 py-3 border border-gray-600 text-gray-300 rounded-lg hover:border-gym-green hover:text-gym-green transition-colors">
            <i className="fas fa-print"></i>
            Print Article
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;