"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaShoppingCart,
  FaHeart,
  FaArrowRight,
  FaBars,
  FaTimes,
} from "react-icons/fa";
import "@fortawesome/fontawesome-free/css/all.css";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState("shop");

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLinkClick = (linkName: string) => {
    setActiveLink(linkName);
    setIsMobileMenuOpen(false);
  };

  // Only routes that exist
  const routes = {
    shop: "/main",
    men: "/mens-wear",
    women: "/women-wear",
    contact:"/contact-us",
    blogs: "/blogs",
    wishlist: "/wishlist",
    cart: "/cart",
    auth: "/authentication",
    about: "/about-us",
    home: "/",
  };

  return (
    <header className="fixed w-full top-0 z-50">
      <nav className="nav-bar">
        {/* Brand Logo */}
        <div className="flex-shrink-0">
          <Link
            href={routes.home}
            className="logo no-underline hover:opacity-80 transition-opacity duration-300"
            onClick={() => handleLinkClick("shop")}
          >
            <Image
              src="/images/logo.png"
              alt="Logo"
              width={100}
              height={100}
              style={{ verticalAlign: "middle" }}
            />
          </Link>
        </div>

        {/* Desktop Menu */}
        <ul className="menu" role="menubar">
          <li className="nav-item" role="none">
            <Link
              href={routes.shop}
              className={`nav-link ${activeLink === "shop" ? "active" : ""}`}
              role="menuitem"
              aria-current={activeLink === "shop" ? "page" : undefined}
              onClick={() => handleLinkClick("shop")}
            >
              Shop
            </Link>
          </li>
          <li className="nav-item" role="none">
            <Link
              href={routes.men}
              className={`nav-link ${activeLink === "men" ? "active" : ""}`}
              role="menuitem"
              aria-current={activeLink === "men" ? "page" : undefined}
              onClick={() => handleLinkClick("men")}
            >
              Men
            </Link>
          </li>
          <li className="nav-item" role="none">
            <Link
              href={routes.women}
              className={`nav-link ${activeLink === "women" ? "active" : ""}`}
              role="menuitem"
              aria-current={activeLink === "women" ? "page" : undefined}
              onClick={() => handleLinkClick("women")}
            >
              Women
            </Link>
          </li>
           <li className="nav-item" role="none">
            <Link
              href={routes.blogs}
              className={`nav-link ${activeLink === "blogs" ? "active" : ""}`}
              role="menuitem"
              aria-current={activeLink === "blogs" ? "page" : undefined}
              onClick={() => handleLinkClick("blogs")}
            >
              Blog
            </Link>
          </li>
           <li className="nav-item" role="none">
            <Link
              href={routes.contact}
              className={`nav-link ${activeLink === "contact" ? "active" : ""}`}
              role="menuitem"
              aria-current={activeLink === "contact" ? "page" : undefined}
              onClick={() => handleLinkClick("contact")}
            >
              Contact 
            </Link>
          </li>
           <li className="nav-item" role="none">
            <Link
              href={routes.about}
              className={`nav-link ${activeLink === "about" ? "active" : ""}`}
              role="menuitem"
              aria-current={activeLink === "about" ? "page" : undefined}
              onClick={() => handleLinkClick("about")}
            >
              About 
            </Link>
          </li>
        </ul>

        {/* Right Section */}
        <div className="right-section">
          <Link
            href={routes.wishlist}
            className="icon-button relative"
            aria-label="Wishlist"
            title="View Wishlist"
            onClick={() => handleLinkClick("wishlist")}
          >
            <FaHeart size={20} aria-hidden="true" />
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold">
              0
            </span>
          </Link>

          <Link
            href={routes.cart}
            className="icon-button relative"
            aria-label="Shopping Cart"
            title="View Cart"
            onClick={() => handleLinkClick("cart")}
          >
            <FaShoppingCart size={20} aria-hidden="true" />
            <span className="absolute -top-2 -right-2 bg-green-500 text-black text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold">
              2
            </span>
          </Link>

          <Link
            href={routes.auth}
            className="cta-button for-mobile hidden md:flex"
            aria-label="Sign In or Sign Up"
            onClick={() => handleLinkClick("auth")}
          >
            <span className="cta-text">Sign In / Sign Up</span>
            <FaArrowRight size={15} aria-hidden="true" className="text-black" />
          </Link>

          <button
            className="mobile-menu-button lg:hidden"
            onClick={toggleMobileMenu}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <div className={`mobile-menu ${isMobileMenuOpen ? "active" : ""}`} role="menu">
          <ul className="flex flex-col">
            <li className="mobile-nav-item" role="none">
              <Link
                href={routes.shop}
                className={`mobile-nav-link ${activeLink === "shop" ? "active" : ""}`}
                role="menuitem"
                onClick={() => handleLinkClick("shop")}
              >
                Shop
              </Link>
            </li>
            <li className="mobile-nav-item" role="none">
              <Link
                href={routes.men}
                className={`mobile-nav-link ${activeLink === "men" ? "active" : ""}`}
                role="menuitem"
                onClick={() => handleLinkClick("men")}
              >
                Men
              </Link>
            </li>
            <li className="mobile-nav-item" role="none">
              <Link
                href={routes.women}
                className={`mobile-nav-link ${activeLink === "women" ? "active" : ""}`}
                role="menuitem"
                onClick={() => handleLinkClick("women")}
              >
                Women
              </Link>
            </li>

            {/* Quick links */}
            <li className="mobile-nav-item mt-3" role="none">
              <Link
                href={routes.wishlist}
                className="mobile-nav-link"
                role="menuitem"
                onClick={() => handleLinkClick("wishlist")}
              >
                <i className="far fa-heart mr-2" />
                Wishlist
              </Link>
            </li>
            <li className="mobile-nav-item" role="none">
              <Link
                href={routes.cart}
                className="mobile-nav-link"
                role="menuitem"
                onClick={() => handleLinkClick("cart")}
              >
                <i className="fas fa-shopping-cart mr-2" />
                Cart
              </Link>
            </li>
          </ul>

          <div className="mt-6 pt-6 border-t border-gray-700">
            <Link
              href={routes.auth}
              className="cta-button w-full justify-center"
              aria-label="Sign In or Sign Up"
              onClick={() => handleLinkClick("auth")}
            >
              <span className="cta-text">Sign In / Sign Up</span>
              <FaArrowRight size={15} aria-hidden="true" className="text-black" />
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;