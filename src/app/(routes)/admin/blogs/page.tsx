// src/app/(routes)/admin/blogs/page.tsx
'use client';

import { useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import Tabs from '../products/components/Tabs';
import CategoriesTab from './components/CategoriesTab';
import AllBlogs, { type Blog } from './components/AllBlogs';
import CreateBlogForm, { type NewBlog } from './components/CreateBlogForm';

const BlogsPage = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'categories' | 'create'>('all');

  // Sample blog data
  const [blogs, setBlogs] = useState<Blog[]>([
    { id: 'b1', title: '10 Tips to Improve Your Workout', category: 'Training', status: 'published', image: '/images/gym-blog-1.svg' },
    { id: 'b2', title: 'Nutrition Basics for Athletes', category: 'Nutrition', status: 'draft', image: '/images/gym-blog-2.svg' },
    { id: 'b3', title: 'How to Choose Running Shoes', category: 'Gear', status: 'published', image: '/images/gym-blog-3.svg' },
  ]);

  // Blog creation handler
  const handleCreate = (data: NewBlog) => {
    const id = `b-${Date.now()}`;
    setBlogs((prev) => [...prev, { id, ...data }]);
    setActiveTab('all');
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
            onClick={() => {
              const event = new CustomEvent('openCreateCategory');
              window.dispatchEvent(event);
            }}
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
          { key: 'categories', label: 'Blog Categories' },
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

      {activeTab === 'categories' && <CategoriesTab />}

      {activeTab === 'create' && (
        <CreateBlogForm
          onCreate={handleCreate}
        />
      )}
    </div>
  );
};

export default BlogsPage;