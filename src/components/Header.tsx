import React from "react";
import Image from "next/image";
import { FaShoppingCart, FaHeart, FaArrowRight } from "react-icons/fa";

const Header = () => (
  <header className="fixed w-full top-0 z-50">
    <nav className="nav-bar">
      {/* Brand Logo */}
      <div className="flex-shrink-0">
        <a
          href="#"
          className="logo no-underline hover:opacity-80 transition-opacity duration-300"
        >
          <Image
            src="/images/logo.png"
            alt="Logo"
            width={100}
            height={100}
            style={{ height: "1em", verticalAlign: "middle" }}
          />
        </a>
      </div>

      <ul className="menu" role="menubar">
        <li className="nav-item" role="none">
          <a
            href="#shop"
            className="nav-link active"
            role="menuitem"
            aria-current="page"
          >
            Shop
          </a>
        </li>
        <li className="nav-item" role="none">
          <a href="#sale" className="nav-link" role="menuitem">
            Sale
          </a>
        </li>
        <li className="nav-item" role="none">
          <a href="/men" className="nav-link" role="menuitem">
            Men
          </a>
        </li>
        <li className="nav-item" role="none">
          <a href="/women" className="nav-link" role="menuitem">
            Women
          </a>
        </li>
        <li className="nav-item" role="none">
          <a href="#accessories" className="nav-link" role="menuitem">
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
          className="cta-button hidden md:flex"
          aria-label="Sign In or Sign Up"
        >
          <span className="cta-text">Sign In / Sign Up</span>
          <FaArrowRight size={20} aria-hidden="true" />
        </button>

        <button
          className="mobile-menu-button lg:hidden"
          id="mobile-menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded="false"
        >
          <i className="fas fa-bars"></i>
        </button>
      </div>

      <div className="mobile-menu" id="mobile-menu" role="menu">
        <ul className="flex flex-col">
          <li className="mobile-nav-item" role="none">
            <a href="#shop" className="mobile-nav-link active" role="menuitem">
              Shop
            </a>
          </li>
          <li className="mobile-nav-item" role="none">
            <a href="#sale" className="mobile-nav-link" role="menuitem">
              Sale
            </a>
          </li>
          <li className="mobile-nav-item" role="none">
            <a href="/men" className="mobile-nav-link" role="menuitem">
              Men
            </a>
          </li>
          <li className="mobile-nav-item" role="none">
            <a href="/women" className="mobile-nav-link" role="menuitem">
              Women
            </a>
          </li>
          <li className="mobile-nav-item" role="none">
            <a href="#accessories" className="mobile-nav-link" role="menuitem">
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
            <FaArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </nav>
  </header>
);

export default Header;
