"use client";

import React from "react";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroCarousel from "../components/main/HeroCarousel";


const MainPage = () => {
  return (
    <>

      <body className="bg-black text-white min-h-screen">
      <Header />
      <main className="pt-24">
    
    
      <HeroCarousel />

    </main>
    <Script src="/script.js" strategy="afterInteractive" />
    <Footer />
    </body>
    </>
  );  
};

export default MainPage;