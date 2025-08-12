"use client";

import React from "react";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroCarousel from "../components/main/HeroCarousel";
import PopularCatgories from "../components/main/PopularCatgories";
import WhyChooseUs from "../components/main/WhyChooseUs";
import TheBest from "../components/main/TheBest";
import '@fortawesome/fontawesome-free/css/all.css';
import Collection from "@/components/main/Collection";
import TopPick from "@/components/main/TopPick";

const MainPage = () => {
  return (
    <>

      <body className="bg-black text-white min-h-screen">
      <Header />
      <main className="pt-20">
    
    
      <HeroCarousel />
      <PopularCatgories />
      <WhyChooseUs/>
      <TheBest />
      <Collection />
      <TopPick/>

    </main>
    <Script src="/script.js" strategy="afterInteractive" />
    <Footer />
    </body>
    </>
  );  
};

export default MainPage;