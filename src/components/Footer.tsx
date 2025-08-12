"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

const Footer = () => (
  <footer className="footer-main">
    <div className="footer-container">
      {/* Newsletter Section */}
      <section className="footer-newsletter-section">
        <div className="footer-newsletter-content">
          <div className="footer-newsletter-text">
            <h2 className="footer-main-heading">BECOME A PART OF THE PACK</h2>
            <form className="footer-email-form">
              <div className="footer-input-wrapper">
                <input
                  type="email"
                  className="footer-email-input"
                  placeholder="Enter your email"
                  required
                />
              </div>
              <button type="submit" className="footer-subscribe-button">
                <span className="footer-subscribe-text">Subscribe</span>
              </button>
            </form>
          </div>
        </div>
        <div className="footer-newsletter-image">
          <Image
            width={100}
            height={100}
            src="/images/hero.svg"
            alt="Newsletter Image"
            className="footer-image"
          />
        </div>
      </section>

      {/* Main Footer Links */}
      <section className="footer-links-section">
        <div className="footer-links-container">
          {/* Logo Section */}
          <div className="footer-logo-section">
            <div className="footer-logo-wrapper">
              <Link href="/" className="footer-logo-link">
                <Image
                  width={100}
                  height={100}
                  src="/images/logo.png"
                  alt="Company Logo"
                  className="footer-logo-image"
                />
              </Link>
            </div>
          </div>

          {/* Footer Links Content */}
          <div className="footer-links-content">
            {/* Shop Now Column */}
            <div className="footer-links-column">
              <h4 className="footer-column-heading">Shop now</h4>
              <nav className="footer-nav-links">
                <a href="#" className="footer-nav-link">Men</a>
                <a href="#" className="footer-nav-link">Women</a>
                <a href="#" className="footer-nav-link">Accessories</a>
                <a href="#" className="footer-nav-link">Modest workout clothes</a>
              </nav>
            </div>

            {/* Support Column */}
            <div className="footer-links-column">
              <h4 className="footer-column-heading">Support</h4>
              <nav className="footer-nav-links">
                <Link href="/contact-us" className="footer-nav-link">Help center</Link>
                <Link href="/checkout" className="footer-nav-link">Track my order</Link>
                <Link href="/contact-us" className="footer-nav-link">Delivery details</Link>
                <Link href="/faqs" className="footer-nav-link">FAQ&apos;s</Link>
              </nav>
            </div>

            {/* Social Column */}
            <div className="footer-links-column footer-social-column">
              <h4 className="footer-column-heading">Social</h4>
              <nav className="footer-nav-links">
                <a href="#" className="footer-social-link">
                  <i className="fab fa-instagram"></i>
                  <span>Instagram</span>
                </a>
                <a href="#" className="footer-social-link">
                  <i className="fab fa-facebook"></i>
                  <span>Facebook</span>
                </a>
                <a href="#" className="footer-social-link">
                  <i className="fab fa-youtube"></i>
                  <span>YouTube</span>
                </a>
              </nav>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom-section">
          <div className="footer-bottom-content">
            <p className="footer-copyright">
              <span className="footer-copyright-symbol">©</span>
              <span className="footer-copyright-year">2025</span>
              <span className="footer-copyright-text">
                SunLink INC all rights reserved
              </span>
            </p>
            <nav className="footer-legal-links">
              <Link href="/privacy-policy" className="footer-legal-link">Terms & Conditions</Link>
              <Link href="/privacy-policy" className="footer-legal-link">Privacy Policy</Link>
            </nav>
          </div>
        </div>
      </section>

      {/* Background Logo */}
      <div className="footer-background-logo">
        <img
          src="/images/logo.png"
          alt="Background Logo"
          className="footer-bg-logo-image"
        />
      </div>
    </div>
  </footer>
);

export default Footer;
