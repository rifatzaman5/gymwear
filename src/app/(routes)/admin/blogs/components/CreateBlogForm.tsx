"use client";
import React, { useState, useEffect } from "react";
import type { JSX } from 'react';
import Image from "next/image";
import blogCategoryService from "../services/blogCategoryService";
import blogService from "../services/blogService";
import { toast } from "react-hot-toast";

type FileWithPreview = {
  file: File;
  preview: string;
};

export type NewBlog = {
  title: string;
  slug: string;
  content?: string;
  categoryId: string;
  status: "published" | "draft";
  image: string; // cover image URL
  thumbnail?: FileWithPreview | string | null;
};

interface CreateBlogFormProps {
  onCreate: (blog: NewBlog) => void;
}

export default function CreateBlogForm({ onCreate }: CreateBlogFormProps): JSX.Element {
  const [form, setForm] = useState<NewBlog>({
    title: "",
    slug: "",
    content: "",
    categoryId: "",
    status: "draft",
    image: "",
    thumbnail: null,
  });
  
  const [coverImage, setCoverImage] = useState<FileWithPreview | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [categories, setCategories] = useState<{id: string, name: string}[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Fetch categories when component mounts
    const fetchCategories = async () => {
      try {
        const categoriesData = await blogCategoryService.getAllCategories();
        setCategories(categoriesData.map(cat => ({
          id: cat.id,
          name: cat.name
        })));
      } catch (error) {
        console.error('Error fetching categories:', error);
        toast.error('Failed to load categories');
      }
    };

    fetchCategories();
  }, []);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.slug.trim()) e.slug = "Slug is required";
    if (!/^[a-z0-9-]+$/.test(form.slug)) e.slug = "Slug can only contain lowercase letters, numbers, and hyphens";
    if (!form.categoryId) e.categoryId = "Category is required";
    if (!form.content?.trim()) e.content = "Content is required";
    if (!coverImage && !form.image.trim()) e.image = "Cover image is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'cover' | 'thumbnail') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const fileWithPreview: FileWithPreview = {
        file,
        preview: reader.result as string
      };

      if (type === 'cover') {
        setCoverImage(fileWithPreview);
        setForm(prev => ({
          ...prev,
          image: file.name
        }));
      } else {
        setForm(prev => ({
          ...prev,
          thumbnail: fileWithPreview
        }));
      }
    };

    reader.onerror = () => {
      toast.error('Error reading file');
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    setIsLoading(true);
    
    try {
      console.log('Form data before submission:', { ...form, categoryId: form.categoryId });
      
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('slug', form.slug);
      formData.append('content', form.content || '');
      formData.append('categoryId', form.categoryId);
      formData.append('status', form.status);
      
      if (coverImage) {
        formData.append('image', coverImage.file);
      }
      
      if (form.thumbnail && typeof form.thumbnail !== 'string') {
        formData.append('thumbnail', form.thumbnail.file);
      } else if (form.thumbnail) {
        // If it's a string URL, we don't need to append it as it's already on the server
        // But we should include it in the form data as a regular field
        formData.append('thumbnailUrl', form.thumbnail);
      }

      // Log FormData entries for debugging
      for (const [key, value] of formData.entries()) {
        console.log(`FormData - ${key}:`, value);
      }

      // Call API to create blog with form data
      const createdBlog = await blogService.createBlog(formData);
      console.log('Created blog response:', createdBlog);
      
      // Call the onCreate prop with the created blog
      onCreate({ 
        ...createdBlog,
        slug: form.slug, // Use the slug from form state
        categoryId: categories.find(cat => cat.id === form.categoryId)?.name || ''
      });
      
      // Reset form
      setForm({ 
        title: "", 
        slug: "",
        content: "", 
        categoryId: "", 
        status: "draft", 
        image: "",
        thumbnail: null
      });
      setCoverImage(null);
      setErrors({});
      toast.success('Blog created successfully!');
    } catch (error) {
      console.error('Error creating blog:', error);
      toast.error('Failed to create blog');
    } finally {
      setIsLoading(false);
    }
  };

  const generateSlug = (text: string): string => {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-')      // Replace spaces with -
      .replace(/-+/g, '-')       // Replace multiple - with single -
      .trim()
      .slice(0, 60);             // Limit length
  };

  const setField = <K extends keyof NewBlog>(key: K, value: NewBlog[K]) => {
    setForm((prev) => {
      // Auto-generate slug when title changes
      if (key === 'title' && typeof value === 'string') {
        const slug = generateSlug(value);
        return { ...prev, [key]: value, slug };
      }
      return { ...prev, [key]: value };
    });
  };

  return (
    <div className="bg-white shadow sm:rounded-lg">
      <form onSubmit={handleSubmit} className="px-4 py-5 sm:p-6 space-y-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">Create Blog</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Title</label>
            <input
              type="text"
              placeholder="e.g., 10 Tips to Improve Your Workout"
              className="mt-1 h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
            />
            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">URL Slug</label>
            <div className="mt-1 flex rounded-md shadow-sm">
              <span className="inline-flex items-center rounded-l-md border border-r-0 border-gray-300 bg-gray-50 px-3 text-gray-500 sm:text-sm">
                /blog/
              </span>
              <input
                type="text"
                readOnly
                className="block w-full min-w-0 flex-1 rounded-none rounded-r-md border-gray-200 bg-gray-50 px-3 py-2 text-gray-500 focus:border-gray-200 focus:ring-0 sm:text-sm"
                value={form.slug}
                placeholder="auto-generated-from-title"
              />
            </div>
            <p className="mt-1 text-xs text-gray-500">
              This will be part of the URL. Only letters, numbers, and hyphens are allowed.
            </p>
            {errors.slug && <p className="mt-1 text-sm text-red-600">{errors.slug}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Category</label>
            <select
              className="mt-1 h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
              value={form.categoryId}
              onChange={(e) => {
                const categoryId = e.target.value;
                console.log('Selected category ID:', categoryId); // Debug log
                setForm(prev => ({
                  ...prev,
                  categoryId
                }));
              }}
              required
            >
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} (ID: {cat.id})
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="mt-1 text-sm text-red-600">{errors.categoryId}</p>}
            <div className="mt-1 text-xs text-gray-500">
              Current category ID: {form.categoryId || 'None selected'}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <select
              className="mt-1 h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
              value={form.status}
              onChange={(e) => setField("status", e.target.value as NewBlog["status"])}
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Content</label>
            <textarea
              rows={6}
              placeholder="Write your blog content here..."
              className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
              value={form.content}
              onChange={(e) => setField("content", e.target.value)}
            />
            {errors.content && <p className="mt-1 text-sm text-red-600">{errors.content}</p>}
          </div>
          
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Cover Image</label>
            <div className="mt-1 flex items-center">
              <label className="cursor-pointer">
                <span className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                  Upload Cover Image
                  <input
                    type="file"
                    className="sr-only"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'cover')}
                  />
                </span>
              </label>
              {coverImage && (
                <span className="ml-4 text-sm text-gray-500">{coverImage.file.name}</span>
              )}
            </div>
            {coverImage?.preview && (
              <div className="mt-2 relative h-32 w-full">
                <Image
                  src={coverImage.preview}
                  alt="Cover preview"
                  fill
                  className="object-cover rounded"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
              </div>
            )}
            {errors.image && <p className="mt-1 text-sm text-red-600">{errors.image}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Thumbnail Image (Optional)</label>
            <div className="mt-1 flex items-center">
              <label className="cursor-pointer">
                <span className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                  Upload Thumbnail
                  <input
                    type="file"
                    className="sr-only"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'thumbnail')}
                  />
                </span>
              </label>
              {form.thumbnail && typeof form.thumbnail !== 'string' && (
                <span className="ml-4 text-sm text-gray-500">{form.thumbnail.file.name}</span>
              )}
            </div>
            {form.thumbnail && (
              <div className="mt-2 relative h-24 w-24">
                <Image
                  src={typeof form.thumbnail === 'string' ? form.thumbnail : form.thumbnail.preview}
                  alt="Thumbnail preview"
                  fill
                  className="object-cover rounded"
                  sizes="96px"
                />
              </div>
            )}
          </div>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating...' : 'Create'}
          </button>
        </div>
      </form>
    </div>
  );
}