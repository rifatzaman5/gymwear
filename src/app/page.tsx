"use client";

import React from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import '@fortawesome/fontawesome-free/css/all.css';
import MainPage from "./(routes)/main/page";
import CartPage from "./(routes)/cart/page";

const Main = () => {
  const pathname = usePathname();
  
  return (
    <>
      <body className="bg-black text-white min-h-screen">
        <Header />
        {pathname === "/" && <MainPage />}
        {pathname === "/cart" && <CartPage />}
        <Script src="/script.js" strategy="afterInteractive" />
        <Footer />
      </body>
    </>
  );  
};

export default Main;