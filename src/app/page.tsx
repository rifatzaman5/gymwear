"use client";

import React from "react";
import Head from "next/head";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroCarousel from "./HeroCarousel";



const MainPage = () => {
  return (
    <>

      <Head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Modern Fashion Store</title>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </Head>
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