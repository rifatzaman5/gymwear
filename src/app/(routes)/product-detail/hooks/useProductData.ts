import { useState, useEffect } from 'react';
import { productDetailService } from '../services/productDetailService';
import { transformProductForUI, type ProductForUI } from '../types/product';

export const useProductData = (productId: string) => {
  const [product, setProduct] = useState<ProductForUI | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) return;

      try {
        setLoading(true);
        setError(null);

        const productData = await productDetailService.getProductDetail(productId);
        const transformedProduct = transformProductForUI(productData);
        setProduct(transformedProduct);

      } catch (err) {
        console.error('Failed to fetch product:', err);
        setError('Failed to load product details');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  return {
    product,
    loading,
    error
  };
};