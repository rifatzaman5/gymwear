"use client";

import React from 'react';
import Link from "next/link";
import { Toast as ToastType } from '../types/wishlist';

interface ToastProps extends ToastType {
  onClose: () => void;
}

export default function Toast({ show, msg, type, onClose }: ToastProps) {
  if (!show) return null;

  return (
    <div
      className={`fixed top-6 right-6 z-50 px-4 py-3 rounded-lg shadow-md ${
        type === "success"
          ? "bg-green-50 text-gray-800 border-l-4 border-green-400"
          : type === "info"
          ? "bg-blue-50 text-blue-800 border-l-4 border-blue-400"
          : "bg-red-50 text-red-700 border-l-4 border-red-400"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="font-semibold">{msg}</span>
        {type !== "error" && (
          <Link href="/cart" className="underline font-semibold">
            View cart
          </Link>
        )}
        <button
          onClick={onClose}
          className="ml-2 text-gray-400 hover:text-gray-600"
        >
          ×
        </button>
      </div>
    </div>
  );
}