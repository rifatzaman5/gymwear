// src/app/(routes)/admin/products/page.tsx
'use client';

import { useMemo, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import Tabs from './components/Tabs';
import AllProducts, { type Product } from './components/AllProducts';
import CategoriesTab, { type Category, type CategoryWithCount } from './components/CategoriesTab';
import CreateProductForm, { type NewProduct } from './components/CreateProductForm';
import CategoryModal, { type CategoryInput } from './components/CategoryModal';

const slugify = (str: string) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const ProductsPage = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'categories' | 'create'>('all');

  // Sample product data
  const [products, setProducts] = useState<Product[]>([
    {
      id: '1',
      name: 'Performance Training Shorts',
      category: 'Bottoms',
      price: 49.99,
      stock: 45,
      status: 'published',
      image: '/images/products/shorts.jpg',
    },
    {
      id: '2',
      name: 'Compression T-Shirt',
      category: 'Tops',
      price: 39.99,
      stock: 0,
      status: 'out_of_stock',
      image: '/images/products/shirt.jpg',
    },
    {
      id: '3',
      name: 'Yoga Pants',
      category: 'Bottoms',
      price: 59.99,
      stock: 15,
      status: 'published',
      image: '/images/products/yoga-pants.jpg',
    },
    {
      id: '4',
      name: 'Sports Bra',
      category: 'Tops',
      price: 34.99,
      stock: 8,
      status: 'published',
      image: '/images/products/sports-bra.jpg',
    },
    {
      id: '5',
      name: 'Running Shoes',
      category: 'Footwear',
      price: 129.99,
      stock: 0,
      status: 'out_of_stock',
      image: '/images/products/shoes.jpg',
    },
    {
      id: '6',
      name: 'Performance Training Shorts',
      category: 'Bottoms',
      price: 49.99,
      stock: 45,
      status: 'published',
      image: '/images/products/shorts.jpg',
    },
    {
      id: '10',
      name: 'Compression T-Shirt',
      category: 'Tops',
      price: 39.99,
      stock: 0,
      status: 'out_of_stock',
      image: '/images/products/shirt.jpg',
    },
    {
      id: '7',
      name: 'Yoga Pants',
      category: 'Bottoms',
      price: 59.99,
      stock: 15,
      status: 'published',
      image: '/images/products/yoga-pants.jpg',
    },
    {
      id: '8',
      name: 'Sports Bra',
      category: 'Tops',
      price: 34.99,
      stock: 8,
      status: 'published',
      image: '/images/products/sports-bra.jpg',
    },
    {
      id: '9',
      name: 'Running Shoes',
      category: 'Footwear',
      price: 129.99,
      stock: 0,
      status: 'out_of_stock',
      image: '/images/products/shoes.jpg',
    },
  ]);

  // Categories state (initialized from product categories once)
  const [categories, setCategories] = useState<Category[]>(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return unique.map((name, i) => ({
      id: `c-${i + 1}`,
      name,
      slug: slugify(name),
      description: '',
      active: true,
    }));
  });

  const categoriesWithCount: CategoryWithCount[] = useMemo(
    () =>
      categories.map((cat) => ({
        ...cat,
        count: products.filter((p) => p.category === cat.name).length,
      })),
    [categories, products]
  );

  const handleCreate = (data: NewProduct) => {
    const id = Date.now().toString();
    setProducts((prev) => [...prev, { id, ...data }]);
    setActiveTab('all');
  };

  // Category modal state and handlers
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categoryModalMode, setCategoryModalMode] = useState<'create' | 'edit'>('create');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const openCreateCategory = () => {
    setEditingCategory(null);
    setCategoryModalMode('create');
    setCategoryModalOpen(true);
  };

  const openEditCategory = (id: string) => {
    const cat = categories.find((c) => c.id === id) || null;
    setEditingCategory(cat);
    setCategoryModalMode('edit');
    setCategoryModalOpen(true);
  };

  const handleSubmitCategory = (data: CategoryInput) => {
    if (categoryModalMode === 'create') {
      const newCat: Category = {
        id: `c-${Date.now()}`,
        name: data.name,
        slug: data.slug || slugify(data.name),
        description: data.description,
        active: data.active,
      };
      setCategories((prev) => [newCat, ...prev]);
    } else if (editingCategory) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editingCategory.id
            ? { ...c, name: data.name, slug: data.slug || slugify(data.name), description: data.description, active: data.active }
            : c
        )
      );
    }
    setCategoryModalOpen(false);
  };

  const handleDeleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const handleToggleActiveCategory = (id: string) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  };

  return (
    <div className="space-y-6 overflow-x-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your product inventory and listings</p>
        </div>
        {activeTab === 'categories' ? (
          <button
            onClick={openCreateCategory}
            className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <FiPlus className="-ml-1 mr-2 h-5 w-5" />
            Add Category
          </button>
        ) : (
          <button
            onClick={() => setActiveTab('create')}
            className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <FiPlus className="-ml-1 mr-2 h-5 w-5" />
            Add Product
          </button>
        )}
      </div>

      <Tabs
        tabs={[
          { key: 'all', label: 'All Products', count: products.length },
          { key: 'categories', label: 'Categories', count: categories.length },
          { key: 'create', label: 'Create Product' },
        ]}
        activeKey={activeTab}
        onChange={(key) => setActiveTab(key as 'all' | 'categories' | 'create')}
      />

      {activeTab === 'all' && (
        <AllProducts
          products={products}
          onDelete={(id) => setProducts((prev) => prev.filter((p) => p.id !== id))}
        />
      )}
      {activeTab === 'categories' && (
        <CategoriesTab
          categories={categoriesWithCount}
          onEdit={openEditCategory}
          onDelete={handleDeleteCategory}
          onToggleActive={handleToggleActiveCategory}
        />
      )}
      {activeTab === 'create' && <CreateProductForm onCreate={handleCreate} />}

      <CategoryModal
        open={categoryModalOpen}
        mode={categoryModalMode}
        initial={editingCategory ? { name: editingCategory.name, description: editingCategory.description, active: editingCategory.active } : undefined}
        onClose={() => setCategoryModalOpen(false)}
        onSubmit={handleSubmitCategory}
      />
    </div>
  );
};

export default ProductsPage;