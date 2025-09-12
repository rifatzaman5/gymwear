export interface Category {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  thumbnail?: string;
  banner?: string;
  thumbnailUrl?: string;
  bannerUrl?: string;
  productCount?: number;
  isActive?: boolean;
}

export interface CategoriesResponse {
  success?: boolean;
  data: Category[];
}

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export const categoryService = {
  async getAllCategories(): Promise<Category[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/categories/public`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch categories: ${response.status}`);
      }

      const data = await response.json();
      return data.data || data || [];
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      throw error;
    }
  },

  async getFeaturedCategories(): Promise<Category[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/categories/featured-with-products`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch featured categories: ${response.status}`);
      }

      const data = await response.json();
      return data.data || data || [];
    } catch (error) {
      console.error('Failed to fetch featured categories:', error);
      throw error;
    }
  },

  async getCategoryById(id: string): Promise<Category> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/categories/${id}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch category: ${response.status}`);
      }

      const data = await response.json();
      return data.data || data;
    } catch (error) {
      console.error('Failed to fetch category:', error);
      throw error;
    }
  },

  getCategoryImage(category: Category): string {
    // Priority: thumbnailUrl -> thumbnail -> bannerUrl -> banner -> fallback
    const imageUrl = category.thumbnailUrl || category.thumbnail || category.bannerUrl || category.banner;
    
    if (!imageUrl) {
      return '/images/gym-5.svg'; // fallback image
    }
    
    // If it's already a full URL, return as is
    if (imageUrl.startsWith('http')) {
      return imageUrl;
    }
    
    // Otherwise, prepend the backend URL
    return `${API_BASE_URL}${imageUrl}`;
  }
};