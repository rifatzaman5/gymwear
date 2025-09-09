"use client";

import React from 'react';
import Link from "next/link";

export default function EmptyWishlist() {
  return (
    <div className="text-center py-12 sm:py-16 bg-gray-50 rounded-xl border">
      <div className="w-24 h-24 mx-auto mb-6 bg-white rounded-full flex items-center justify-center shadow">
        <i className="far fa-heart text-3xl text-custom-gray-300" />
      </div>
      <h3 className="text-xl font-bold text-black mb-2">Your wishlist is empty</h3>
      <p className="text-custom-gray-500 mb-6">Save your favorite products to shop later</p>
      <Link
        href="/main"
        className="inline-flex items-center px-6 py-3 bg-custom-green text-black font-semibold rounded-lg hover:bg-green-400"
      >
        <i className="fas fa-shopping-bag mr-2" />
        Continue Shopping
      </Link>
    </div>
  );
}