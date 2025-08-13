"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaShoppingCart, FaHeart, FaArrowRight, FaBars, FaTimes } from "react-icons/fa";
import '@fortawesome/fontawesome-free/css/all.css';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState('shop');

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLinkClick = (linkName: string) => {
    setActiveLink(linkName);
    setIsMobileMenuOpen(false); // Close mobile menu when link is clicked
  };

  return (
  <header className="fixed w-full top-0 z-50">
    <nav className="nav-bar">
      {/* Brand Logo */}
      <div className="flex-shrink-0">
        <Link
          href="/"
          className="logo no-underline hover:opacity-80 transition-opacity duration-300"
        >
          <Image
            src="/images/logo.png"
            alt="Logo"
            width={100}
            height={100}
            style={{  verticalAlign: "middle" }}
          />
        </Link>
      </div>

      <ul className="menu" role="menubar">
        <li className="nav-item" role="none">
          <a
            href="#shop"
            className={`nav-link ${activeLink === 'shop' ? 'active' : ''}`}
            role="menuitem"
            aria-current={activeLink === 'shop' ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('shop');
            }}
          >
            Shop
          </a>
        </li>
        <li className="nav-item" role="none">
          <a 
            href="#sale" 
            className={`nav-link ${activeLink === 'sale' ? 'active' : ''}`} 
            role="menuitem"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('sale');
            }}
          >
            Sale
          </a>
        </li>
        <li className="nav-item" role="none">
          <a 
            href="/men" 
            className={`nav-link ${activeLink === 'men' ? 'active' : ''}`} 
            role="menuitem"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('men');
            }}
          >
            Men
          </a>
        </li>
        <li className="nav-item" role="none">
          <a 
            href="/women" 
            className={`nav-link ${activeLink === 'women' ? 'active' : ''}`} 
            role="menuitem"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('women');
            }}
          >
            Women
          </a>
        </li>
        <li className="nav-item" role="none">
          <a 
            href="#accessories" 
            className={`nav-link ${activeLink === 'accessories' ? 'active' : ''}`} 
            role="menuitem"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('accessories');
            }}
          >
            Accessories
          </a>
        </li>
      </ul>

      <div className="right-section">
        <button
          className="icon-button relative"
          aria-label="Wishlist"
          title="View Wishlist"
        >
          <FaHeart size={20} aria-hidden="true" />
          <span
            className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold"
          >
            0
          </span>
        </button>

        <button
          className="icon-button relative"
          aria-label="Shopping Cart"
          title="View Cart"
        >
          <FaShoppingCart size={20} aria-hidden="true" />
          <span
            className="absolute -top-2 -right-2 bg-green-500 text-black text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold"
          >
            2
          </span>
        </button>

        <button
          className="cta-button for-mobile hidden md:flex"
          aria-label="Sign In or Sign Up"
        >
          <span className="cta-text">Sign In / Sign Up</span>
          <FaArrowRight size={15} aria-hidden="true" className="text-black" />
        </button>

        <button
          className="mobile-menu-button lg:hidden"
          onClick={toggleMobileMenu}
          aria-label="Toggle navigation menu"
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? (
            <FaTimes size={20} />
          ) : (
            <FaBars size={20} />
          )}
        </button>
      </div>

      <div 
        className={`mobile-menu ${isMobileMenuOpen ? 'active' : ''}`} 
        role="menu"
      >
        <ul className="flex flex-col">
          <li className="mobile-nav-item" role="none">
            <a 
              href="#shop" 
              className={`mobile-nav-link ${activeLink === 'shop' ? 'active' : ''}`} 
              role="menuitem"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('shop');
              }}
            >
              Shop
            </a>
          </li>
          <li className="mobile-nav-item" role="none">
            <a 
              href="#sale" 
              className={`mobile-nav-link ${activeLink === 'sale' ? 'active' : ''}`} 
              role="menuitem"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('sale');
              }}
            >
              Sale
            </a>
          </li>
          <li className="mobile-nav-item" role="none">
            <a 
              href="/men" 
              className={`mobile-nav-link ${activeLink === 'men' ? 'active' : ''}`} 
              role="menuitem"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('men');
              }}
            >
              Men
            </a>
          </li>
          <li className="mobile-nav-item" role="none">
            <a 
              href="/women" 
              className={`mobile-nav-link ${activeLink === 'women' ? 'active' : ''}`} 
              role="menuitem"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('women');
              }}
            >
              Women
            </a>
          </li>
          <li className="mobile-nav-item" role="none">
            <a 
              href="#accessories" 
              className={`mobile-nav-link ${activeLink === 'accessories' ? 'active' : ''}`} 
              role="menuitem"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('accessories');
              }}
            >
              Accessories
            </a>
          </li>
        </ul>

        <div className="mt-6 pt-6 border-t border-gray-700">
          <button
            className="cta-button w-full justify-center"
            aria-label="Sign In or Sign Up"
          >
            <span className="cta-text">Sign In / Sign Up</span>
            <FaArrowRight size={15} aria-hidden="true" className="text-black" />
          </button>
        </div>
      </div>
    </nav>
  </header>
  );
};

export default Header;