"use client";
import React, { useState } from "react";
import type { Product } from "./AllProducts";

export type NewProduct = Omit<Product, "id">;

interface CreateProductFormProps {
  onCreate: (product: NewProduct) => void;
}

export default function CreateProductForm({ onCreate }: CreateProductFormProps) {
  const [form, setForm] = useState<NewProduct>({
    name: "",
    category: "",
    price: 0,
    stock: 0,
    status: "draft",
    image: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.category.trim()) e.category = "Category is required";
    if (form.price < 0) e.price = "Price must be >= 0";
    if (form.stock < 0) e.stock = "Stock must be >= 0";
    if (!form.image.trim()) e.image = "Image URL is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onCreate({ ...form });
    // reset form
    setForm({ name: "", category: "", price: 0, stock: 0, status: "draft", image: "" });
    setErrors({});
  };

  const setField = <K extends keyof NewProduct>(key: K, value: NewProduct[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-white shadow sm:rounded-lg">
      <form onSubmit={handleSubmit} className="px-4 py-5 sm:p-6 space-y-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">Create Product</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              placeholder="e.g., Compression T-Shirt"
              className="mt-1 h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Category</label>
            <input
              type="text"
              placeholder="e.g., Tops"
              className="mt-1 h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
              value={form.category}
              onChange={(e) => setField("category", e.target.value)}
            />
            {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Price</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min={0}
                placeholder="0.00"
                className="mt-1 h-11 w-full rounded-md border border-gray-300 bg-white pl-7 pr-3 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
                value={form.price}
                onChange={(e) => setField("price", Number(e.target.value))}
              />
            </div>
            {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Stock</label>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              placeholder="e.g., 25"
              className="mt-1 h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500"
              value={form.stock}
              onChange={(e) => setField("stock", Number(e.target.value))}
            />
            {errors.stock && <p className="mt-1 text-sm text-red-600">{errors.stock}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <select
              className="mt-1 h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
              value={form.status}
              onChange={(e) => setField("status", e.target.value as NewProduct["status"])}
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="out_of_stock">Out of stock</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Image URL</label>
            <input
              type="text"
              placeholder="https://example.com/product.jpg"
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
