export interface WishlistItem {
  id: number;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  image: string;
  color: string;
  sizes: string[];
  rating: number;
  inStock: boolean;
  discount: number;
  category: string;
  addedDate: string;
}

export interface Toast {
  show: boolean;
  msg: string;
  type: 'success' | 'info' | 'error';
}

export type ViewMode = 'list' | 'grid';