/**
 * Helper function to create URL-friendly slugs from text
 */
export const slugify = (text: string): string =>
  text.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");

/**
 * Format currency values for display
 */
export const formatCurrency = (value: number): string => `Rs ${value.toLocaleString()}`;

/**
 * Calculate savings amount between original and sale price
 */
export const calculateSavings = (originalPrice: number, salePrice: number): number => originalPrice - salePrice;

/**
 * Calculate discount percentage
 */
export const calculateDiscountPercentage = (originalPrice: number, salePrice: number): number => {
  if (originalPrice <= 0) return 0;
  return Math.round(((originalPrice - salePrice) / originalPrice) * 100);
};

/**
 * Check if an array is empty
 */
export const isEmpty = (array: unknown[]): boolean => array.length === 0;

/**
 * Generate unique ID for new items
 */
export const generateId = (): number => Date.now() + Math.floor(Math.random() * 1000);