"use client";
import React, { useState } from "react";

export type NewBlog = {
  title: string;
  category: string;
  status: "published" | "draft";
  image: string; // cover image URL
};

interface CreateBlogFormProps {
  onCreate: (blog: NewBlog) => void;
  categoryOptions?: string[];
}

export default function CreateBlogForm({ onCreate, categoryOptions }: CreateBlogFormProps) {
  const [form, setForm] = useState<NewBlog>({
    title: "",
    category: "",
    status: "draft",
    image: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.category.trim()) e.category = "Category is required";
    if (!form.image.trim()) e.image = "Cover image URL is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onCreate({ ...form });
    setForm({ title: "", category: "", status: "draft", image: "" });
    setErrors({});
  };

  const setField = <K extends keyof NewBlog>(key: K, value: NewBlog[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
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

          <div>
            <label className="block text-sm font-medium text-gray-700">Category</label>
            {categoryOptions && categoryOptions.length > 0 ? (
              <select
                className="mt-1 h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
              >
                <option value="" disabled>
                  Select a category
                </option>
                {categoryOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="e.g., Training"
                className="mt-1 h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
              />
            )}
            {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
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
            <label className="block text-sm font-medium text-gray-700">Cover Image URL</label>
            <input
              type="text"
              placeholder="https://example.com/cover.jpg"
              className="mt-1 h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
              value={form.image}
              onChange={(e) => setField("image", e.target.value)}
            />
            {errors.image && <p className="mt-1 text-sm text-red-600">{errors.image}</p>}
          </div>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Create
          </button>
        </div>
      </form>
    </div>
  );
}
