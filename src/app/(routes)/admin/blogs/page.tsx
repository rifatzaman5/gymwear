// src/app/(routes)/admin/blogs/page.tsx
'use client';

import { useMemo, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import Tabs from '../products/components/Tabs';
import CategoriesTab, { type Category, type CategoryWithCount } from './components/CategoriesTab';
import CategoryModal, { type CategoryInput } from '../products/components/CategoryModal';
import AllBlogs, { type Blog } from './components/AllBlogs';
import CreateBlogForm, { type NewBlog } from './components/CreateBlogForm';

const slugify = (str: string) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const BlogsPage = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'categories' | 'create'>('all');

  // Sample blog data
  const [blogs, setBlogs] = useState<Blog[]>([
    { id: 'b1', title: '10 Tips to Improve Your Workout', category: 'Training', status: 'published', image: '/images/gym-blog-1.svg' },
    { id: 'b2', title: 'Nutrition Basics for Athletes', category: 'Nutrition', status: 'draft', image: '/images/gym-blog-2.svg' },
    { id: 'b3', title: 'How to Choose Running Shoes', category: 'Gear', status: 'published', image: '/images/gym-blog-3.svg' },
  ]);

  // Categories for blogs (initialized from blog categories once)
  const [categories, setCategories] = useState<Category[]>(() => {
    const unique = Array.from(new Set(blogs.map((b) => b.category)));
    return unique.map((name, i) => ({
      id: `bc-${i + 1}`,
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
        count: blogs.filter((b) => b.category === cat.name).length,
      })),
    [categories, blogs]
  );

  // Blog creation handler
  const handleCreate = (data: NewBlog) => {
    const id = `b-${Date.now()}`;
    setBlogs((prev) => [...prev, { id, ...data }]);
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
        id: `bc-${Date.now()}`,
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
          <h1 className="text-2xl font-bold text-gray-900">Blogs</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your blog posts and categories</p>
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
            Create Blog
          </button>
        )}
      </div>

      <Tabs
        tabs={[
          { key: 'all', label: 'All Blogs', count: blogs.length },
          { key: 'categories', label: 'Blog Categories', count: categories.length },
          { key: 'create', label: 'Create Blog' },
        ]}
        activeKey={activeTab}
        onChange={(key) => setActiveTab(key as 'all' | 'categories' | 'create')}
      />

      {activeTab === 'all' && (
        <AllBlogs
          blogs={blogs}
          onDelete={(id) => setBlogs((prev) => prev.filter((b) => b.id !== id))}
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

      {activeTab === 'create' && (
        <CreateBlogForm
          onCreate={handleCreate}
          categoryOptions={categories.filter((c) => c.active).map((c) => c.name)}
        />
      )}

      <CategoryModal
        open={categoryModalOpen}
        mode={categoryModalMode}
        initial={
          editingCategory
            ? { name: editingCategory.name, description: editingCategory.description, active: editingCategory.active }
            : undefined
        }
        onClose={() => setCategoryModalOpen(false)}
        onSubmit={handleSubmitCategory}
      />
    </div>
  );
};

export default BlogsPage;
