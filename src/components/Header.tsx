"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaShoppingCart, FaHeart, FaArrowRight, FaBars, FaTimes } from "react-icons/fa";
import "@fortawesome/fontawesome-free/css/all.css";
import { getCurrentUser, removeToken } from "@/helper/helper";
import { cartService } from "../app/(routes)/cart/services/cartService";
import { wishlistService } from "../app/(routes)/wishlist/services/wishlistService";
import { featuredCategoriesService, FeaturedCategoryWithProducts } from "../app/(routes)/main/services/featuredCategoriesService";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [mounted, setMounted] = useState(false);
  const [cartCount, setCartCount] = useState<number>(0);
  const [wishlistCount, setWishlistCount] = useState<number>(0);
  const [featuredCategories, setFeaturedCategories] = useState<FeaturedCategoryWithProducts[]>([]);
  const pathname = usePathname();
  const router = useRouter();

  const toggleMobileMenu = () => setIsMobileMenuOpen((s) => !s);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  // Fetch cart and wishlist counts
  const updateCounts = async () => {
    if (!mounted || !isLoggedIn) {
      setCartCount(0);
      setWishlistCount(0);
      return;
    }

    try {
      // Get cart count
      const cartData = await cartService.getCart();
      const cartTotal = cartService.calculateCartTotals(cartData?.items || []);
      setCartCount(cartTotal.itemCount);

      // Get wishlist count
      const wishlistData = await wishlistService.getWishlist();
      setWishlistCount(wishlistData.length);
    } catch (error) {
      console.error('Error fetching counts:', error);
      // Keep existing counts on error
    }
  };

  const handleLogout = () => {
    try {
      removeToken();
      setIsLoggedIn(false);
    } finally {
      closeMobileMenu();
      router.replace("/");
      // Ensure components re-render to reflect auth change
      router.refresh();
    }
  };

  // Initialize auth state after mount to prevent hydration issues
  useEffect(() => {
    setMounted(true);
    setIsLoggedIn(!!getCurrentUser());
  }, []);

  // Fetch featured categories
  const fetchFeaturedCategories = async () => {
    try {
      const categories = await featuredCategoriesService.getFeaturedCategoriesWithProductsSmart();
      setFeaturedCategories(categories);
    } catch (error) {
      console.error('Error fetching featured categories:', error);
    }
  };

  // Update counts when auth state changes
  useEffect(() => {
    updateCounts();
  }, [mounted, isLoggedIn]);

  // Fetch featured categories on mount
  useEffect(() => {
    if (mounted) {
      fetchFeaturedCategories();
    }
  }, [mounted]);

  // Keep auth state in sync across tabs and navigations
  useEffect(() => {
    if (!mounted) return;
    
    const update = () => setIsLoggedIn(!!getCurrentUser());
    window.addEventListener("focus", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("focus", update);
      window.removeEventListener("storage", update);
    };
  }, [mounted]);

  // Listen for cart and wishlist updates
  useEffect(() => {
    if (!mounted) return;

    const handleCartUpdate = () => {
      console.log('🔄 Header: Cart update event received');
      updateCounts();
    };

    const handleWishlistUpdate = () => {
      console.log('❤️ Header: Wishlist update event received');
      updateCounts();
    };

    window.addEventListener('cartUpdated', handleCartUpdate);
    window.addEventListener('cartCleared', handleCartUpdate);
    window.addEventListener('wishlistUpdated', handleWishlistUpdate);
    window.addEventListener('wishlistCleared', handleWishlistUpdate);

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
      window.removeEventListener('cartCleared', handleCartUpdate);
      window.removeEventListener('wishlistUpdated', handleWishlistUpdate);
      window.removeEventListener('wishlistCleared', handleWishlistUpdate);
    };
  }, [mounted]);

  // Only routes that exist
  const routes = {
    shop: "/main",
    men: "/mens-wear",
    women: "/women-wear",
    blogs: "/blogs",
    contact: "/contact-us",
    about: "/about-us",
    wishlist: "/wishlist",
    cart: "/cart",
    auth: "/authentication",
    home: "/",
    userDetails: "/user-detail",
  };

  // Create navigation items from featured categories and static pages
  const navItems = [
    { key: "shop", label: "Shop", href: routes.shop },
    ...featuredCategories.map(category => ({
      key: category.slug,
      label: category.name,
      href: `/products?category=${category.slug}`
    })),
    { key: "blogs", label: "Blog", href: routes.blogs },
    { key: "contact", label: "Contact", href: routes.contact },
    { key: "about", label: "About", href: routes.about },
  ];

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="fixed w-full top-0 z-50">
      <nav className="nav-bar">
        {/* Brand Logo */}
        <div className="flex-shrink-0">
          <Link
            href={routes.home}
            className="logo no-underline hover:opacity-80 transition-opacity duration-300"
            onClick={closeMobileMenu}
            aria-label="Go to homepage"
          >
            <Image src="/images/logo.png" alt="Logo" width={100} height={100} style={{ verticalAlign: "middle" }} />
          </Link>
        </div>

        {/* Desktop Menu */}
        <ul className="menu" role="menubar">
          {navItems.map((item) => (
            <li key={item.key} className="nav-item" role="none">
              <Link
                href={item.href}
                className={`nav-link ${isActive(item.href) ? "active" : ""}`}
                role="menuitem"
                aria-current={isActive(item.href) ? "page" : undefined}
                onClick={closeMobileMenu}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right Section */}
        <div className="right-section">
          <Link
            href={routes.wishlist}
            className="icon-button relative"
            aria-label="Wishlist"
            title="View Wishlist"
            onClick={closeMobileMenu}
          >
            <FaHeart size={20} aria-hidden="true" />
            {wishlistCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href={routes.cart}
            className="icon-button relative"
            aria-label="Shopping Cart"
            title="View Cart"
            onClick={closeMobileMenu}
          >
            <FaShoppingCart size={20} aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-green-500 text-black text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold">
                {cartCount}
              </span>
            )}
          </Link>

          {!mounted ? (
            // Show default state during SSR/hydration to prevent mismatch
            <Link
              href={routes.auth}
              className="cta-button for-mobile hidden md:flex"
              aria-label="Sign In or Sign Up"
              onClick={closeMobileMenu}
            >
              <span className="cta-text">Sign In / Sign Up</span>
              <FaArrowRight size={15} aria-hidden="true" className="text-black" />
            </Link>
          ) : isLoggedIn ? (
            <>
              <Link
                href={routes.userDetails}
                className="cta-button for-mobile hidden md:flex"
                aria-label="View your account"
                onClick={closeMobileMenu}
              >
                <span className="cta-text">My Account</span>
                <FaArrowRight size={15} aria-hidden="true" className="text-black" />
              </Link>
              <button
                type="button"
                className="cta-button for-mobile hidden md:flex ml-2"
                aria-label="Logout"
                onClick={handleLogout}
              >
                <span className="cta-text">Logout</span>
                <i className="fas fa-sign-out-alt ml-2" aria-hidden="true" />
              </button>
            </>
          ) : (
            <Link
              href={routes.auth}
              className="cta-button for-mobile hidden md:flex"
              aria-label="Sign In or Sign Up"
              onClick={closeMobileMenu}
            >
              <span className="cta-text">Sign In / Sign Up</span>
              <FaArrowRight size={15} aria-hidden="true" className="text-black" />
            </Link>
          )}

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
            {navItems.map((item) => (
              <li key={item.key} className="mobile-nav-item" role="none">
                <Link
                  href={item.href}
                  className={`mobile-nav-link ${isActive(item.href) ? "active" : ""}`}
                  role="menuitem"
                  onClick={closeMobileMenu}
                >
                  {item.label}
                </Link>
              </li>
            ))}

            {/* Quick links */}
            <li className="mobile-nav-item mt-3" role="none">
              <Link href={routes.wishlist} className="mobile-nav-link" role="menuitem" onClick={closeMobileMenu}>
                <i className="far fa-heart mr-2" />
                Wishlist
              </Link>
            </li>
            <li className="mobile-nav-item" role="none">
              <Link href={routes.cart} className="mobile-nav-link" role="menuitem" onClick={closeMobileMenu}>
                <i className="fas fa-shopping-cart mr-2" />
                Cart
              </Link>
            </li>
          </ul>

          <div className="mt-6 pt-6 border-t border-gray-700">
            {!mounted ? (
              // Show default state during SSR/hydration to prevent mismatch
              <Link
                href={routes.auth}
                className="cta-button w-full justify-center"
                aria-label="Sign In or Sign Up"
                onClick={closeMobileMenu}
              >
                <span className="cta-text">Sign In / Sign Up</span>
                <FaArrowRight size={15} aria-hidden="true" className="text-black" />
              </Link>
            ) : isLoggedIn ? (
              <>
                <Link
                  href={routes.userDetails}
                  className="cta-button w-full justify-center mb-3"
                  aria-label="View your account"
                  onClick={closeMobileMenu}
                >
                  <span className="cta-text">My Account</span>
                  <FaArrowRight size={15} aria-hidden="true" className="text-black" />
                </Link>
                <button
                  type="button"
                  className="cta-button w-full justify-center"
                  aria-label="Logout"
                  onClick={handleLogout}
                >
                  <span className="cta-text">Logout</span>
                  <i className="fas fa-sign-out-alt ml-2" aria-hidden="true" />
                </button>
              </>
            ) : (
              <Link
                href={routes.auth}
                className="cta-button w-full justify-center"
                aria-label="Sign In or Sign Up"
                onClick={closeMobileMenu}
              >
                <span className="cta-text">Sign In / Sign Up</span>
                <FaArrowRight size={15} aria-hidden="true" className="text-black" />
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;