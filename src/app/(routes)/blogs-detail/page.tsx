"use client";

import React from "react";
import HeroSection from "./components/HeroSection";
import MainContent from "./components/MainContent";
import Sidebar from "./components/Sidebar";
import Comments from "./components/Comments";
import RelatedArticles from "./components/RelatedArticles";

const BlogDetailPage = () => {
  // Article data - in real implementation, this would come from props or API
  const articleData = {
    title: "Ultimate Push Day Workout",
    content: `
      <div class="prose prose-lg max-w-none text-white">
        <p class="text-xl text-gray-300 mb-8">Master your chest, shoulders, and triceps with this comprehensive push day routine designed for maximum muscle growth and strength gains.</p>

        <h2 class="text-2xl font-bold mb-6 text-green-500">Introduction</h2>
        <p class="text-gray-300 mb-6">Push day workouts are one of the most effective ways to build upper body strength and muscle mass. By focusing on pushing movements, you'll target your chest, shoulders, and triceps in a systematic way that promotes balanced development and prevents overuse injuries.</p>

        <p class="text-gray-300 mb-6">This workout is designed for intermediate to advanced lifters who want to maximize their push day training. Each exercise has been carefully selected to complement the others, creating a synergistic effect that will challenge your muscles and promote growth.</p>

        <h2 class="text-2xl font-bold mb-6 text-green-500">The Science Behind Push Training</h2>
        <p class="text-gray-300 mb-6">Push movements are compound exercises that involve multiple muscle groups working together. When you perform a bench press, for example, your chest muscles are the primary movers, but your shoulders and triceps also contribute significantly to the movement.</p>

        <p class="text-gray-300 mb-6">This multi-muscle approach allows you to lift heavier weights and create more overall muscle stimulation compared to isolation exercises alone. Research shows that compound movements like those in this push workout can lead to greater strength gains and muscle growth when compared to isolation-only training programs.</p>

        <h2 class="text-2xl font-bold mb-6 text-green-500">Pre-Workout Preparation</h2>
        <p class="text-gray-300 mb-6">Before diving into the workout, proper preparation is essential. Start with a dynamic warm-up that includes arm circles, shoulder dislocations with a resistance band, and light pushing movements to activate the muscles you'll be training.</p>

        <p class="text-gray-300 mb-6">Make sure you've eaten a balanced meal 2-3 hours before training, and consider having a light snack 30-60 minutes before your workout if needed. Hydration is also crucial - aim to drink water throughout the day and have some available during your training session.</p>
      </div>
    `,
    backgroundImage: "/images/hero.svg",
    category: { name: "Workout Guide" },
    author: {
      name: "Mike Johnson",
      avatar: "/images/gym-1.svg"
    },
    readingTime: "8 min read",
    publishDate: "Dec 15, 2024",
    views: 12500
  };

  const workoutOverview = {
    duration: "60-75 minutes",
    difficulty: "Intermediate",
    equipment: "Barbell, Dumbbells, Cable Machine",
    targetMuscles: ["Chest", "Shoulders", "Triceps"]
  };

  const exercises = [
    {
      name: "Barbell Bench Press",
      image: "/images/gym-2.svg",
      sets: "4 sets",
      reps: "6-8 reps",
      rest: "3-4 min",
      tips: "Keep your feet planted, core tight, and control the descent. Drive through your feet on the press."
    },
    {
      name: "Overhead Press",
      image: "/images/gym-3.svg",
      sets: "4 sets",
      reps: "8-10 reps",
      rest: "2-3 min",
      tips: "Keep your core braced and avoid arching your back. Press the bar in a straight line overhead."
    },
    {
      name: "Incline Dumbbell Press",
      image: "/images/gym-4.svg",
      sets: "3 sets",
      reps: "10-12 reps",
      rest: "2-3 min",
      tips: "Set the bench to 30-45 degrees. Focus on squeezing your chest at the top of the movement."
    },
    {
      name: "Dips",
      image: "/images/gym-5.svg",
      sets: "3 sets",
      reps: "8-12 reps",
      rest: "2 min",
      tips: "Lean slightly forward to target the chest more. Keep your elbows close to your body."
    }
  ];

  return (
    <div className="min-h-screen gym-blog-custom-bg-dark text-white">
      {/* Hero Section */}
      <HeroSection
        title={articleData.title}
        backgroundImage={articleData.backgroundImage}
        category={articleData.category}
        author={articleData.author}
        readingTime={articleData.readingTime}
        publishDate={articleData.publishDate}
        views={articleData.views}
      />

      {/* Main Content Section */}
      <section className="px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-20">
        <div className="mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            {/* Article Content */}
            <div className="lg:col-span-3">
              <MainContent
                content={articleData.content}
                workoutOverview={workoutOverview}
                exercises={exercises}
              />
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Sidebar />
            </div>
          </div>
        </div>
      </section>

      {/* Comments Section */}
      <section className="px-4 sm:px-6 lg:px-20 py-12">
        <div className="max-w-4xl mx-auto">
          <Comments />
        </div>
      </section>

      {/* Related Articles */}
      <RelatedArticles currentArticleId="current-article" />
    </div>
  );
};

export default BlogDetailPage;