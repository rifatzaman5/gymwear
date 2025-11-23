'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import CategoriesTab, { type Category, type CategoryWithCount } from '../components/CategoriesTab';
import { categoryService } from '../services/categoryService';
import { productService } from '../services/productService';
import { type Product } from '../components/AllProducts';

const CategoriesPage = () => {
  const router = useRouter();

  // Categories state
  const [categories, setCategories] = useState<Category[]>([]);
  const [catLoading, setCatLoading] = useState(false);
  const [catError, setCatError] = useState<string | null>(null);

  // Products for count calculation
  const [products, setProducts] = useState<Product[]>([]);

  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      setCatLoading(true);
      setCatError(null);
      try {
        const list = await categoryService.listCategories();
        setCategories(list as unknown as Category[]);
      } catch (e) {
        console.error('Failed to load categories', e);
        setCatError('Could not fetch categories from server.');
      } finally {
        setCatLoading(false);
      }
    };
    loadCategories();
  }, []);

  // Load products for counts
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const list = await productService.listProducts();
        setProducts(list as unknown as Product[]);
      } catch (e) {
        console.error('Failed to load products for counts', e);
      }
    };
    loadProducts();
  }, []);

  // Listen for openCreateCategory event from layout
  useEffect(() => {
    const handleOpenCreate = () => {
      router.push('/admin/products/categories/create');
    };
    window.addEventListener('openCreateCategory', handleOpenCreate);
    return () => window.removeEventListener('openCreateCategory', handleOpenCreate);
  }, [router]);

  const categoriesWithCount: CategoryWithCount[] = useMemo(
    () =>
      categories.map((cat) => {
        const categoryProducts = products.filter((p) => p.category === cat.name);
        const activeCount = categoryProducts.filter(p => p.status === 'published').length;
        const inactiveCount = categoryProducts.filter(p => p.status === 'draft').length;
        return {
          ...cat,
          count: categoryProducts.length,
          activeCount,
          inactiveCount,
        };
      }),
    [categories, products]
  );

  const openEditCategory = (id: string) => {
    router.push(`/admin/products/categories/edit/${id}`);
  };

  const handleDeleteCategory = async (id: string) => {
    const prev = categories;
    setCategories((p) => p.filter((c) => c.id !== id));
    try {
      await categoryService.deleteCategory(id);
    } catch (e) {
      console.error('Failed to delete category', e);
      setCategories(prev);
      alert('Failed to delete category');
    }
  };

  const handleToggleActiveCategory = async (id: string) => {
    const target = categories.find((c) => c.id === id);
    if (!target) return;
    const nextActive = !target.active;
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, active: nextActive } : c)));
    try {
      await categoryService.setActive(id, nextActive);
    } catch (e) {
      console.error('Failed to update category status', e);
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, active: !nextActive } : c)));
      alert('Failed to update category');
    }
  };

  const handleToggleFeaturedCategory = async (id: string) => {
    const target = categories.find((c) => c.id === id);
    if (!target) return;
    const nextFeatured = !target.featured;
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, featured: nextFeatured } : c)));
    try {
      await categoryService.setFeatured(id, nextFeatured);
    } catch (e) {
      console.error('Failed to update category featured status', e);
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, featured: !nextFeatured } : c)));
      alert('Failed to update category featured status');
    }
  };

  return (
    <>
      {catError && (
        <div className="rounded-md bg-yellow-50 p-4 border border-yellow-200">
          <p className="text-sm text-yellow-800">{catError}</p>
        </div>
      )}

      {catLoading ? (
        <div className="bg-white shadow sm:rounded-lg px-4 py-5 sm:p-6 text-sm text-gray-500">Loading categories…</div>
      ) : (
        <CategoriesTab
          categories={categoriesWithCount}
          onEdit={openEditCategory}
          onDelete={handleDeleteCategory}
          onToggleActive={handleToggleActiveCategory}
          onToggleFeatured={handleToggleFeaturedCategory}
        />
      )}
    </>
  );
};

export default CategoriesPage;
