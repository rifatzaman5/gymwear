"use client";

import React, { useState, useEffect } from "react";
import { wishlistService, type WishlistItemResponse } from './services/wishlistService';
import { toast } from '../../../helper/toastHelper';
import { Toast, ViewMode } from './types/wishlist';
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
  const [items, setItems] = useState<WishlistItemResponse[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastState, setToastState] = useState<Toast>({
    show: false,
    msg: "",
    type: "success",
  });

  // Derived
  const totalSavings = wishlistService.calculateSavings(items);

  // Fetch wishlist data on component mount
  useEffect(() => {
    fetchWishlistData();

    // Listen for wishlist updates
    const handleWishlistUpdate = () => {
      fetchWishlistData();
    };

    window.addEventListener('wishlistUpdated', handleWishlistUpdate);
    return () => window.removeEventListener('wishlistUpdated', handleWishlistUpdate);
  }, []);

  const fetchWishlistData = async () => {
    try {
      setLoading(true);
      setError(null);
      const wishlistData = await wishlistService.getWishlist();
      setItems(wishlistData);
    } catch (err) {
      console.error('Failed to fetch wishlist:', err);
      setError('Failed to load wishlist items');
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  // Helpers
  const showToast = (msg: string, type: "success" | "info" | "error" = "success") => {
    setToastState({ show: true, msg, type });
    setTimeout(() => setToastState({ show: false, msg: "", type }), 2500);
  };

  const handleSelectItem = (productId: string) => {
    setSelectedItems((prev) => (prev.includes(productId) ? prev.filter((x) => x !== productId) : [...prev, productId]));
  };

  const handleSelectAll = () => {
    if (selectAll) setSelectedItems([]);
    else setSelectedItems(items.map((i) => i.productId._id));
    setSelectAll(!selectAll);
  };

  const handleRemove = async (productId: string) => {
    try {
      const success = await wishlistService.removeFromWishlist(productId);
      if (success) {
        await fetchWishlistData();
        setSelectedItems((prev) => prev.filter((x) => x !== productId));
        showToast("Removed from wishlist", "info");
        
        // Trigger wishlist update event
        window.dispatchEvent(new CustomEvent('wishlistUpdated'));
      } else {
        showToast("Failed to remove item", "error");
      }
    } catch (error) {
      console.error('Error removing item:', error);
      showToast("Failed to remove item", "error");
    }
  };

  const handleRemoveSelected = async () => {
    if (!selectedItems.length) return;
    
    try {
      const success = await wishlistService.removeMultipleFromWishlist(selectedItems);
      if (success) {
        await fetchWishlistData();
        setSelectedItems([]);
        showToast("Selected items removed", "info");
        
        // Trigger wishlist update event
        window.dispatchEvent(new CustomEvent('wishlistUpdated'));
      } else {
        showToast("Failed to remove some items", "error");
      }
    } catch (error) {
      console.error('Error removing selected items:', error);
      showToast("Failed to remove selected items", "error");
    }
  };

  const handleMoveToCart = async (productIds?: string[]) => {
    const targetIds = productIds && productIds.length ? productIds : selectedItems;
    if (!targetIds.length) return;
    
    try {
      const selectedWishlistItems = items.filter(item => targetIds.includes(item.productId._id));
      const success = await wishlistService.moveToCart(selectedWishlistItems);
      
      if (success) {
        await fetchWishlistData();
        setSelectedItems([]);
        showToast(`${targetIds.length} item(s) moved to cart`, "success");
        
        // Trigger both cart and wishlist update events
        window.dispatchEvent(new CustomEvent('cartUpdated'));
        window.dispatchEvent(new CustomEvent('wishlistUpdated'));
      } else {
        showToast("Failed to move some items to cart", "error");
      }
    } catch (error) {
      console.error('Error moving items to cart:', error);
      showToast("Failed to move items to cart", "error");
    }
  };

  const handleShareWishlist = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = `Check out my wishlist on GymWear!\n${url}`;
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

  const handleClearWishlist = async () => {
    try {
      const success = await wishlistService.clearWishlist();
      if (success) {
        await fetchWishlistData();
        setSelectedItems([]);
        showToast("Wishlist cleared", "info");
        
        // Trigger wishlist update event
        window.dispatchEvent(new CustomEvent('wishlistUpdated'));
      } else {
        showToast("Failed to clear wishlist", "error");
      }
    } catch (error) {
      console.error('Error clearing wishlist:', error);
      showToast("Failed to clear wishlist", "error");
    }
  };

  // Sync selectAll state
  useEffect(() => {
    setSelectAll(items.length > 0 && selectedItems.length === items.length);
  }, [selectedItems, items.length]);

  if (loading) {
    return (
      <main className="pt-20 min-h-screen bg-white">
        <div className="px-4 sm:px-6 lg:px-20 py-8 sm:py-12">
          <div className="flex items-center justify-center py-20">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
              <span className="text-gray-600">Loading wishlist...</span>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="pt-20 min-h-screen bg-white">
        <div className="px-4 sm:px-6 lg:px-20 py-8 sm:py-12">
          <div className="text-center py-20">
            <div className="text-red-500 mb-4">Error loading wishlist</div>
            <div className="text-gray-500 text-sm mb-4">{error}</div>
            <button 
              onClick={fetchWishlistData}
              className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
            >
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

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

      <ToastComponent {...toastState} onClose={() => setToastState({ show: false, msg: "", type: toastState.type })} />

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
            {items.map((item) => {
              // Create adapter for existing component
              const adaptedItem = {
                id: parseInt(item.productId._id.slice(-8), 16), // Convert ObjectId to number for compatibility
                productId: item.productId._id, // Keep original ObjectId for links
                name: item.productId.name,
                price: item.productId.discountedPrice || item.productId.price,
                originalPrice: item.productId.price,
                discount: item.productId.discountedPrice ? 
                  Math.round(((item.productId.price - item.productId.discountedPrice) / item.productId.price) * 100) : 0,
                image: wishlistService.getImageUrl(item.productId.thumbnailUrl),
                inStock: item.productId.stock > 0,
                stockStatus: item.productId.stock > 0 ? "In Stock" : "Out of Stock",
                stockCount: item.productId.stock,
                brand: item.productId.category,
                category: item.productId.category,
                rating: 4.5, // Default rating
                reviews: 0, // Default reviews
                addedDate: new Date(item.addedAt).toLocaleDateString(),
                isFavorite: true,
                sizes: ['S', 'M', 'L', 'XL'], // Default sizes
                color: 'Default' // Default color
              };
              
              return (
                <WishlistItemList
                  key={item.productId._id}
                  item={adaptedItem}
                  isSelected={selectedItems.includes(item.productId._id)}
                  onSelect={() => handleSelectItem(item.productId._id)}
                  onRemove={() => handleRemove(item.productId._id)}
                  onMoveToCart={() => handleMoveToCart([item.productId._id])}
                />
              );
            })}
          </div>
        )}

        {/* Wishlist Items - Grid View */}
        {items.length > 0 && viewMode === "grid" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {items.map((item) => {
              // Create adapter for existing component
              const adaptedItem = {
                id: parseInt(item.productId._id.slice(-8), 16), // Convert ObjectId to number for compatibility
                productId: item.productId._id, // Keep original ObjectId for links
                name: item.productId.name,
                price: item.productId.discountedPrice || item.productId.price,
                originalPrice: item.productId.price,
                discount: item.productId.discountedPrice ? 
                  Math.round(((item.productId.price - item.productId.discountedPrice) / item.productId.price) * 100) : 0,
                image: wishlistService.getImageUrl(item.productId.thumbnailUrl),
                inStock: item.productId.stock > 0,
                stockStatus: item.productId.stock > 0 ? "In Stock" : "Out of Stock",
                stockCount: item.productId.stock,
                brand: item.productId.category,
                category: item.productId.category,
                rating: 4.5, // Default rating
                reviews: 0, // Default reviews
                addedDate: new Date(item.addedAt).toLocaleDateString(),
                isFavorite: true,
                sizes: ['S', 'M', 'L', 'XL'], // Default sizes
                color: 'Default' // Default color
              };
              
              return (
                <WishlistItemCard
                  key={item.productId._id}
                  item={adaptedItem}
                  isSelected={selectedItems.includes(item.productId._id)}
                  onSelect={() => handleSelectItem(item.productId._id)}
                  onRemove={() => handleRemove(item.productId._id)}
                  onMoveToCart={() => handleMoveToCart([item.productId._id])}
                />
              );
            })}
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