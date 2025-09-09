"use client";

import React from 'react';
import Link from "next/link";

export default function ContinueShopping() {
  return (
    <div className="mt-12 sm:mt-16 text-center">
      <Link
        href="/main"
        className="inline-flex items-center px-6 sm:px-8 py-3 sm:py-4 border-2 border-gray-300 rounded-lg text-custom-gray-900 font-semibold hover:border-custom-green hover:text-custom-green transition-colors font-sora text-sm sm:text-base lg:text-lg"
      >
        <i className="fas fa-arrow-left mr-2 sm:mr-3" />
        <span>Continue Shopping</span>
      </Link>
    </div>
  );
}