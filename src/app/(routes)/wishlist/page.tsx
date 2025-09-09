"use client";

import React, { useState, useEffect } from "react";
import { mockWishlistItems } from './data/mockData';
import { WishlistItem, Toast, ViewMode } from './types/wishlist';
import WishlistHeader from './components/WishlistHeader';
import BulkActions from './components/BulkActions';
import WishlistItemCard from './components/WishlistItemCard';
import WishlistItemList from './components/WishlistItemList';
import EmptyWishlist from './components/EmptyWishlist';
import WishlistStats from './components/WishlistStats';
import ToastComponent from './components/Toast';
import ContinueShopping from './components/ContinueShopping';

const WishlistPage: React.FC = () => {
  // State
  const [items, setItems] = useState<WishlistItem[]>(mockWishlistItems);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [toast, setToast] = useState<Toast>({
    show: false,
    msg: "",
    type: "success",
  });

  // Derived
  const totalSavings = items.reduce((acc, item) => acc + (item.originalPrice - item.price), 0);

  // Helpers
  const showToast = (msg: string, type: "success" | "info" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type }), 2500);
  };

  const handleSelectItem = (id: number) => {
    setSelectedItems((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSelectAll = () => {
    if (selectAll) setSelectedItems([]);
    else setSelectedItems(items.map((i) => i.id));
    setSelectAll(!selectAll);
  };

  const handleRemove = (id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    setSelectedItems((prev) => prev.filter((x) => x !== id));
    showToast("Removed from wishlist", "info");
  };

  const handleRemoveSelected = () => {
    if (!selectedItems.length) return;
    setItems((prev) => prev.filter((i) => !selectedItems.includes(i.id)));
    setSelectedItems([]);
    showToast("Selected items removed", "info");
  };

  const handleMoveToCart = (ids?: number[]) => {
    const targetIds = ids && ids.length ? ids : selectedItems;
    if (!targetIds.length) return;
    // Simulate add to cart
    showToast(`${targetIds.length} item(s) moved to cart`, "success");
  };

  const handleShareWishlist = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = `Check out my wishlist on SunLink!\n${url}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "My Wishlist", text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast("Wishlist link copied to clipboard", "success");
    } catch {
      showToast("Could not share wishlist", "error");
    }
  };

  // Sync selectAll state
  useEffect(() => {
    setSelectAll(items.length > 0 && selectedItems.length === items.length);
  }, [selectedItems, items.length]);

  const handleClearWishlist = () => {
    setItems([]);
    setSelectedItems([]);
    showToast("Wishlist cleared", "info");
  };

  return (
    <main className="pt-20 min-h-screen bg-white font-montserrat">
      <style jsx global>{`
        .font-sora {
          font-family: "Sora", sans-serif;
        }
        .font-manrope {
          font-family: "Manrope", sans-serif;
        }
        .font-montserrat {
          font-family: "Montserrat", sans-serif;
        }
        .text-custom-green {
          color: #bee304;
        }
        .bg-custom-green {
          background-color: #bee304;
        }
        .text-custom-gray-300 {
          color: #aeafb2;
        }
        .text-custom-gray-500 {
          color: #6a6b70;
        }
        .text-custom-gray-900 {
          color: #3b3b3e;
        }
        .border-custom-green {
          border-color: #bee304;
        }
      `}</style>

      <ToastComponent {...toast} onClose={() => setToast({ show: false, msg: "", type: toast.type })} />

      {/* Wishlist Section */}
      <section className="px-4 sm:px-6 lg:px-20 py-8 sm:py-12">
        <WishlistHeader
          itemCount={items.length}
          totalSavings={totalSavings}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onShare={handleShareWishlist}
          onClear={handleClearWishlist}
        />

        <BulkActions
          itemCount={items.length}
          selectedCount={selectedItems.length}
          selectAll={selectAll}
          onSelectAll={handleSelectAll}
          onMoveToCart={() => handleMoveToCart()}
          onRemoveSelected={handleRemoveSelected}
        />

        {/* Empty State */}
        {items.length === 0 && <EmptyWishlist />}

        {/* Wishlist Items - List View */}
        {items.length > 0 && viewMode === "list" && (
          <div className="space-y-4 sm:space-y-6">
            {items.map((item) => (
              <WishlistItemList
                key={item.id}
                item={item}
                isSelected={selectedItems.includes(item.id)}
                onSelect={handleSelectItem}
                onRemove={handleRemove}
                onMoveToCart={handleMoveToCart}
              />
            ))}
          </div>
        )}

        {/* Wishlist Items - Grid View */}
        {items.length > 0 && viewMode === "grid" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {items.map((item) => (
              <WishlistItemCard
                key={item.id}
                item={item}
                isSelected={selectedItems.includes(item.id)}
                onSelect={handleSelectItem}
                onRemove={handleRemove}
                onMoveToCart={handleMoveToCart}
              />
            ))}
          </div>
        )}

        {/* Continue Shopping */}
        {items.length > 0 && <ContinueShopping />}
      </section>

      <WishlistStats itemCount={items.length} totalSavings={totalSavings} />
    </main>
  );
};

export default WishlistPage;