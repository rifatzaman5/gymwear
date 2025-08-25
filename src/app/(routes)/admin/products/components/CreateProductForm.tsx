"use client";
import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { Product } from "./AllProducts";
import type { Category } from "./CategoriesTab";
import { slugify, buildVariantCombos, syncVariants, validateProduct, type Variant, type ProductFormLike } from "../services/productCreateService";
import { productService } from "../services/productService";

export type NewProduct = Omit<Product, "id">;

interface CreateProductFormProps {
  categories: Category[];
  colorOptions: string[];
  sizeOptions: string[];
  onManageAttributes?: () => void;
}

export default function CreateProductForm({ categories, colorOptions, sizeOptions, onManageAttributes }: CreateProductFormProps) {

  const [form, setForm] = useState<NewProduct>({
    name: "",
    category: "",
    price: 0,
    stock: 0,
    status: "draft",
    thumbnailUrl: "",
    bannerUrls: [],
    productType: "single",
    variants: [],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [thumbName, setThumbName] = useState<string>("");
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [bannerFiles, setBannerFiles] = useState<File[]>([]);

  // Variant builder UI state
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const isVariant = form.productType === "variant";

  const thumbInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const dropZoneThumbRef = useRef<HTMLDivElement>(null);
  const dropZoneBannersRef = useRef<HTMLDivElement>(null);

  // Per-color media state for variant products
  interface ColorMediaData {
    thumbnailUrl?: string;
    bannerUrls: string[];
    thumbName?: string;
  }
  const [colorMedia, setColorMedia] = useState<Record<string, ColorMediaData>>({});
  const colorThumbRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const colorBannerRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Toast state for success/error/info feedback
  const [toast, setToast] = useState<{ show: boolean; msg: string; type: "success" | "error" | "info" }>({
    show: false,
    msg: "",
    type: "success",
  });
  const showToast = (msg: string, type: "success" | "error" | "info" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type }), 2500);
  };

  const slug = useMemo(() => slugify(form.name), [form.name]);

  // Color/size options now provided by parent via props.

  // Build all color-size combinations
  const variantCombos = useMemo(
    () => buildVariantCombos(selectedColors, selectedSizes),
    [selectedColors, selectedSizes]
  );

  // Keep form.variants in sync with selections, preserving edited price/stock when possible
  useEffect(() => {
    if (!isVariant) return;
    const next = syncVariants((form.variants || []) as unknown as Variant[], variantCombos);
    // Only update if changed to avoid loops
    if (JSON.stringify(next) !== JSON.stringify(form.variants || [])) {
      setField("variants", next as unknown as NewProduct["variants"]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variantCombos, isVariant]);

  const nameId = useId();
  const slugId = useId();
  const catId = useId();
  const priceId = useId();
  const discountedPriceId = useId();
  const stockId = useId();
  const statusId = useId();

  const validate = () => {
    // Patch in a representative thumbnail/banners for validation in variant mode
    let patched = form as unknown as ProductFormLike;
    if (isVariant) {
      const firstColorWithThumb = selectedColors.find((c) => colorMedia[c]?.thumbnailUrl);
      const repThumb = firstColorWithThumb ? colorMedia[firstColorWithThumb!].thumbnailUrl : undefined;
      const firstColorWithBanners = selectedColors.find((c) => (colorMedia[c]?.bannerUrls?.length || 0) > 0);
      const repBanners = firstColorWithBanners ? colorMedia[firstColorWithBanners!].bannerUrls : undefined;
      patched = {
        ...form,
        // In variant mode, validate using per-color media only
        thumbnailUrl: repThumb,
        bannerUrls: repBanners,
      } as unknown as ProductFormLike;
    }
    const e = validateProduct(patched as unknown as ProductFormLike, isVariant, selectedColors, selectedSizes);
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const safeRevoke = (url?: string) => {
    if (url && url.startsWith("blob:")) {
      try { URL.revokeObjectURL(url); } catch {}
    }
  };

  // Helper to reset form and revoke blob URLs
  const resetFormUI = () => {
    safeRevoke(form.thumbnailUrl as string);
    (form.bannerUrls || []).forEach((u) => safeRevoke(u as string));
    Object.keys(colorMedia).forEach((c) => {
      const m = colorMedia[c];
      if (m?.thumbnailUrl) safeRevoke(m.thumbnailUrl);
      (m?.bannerUrls || []).forEach((u) => safeRevoke(u));
    });
    setForm({ name: "", category: "", price: 0, stock: 0, status: "draft", thumbnailUrl: "", bannerUrls: [], productType: "single", variants: [] });
    setThumbName("");
    setErrors({});
    setSelectedColors([]);
    setSelectedSizes([]);
    setColorMedia({});
    if (thumbInputRef.current) thumbInputRef.current.value = "";
    if (bannerInputRef.current) bannerInputRef.current.value = "";
    setThumbFile(null);
    setBannerFiles([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = isVariant && form.variants
      ? {
          ...form,
          slug,
          // Derive overall stock and a base price from variants
          stock: form.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0),
          price: form.variants[0]?.price ?? 0,
        }
      : { ...form, slug };

    if (!isVariant) {
      try {
        const fd = new FormData();
        fd.append("name", payload.name);
        fd.append("slug", payload.slug || "");
        fd.append("category", payload.category);
        fd.append("price", String(payload.price ?? 0));
        if (payload.discountedPrice !== undefined && payload.discountedPrice !== null) {
          fd.append("discountedPrice", String(payload.discountedPrice));
        }
        fd.append("stock", String(payload.stock ?? 0));
        fd.append("status", payload.status);
        fd.append("productType", payload.productType || "single");
        // Files
        if (thumbFile) fd.append("thumbnail", thumbFile);
        bannerFiles.forEach((f) => fd.append("banners", f));

        await productService.createProduct(fd);
        resetFormUI();
        showToast("Product created successfully", "success");
      } catch (err) {
        console.error("Failed to create product", err);
        showToast("Failed to create product", "error");
        alert("Failed to create product. Please try again.");
        return;
      }
    } else {
      // For variant products, submit to backend
      try {
        const fd = new FormData();
        fd.append("name", payload.name);
        fd.append("slug", payload.slug || "");
        fd.append("category", payload.category);
        fd.append("price", String(payload.price ?? 0));
        if (payload.discountedPrice !== undefined && payload.discountedPrice !== null) {
          fd.append("discountedPrice", String(payload.discountedPrice));
        }
        fd.append("stock", String(payload.stock ?? 0));
        fd.append("status", payload.status);
        fd.append("productType", "variant");
        
        // Send variants as JSON string
        fd.append("variants", JSON.stringify(payload.variants || []));
        
        // Add colorMedia if available
        if (Object.keys(colorMedia).length > 0) {
          fd.append("colorMedia", JSON.stringify(colorMedia));
        }

        await productService.createProduct(fd);
      } catch (err) {
        console.error("Failed to create variant product", err);
        showToast("Failed to create product", "error");
        alert("Failed to create variant product. Please try again.");
        return;
      }
      
      // After successful creation, reset form and show toast
      resetFormUI();
      showToast("Product created successfully", "success");
    }
  };

  const setField = <K extends keyof NewProduct>(key: K, value: NewProduct[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // Drag & drop helpers
  const preventDefaults = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); };
  const highlight = (el: HTMLDivElement | null, on: boolean) => { if (!el) return; el.classList.toggle("ring-2", on); el.classList.toggle("ring-indigo-400", on); el.classList.toggle("bg-indigo-50", on); };

  const handleThumbFiles = (files: FileList | File[]) => {
    const file = Array.from(files)[0];
    if (!file) return;
    safeRevoke(form.thumbnailUrl as string);
    const url = URL.createObjectURL(file);
    setThumbName(file.name);
    setField("thumbnailUrl", url as unknown as NewProduct["thumbnailUrl"]);
    setErrors((p) => ({ ...p, thumbnail: "" }));
    setThumbFile(file);
  };

  const handleBannerFiles = (files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;
    setErrors((prev) => ({ ...prev, banners: "" }));
    const existing = form.bannerUrls || [];
    const spaceLeft = 5 - existing.length;
    const toAdd = incoming.slice(0, Math.max(0, spaceLeft));
    const urls = toAdd.map((f) => URL.createObjectURL(f));
    setField("bannerUrls", [...existing, ...urls] as unknown as NewProduct["bannerUrls"]);
    setBannerFiles((prev) => [...prev, ...toAdd]);
    if (existing.length + incoming.length > 5) {
      setErrors((prev) => ({ ...prev, banners: "You can upload up to 5 banner images" }));
    }
  };

  // Helpers for per-color media
  const handleColorThumbFiles = (color: string, files: FileList | File[]) => {
    const file = Array.from(files)[0];
    if (!file) return;
    setColorMedia((prev) => {
      const prevUrl = prev[color]?.thumbnailUrl;
      if (prevUrl && prevUrl.startsWith("blob:")) {
        try { URL.revokeObjectURL(prevUrl); } catch {}
      }
      const url = URL.createObjectURL(file);
      return {
        ...prev,
        [color]: {
          thumbnailUrl: url,
          bannerUrls: prev[color]?.bannerUrls || [],
          thumbName: file.name,
        },
      };
    });
  };

  const handleColorBannerFiles = (color: string, files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;
    setColorMedia((prev) => {
      const curr = prev[color] || { bannerUrls: [] } as ColorMediaData;
      const existing = curr.bannerUrls || [];
      const spaceLeft = 5 - existing.length;
      const toAdd = incoming.slice(0, Math.max(0, spaceLeft));
      const urls = toAdd.map((f) => URL.createObjectURL(f));
      const nextBanners = [...existing, ...urls];
      return { ...prev, [color]: { ...curr, bannerUrls: nextBanners } };
    });
  };

  const clearColorMedia = (color: string) => {
    setColorMedia((prev) => {
      const curr = prev[color];
      if (curr?.thumbnailUrl) safeRevoke(curr.thumbnailUrl);
      (curr?.bannerUrls || []).forEach((u) => safeRevoke(u));
      const next = { ...prev };
      next[color] = { bannerUrls: [] };
      return next;
    });
    if (colorThumbRefs.current[color]) colorThumbRefs.current[color]!.value = "";
    if (colorBannerRefs.current[color]) colorBannerRefs.current[color]!.value = "";
  };

  // Cleanup color media when colors are deselected
  useEffect(() => {
    setColorMedia((prev) => {
      const next: Record<string, ColorMediaData> = {};
      selectedColors.forEach((c) => {
        next[c] = prev[c] || { bannerUrls: [] };
      });
      // revoke for removed colors
      Object.keys(prev).forEach((c) => {
        if (!selectedColors.includes(c)) {
          const m = prev[c];
          if (m?.thumbnailUrl) safeRevoke(m.thumbnailUrl);
          (m?.bannerUrls || []).forEach((u) => safeRevoke(u));
        }
      });
      return next;
    });
  }, [selectedColors]);

  return (
    <div className="bg-white shadow-sm ring-1 ring-gray-200/60 rounded-2xl overflow-hidden">
      {toast.show && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow ${
            toast.type === "success"
              ? "bg-green-50 text-gray-800 border-l-4 border-green-400"
              : toast.type === "error"
              ? "bg-red-50 text-red-700 border-l-4 border-red-500"
              : "bg-blue-50 text-blue-700 border-l-4 border-blue-500"
          }`}
        >
          <div className="flex items-center">
            <span className="font-medium">{toast.msg}</span>
            <button onClick={() => setToast({ show: false, msg: "", type: toast.type })} className="ml-3 text-gray-400 hover:text-gray-600">
              ×
            </button>
          </div>
        </div>
      )}
      <form onSubmit={handleSubmit} className="divide-y divide-gray-100">
        {/* Header */}
        <div className="px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-900 tracking-tight">Create Product</h3>
            <p className="mt-1 text-sm text-gray-500">Add a new item to your catalogue. Fields marked with <span className="font-medium text-gray-700">*</span> are required.</p>
          </div>
          {/* Status quick-set */}
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-600" htmlFor={statusId}>Status</label>
            <select
              id={statusId}
              className="h-10 rounded-xl border border-gray-300 bg-white px-3 text-sm focus:border-indigo-500 focus:ring-indigo-500"
              value={form.status}
              onChange={(e) => setField("status", e.target.value as NewProduct["status"])}
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="out_of_stock">Out of stock</option>
            </select>
          </div>
        </div>

        {/* Basics */}
        <section className="px-6 py-6">
          <div className="space-y-6">
            <div className="rounded-2xl border border-gray-200 p-5 bg-white">
              <h4 className="text-sm font-medium text-gray-900">Basic Info</h4>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor={nameId} className="block text-sm font-medium text-gray-700">Name <span className="text-red-500">*</span></label>
                  <input
                    id={nameId}
                    type="text"
                    placeholder="e.g., Compression T‑Shirt"
                    className={`mt-1 h-11 w-full rounded-xl border bg-white px-3 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500 ${errors.name ? "border-red-400" : "border-gray-300"}`}
                    value={form.name}
                    onChange={(e) => setField("name", e.target.value)}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? `${nameId}-error` : undefined}
                  />
                  {errors.name && <p id={`${nameId}-error`} className="mt-1 text-xs text-red-600">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor={slugId} className="block text-sm font-medium text-gray-700">Slug</label>
                  <input
                    id={slugId}
                    type="text"
                    readOnly
                    value={slug}
                    className="mt-1 h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-600"
                  />
                  <p className="mt-1 text-xs text-gray-500">Auto‑generated from name</p>
                </div>
                <div>
                  <label htmlFor={catId} className="block text-sm font-medium text-gray-700">Category <span className="text-red-500">*</span></label>
                  <select
                    id={catId}
                    className={`mt-1 h-11 w-full rounded-xl border bg-white px-3 text-sm focus:border-indigo-500 focus:ring-indigo-500 ${errors.category ? "border-red-400" : "border-gray-300"}`}
                    value={form.category}
                    onChange={(e) => setField("category", e.target.value)}
                    aria-invalid={!!errors.category}
                    aria-describedby={errors.category ? `${catId}-error` : undefined}
                  >
                    <option value="">Select a category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                  {errors.category && <p id={`${catId}-error`} className="mt-1 text-xs text-red-600">{errors.category}</p>}
                </div>
                <div>
                  <label htmlFor={priceId} className="block text-sm font-medium text-gray-700">Price (£) <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input
                      id={priceId}
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min={0}
                      placeholder="0.00"
                      className={`mt-1 h-11 w-full rounded-xl border bg-white pl-3 pr-3 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed ${errors.price ? "border-red-400" : "border-gray-300"}`}
                      value={form.price}
                      onChange={(e) => setField("price", Number(e.target.value))}
                      disabled={isVariant}
                      aria-invalid={!!errors.price}
                      aria-describedby={errors.price ? `${priceId}-error` : undefined}
                    />
                  </div>
                  {errors.price && <p id={`${priceId}-error`} className="mt-1 text-xs text-red-600">{errors.price}</p>}
                  {isVariant ? (
                    <p className="mt-1 text-xs text-gray-500">Set prices per variant below.</p>
                  ) : (
                    <p className="mt-1 text-xs text-gray-500">Set the retail price (tax‑inclusive if applicable).</p>
                  )}
                </div>
                <div>
                  <label htmlFor={discountedPriceId} className="block text-sm font-medium text-gray-700">Discounted Price (£)</label>
                  <div className="relative">
                    <input
                      id={discountedPriceId}
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min={0}
                      placeholder="0.00"
                      className={`mt-1 h-11 w-full rounded-xl border bg-white pl-3 pr-3 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed ${errors.discountedPrice ? "border-red-400" : "border-gray-300"}`}
                      value={form.discountedPrice ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const next = raw === "" ? (undefined as unknown as NewProduct["discountedPrice"]) : (Number(raw) as unknown as NewProduct["discountedPrice"]);
                        setField("discountedPrice", next);
                      }}
                      disabled={isVariant}
                      aria-invalid={!!errors.discountedPrice}
                      aria-describedby={errors.discountedPrice ? `${discountedPriceId}-error` : undefined}
                    />
                  </div>
                  {errors.discountedPrice && <p id={`${discountedPriceId}-error`} className="mt-1 text-xs text-red-600">{errors.discountedPrice}</p>}
                  {!isVariant && <p className="mt-1 text-xs text-gray-500">Optional. Must be less than or equal to Price.</p>}
                </div>
                <div>
                  <label htmlFor={stockId} className="block text-sm font-medium text-gray-700">Stock</label>
                  <input
                    id={stockId}
                    type="number"
                    min={0}
                    placeholder="0"
                    className={`mt-1 h-11 w-full rounded-xl border bg-white px-3 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed ${errors.stock ? "border-red-400" : "border-gray-300"}`}
                    value={form.stock}
                    onChange={(e) => setField("stock", Number(e.target.value))}
                    disabled={isVariant}
                    aria-invalid={!!errors.stock}
                    aria-describedby={errors.stock ? `${stockId}-error` : undefined}
                  />
                  {errors.stock && <p id={`${stockId}-error`} className="mt-1 text-xs text-red-600">{errors.stock}</p>}
                  {isVariant && <p className="mt-1 text-xs text-gray-500">Total stock will sum the variants below.</p>}
                </div>
              </div>
            </div>

            {/* Product Type & Variants */}
            <div className="rounded-2xl border border-gray-200 p-5 bg-white">
              <h4 className="text-sm font-medium text-gray-900">Product Type & Variants</h4>
              <div className="mt-3 flex items-center gap-4">
                <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="radio"
                    name="productType"
                    value="single"
                    checked={!isVariant}
                    onChange={() => {
                      setField("productType", "single");
                      setSelectedColors([]);
                      setSelectedSizes([]);
                      setField("variants", [] as unknown as NewProduct["variants"]);
                    }}
                  />
                  Single
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="radio"
                    name="productType"
                    value="variant"
                    checked={isVariant}
                    onChange={() => {
                      setField("productType", "variant");
                    }}
                  />
                  Variant (Color & Size)
                </label>
              </div>

              {isVariant && (
                <div className="mt-4 space-y-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium text-gray-700">Colors</label>
                      {onManageAttributes && (
                        <button
                          type="button"
                          className="text-xs text-indigo-600 hover:text-indigo-700"
                          onClick={onManageAttributes}
                        >Manage Colors & Sizes</button>
                      )}
                    </div>
                    <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                      {colorOptions.map((c) => {
                        const checked = selectedColors.includes(c);
                        return (
                          <label key={c} className={`flex items-center gap-2 rounded-lg border px-2 py-1 text-sm ${checked ? "border-indigo-400 bg-indigo-50" : "border-gray-300 bg-white"}`}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                setSelectedColors((prev) =>
                                  e.target.checked ? [...prev, c] : prev.filter((x) => x !== c)
                                );
                              }}
                            />
                            {c}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Sizes</label>
                    <div className="mt-2 grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {sizeOptions.map((s) => {
                        const checked = selectedSizes.includes(s);
                        return (
                          <label key={s} className={`flex items-center gap-2 rounded-lg border px-2 py-1 text-sm ${checked ? "border-indigo-400 bg-indigo-50" : "border-gray-300 bg-white"}`}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                setSelectedSizes((prev) =>
                                  e.target.checked ? [...prev, s] : prev.filter((x) => x !== s)
                                );
                              }}
                            />
                            {s}
                          </label>
                        );
                      })}
                    </div>
                    {/* Manage sizes in the Colors & Sizes tab */}
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <h5 className="text-sm font-medium text-gray-900">Variants</h5>
                      {errors.variants && <p className="text-xs text-red-600">{errors.variants}</p>}
                    </div>
                    {variantCombos.length === 0 ? (
                      <p className="mt-2 text-xs text-gray-500">Select colors and sizes to generate variants.</p>
                    ) : (
                      <div className="mt-3 overflow-x-auto">
                        <table className="min-w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-3 py-2 text-left font-medium text-gray-700">Color</th>
                              <th className="px-3 py-2 text-left font-medium text-gray-700">Size</th>
                              <th className="px-3 py-2 text-left font-medium text-gray-700">Price (£)</th>
                              <th className="px-3 py-2 text-left font-medium text-gray-700">Disc. Price (£)</th>
                              <th className="px-3 py-2 text-left font-medium text-gray-700">Stock</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {(form.variants || []).map((v, idx) => (
                              <tr key={`${v.color}-${v.size}`} className="bg-white">
                                <td className="px-3 py-2 text-gray-900">{v.color}</td>
                                <td className="px-3 py-2 text-gray-900">{v.size}</td>
                                <td className="px-3 py-2">
                                  <input
                                    type="number"
                                    step="0.01"
                                    min={0}
                                    value={v.price}
                                    onChange={(e) => {
                                      const val = Number(e.target.value);
                                      const next = (form.variants || []).map((it, i) => (i === idx ? { ...it, price: val } : it));
                                      setField("variants", next as unknown as NewProduct["variants"]);
                                    }}
                                    className="h-9 w-28 rounded-md border border-gray-300 px-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                  />
                                </td>
                                <td className="px-3 py-2">
                                  <input
                                    type="number"
                                    step="0.01"
                                    min={0}
                                    value={v.discountedPrice ?? ""}
                                    onChange={(e) => {
                                      const raw = e.target.value;
                                      const val = raw === "" ? (undefined as unknown as number) : Number(raw);
                                      const next = (form.variants || []).map((it, i) => (i === idx ? { ...it, discountedPrice: val } : it));
                                      setField("variants", next as unknown as NewProduct["variants"]);
                                    }}
                                    className="h-9 w-28 rounded-md border border-gray-300 px-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                  />
                                </td>
                                <td className="px-3 py-2">
                                  <input
                                    type="number"
                                    min={0}
                                    value={v.stock}
                                    onChange={(e) => {
                                      const val = Number(e.target.value);
                                      const next = (form.variants || []).map((it, i) => (i === idx ? { ...it, stock: val } : it));
                                      setField("variants", next as unknown as NewProduct["variants"]);
                                    }}
                                    className="h-9 w-24 rounded-md border border-gray-300 px-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {!isVariant ? (
              <div className="rounded-2xl border border-gray-200 p-5 bg-white">
                <h4 className="text-sm font-medium text-gray-900">Media</h4>

                {/* Thumbnail */}
                <div className="mt-4 grid grid-cols-1 md:grid-cols-[auto,1fr] gap-4 items-start">
                  <div className="flex flex-col items-center gap-2">
                    {form.thumbnailUrl ? (
                      <Image
                        src={form.thumbnailUrl}
                        alt="Thumbnail preview"
                        className="h-24 w-24 rounded-xl object-cover border"
                        width={96}
                        height={96}
                        unoptimized
                      />
                    ) : (
                      <div className="h-24 w-24 rounded-xl border bg-gray-50 flex items-center justify-center text-xs text-gray-400">No image</div>
                    )}
                    {form.thumbnailUrl && (
                      <button
                        type="button"
                        className="inline-flex items-center rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
                        onClick={() => {
                          safeRevoke(form.thumbnailUrl as string);
                          if (thumbInputRef.current) thumbInputRef.current.value = "";
                          setThumbName("");
                          setField("thumbnailUrl", "" as unknown as NewProduct["thumbnailUrl"]);
                          setThumbFile(null);
                        }}
                      >Remove</button>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Thumbnail (1 image) <span className="text-red-500">*</span></label>
                    <p className="text-xs text-gray-500 mt-1">Recommended square image, e.g., 600×600px. Drag & drop or click to upload.</p>

                    {/* Drop zone */}
                    <div
                      ref={dropZoneThumbRef}
                      onDragEnter={(e) => { preventDefaults(e); highlight(dropZoneThumbRef.current, true); }}
                      onDragOver={preventDefaults}
                      onDragLeave={(e) => { preventDefaults(e); highlight(dropZoneThumbRef.current, false); }}
                      onDrop={(e) => {
                        preventDefaults(e);
                        highlight(dropZoneThumbRef.current, false);
                        handleThumbFiles(e.dataTransfer.files);
                      }}
                      className={`mt-2 flex items-center justify-between gap-3 rounded-xl border ${errors.thumbnail ? "border-red-300" : "border-dashed border-gray-300"} bg-white p-3`}
                    >
                      <input
                        ref={thumbInputRef}
                        id="thumbInput"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleThumbFiles([file]);
                        }}
                      />
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                          onClick={() => thumbInputRef.current?.click()}
                        >{form.thumbnailUrl ? "Replace thumbnail" : "Upload thumbnail"}</button>
                        <span className="text-xs text-gray-500">{thumbName || (!form.thumbnailUrl ? "No file selected" : "1 file selected")}</span>
                      </div>
                      <span className="text-[11px] text-gray-400">PNG, JPG up to ~5MB</span>
                    </div>
                    {errors.thumbnail && <p className="mt-1 text-xs text-red-600">{errors.thumbnail}</p>}
                  </div>
                </div>

                {/* Banners */}
                <div className="mt-6">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium text-gray-700">Banner Images</label>
                    <span className="text-xs text-gray-500">{(form.bannerUrls?.length || 0)}/5 selected</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Upload up to 5 images. Ideal aspect 16:9. Drag & drop or click to add.</p>

                  <div
                    ref={dropZoneBannersRef}
                    onDragEnter={(e) => { preventDefaults(e); highlight(dropZoneBannersRef.current, true); }}
                    onDragOver={preventDefaults}
                    onDragLeave={(e) => { preventDefaults(e); highlight(dropZoneBannersRef.current, false); }}
                    onDrop={(e) => {
                      preventDefaults(e);
                      highlight(dropZoneBannersRef.current, false);
                      handleBannerFiles(e.dataTransfer.files);
                    }}
                    className={`mt-2 rounded-xl border ${errors.banners ? "border-red-300" : "border-dashed border-gray-300"} p-3`}
                  >
                    <input
                      ref={bannerInputRef}
                      id="bannerInput"
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleBannerFiles(e.target.files || [])}
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                        onClick={() => bannerInputRef.current?.click()}
                      >Add images</button>
                      {form.bannerUrls && form.bannerUrls.length > 0 && (
                        <button
                          type="button"
                          className="inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
                          onClick={() => {
                            (form.bannerUrls || []).forEach((u) => safeRevoke(u as string));
                            setField("bannerUrls", [] as unknown as NewProduct["bannerUrls"]);
                            if (bannerInputRef.current) bannerInputRef.current.value = "";
                            setBannerFiles([]);
                          }}
                        >Clear all</button>
                      )}
                    </div>
                  </div>
                  {errors.banners && <p className="mt-1 text-xs text-red-600">{errors.banners}</p>}

                  {form.bannerUrls && form.bannerUrls.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                      {form.bannerUrls.map((url, idx) => (
                        <div key={idx} className="group relative">
                          <Image
                            src={url}
                            alt={`Banner ${idx + 1}`}
                            className="h-24 w-full object-cover rounded-xl border"
                            width={240}
                            height={96}
                            unoptimized
                          />
                          <div className="absolute inset-0 hidden group-hover:flex items-start justify-end p-1">
                            <button
                              type="button"
                              className="bg-white/90 hover:bg-white text-xs px-2 py-1 rounded-lg border border-gray-200 shadow-sm"
                              onClick={() => {
                                const next = [...(form.bannerUrls || [])];
                                const [removed] = next.splice(idx, 1);
                                safeRevoke(removed as string);
                                setField("bannerUrls", next as unknown as NewProduct["bannerUrls"]);
                                setBannerFiles((prev) => prev.filter((_, i) => i !== idx));
                              }}
                            >Remove</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-gray-200 p-5 bg-white">
                <h4 className="text-sm font-medium text-gray-900">Media by Color</h4>
                <p className="text-xs text-gray-500 mt-1">Upload images for each selected color.</p>
                {errors.thumbnail && (
                  <p className="mt-2 text-xs text-red-600">{errors.thumbnail} — add a thumbnail to at least one color.</p>
                )}
                <div className="mt-4 space-y-6">
                  {selectedColors.length === 0 ? (
                    <p className="text-xs text-gray-500">Select at least one color above to add media.</p>
                  ) : (
                    selectedColors.map((color) => {
                      const cm = colorMedia[color] || { bannerUrls: [] };
                      const thumbUrl = cm.thumbnailUrl;
                      const banners = cm.bannerUrls || [];
                      return (
                        <div key={color} className="rounded-xl border border-gray-200 p-4">
                          <div className="flex items-center justify-between">
                            <h5 className="text-sm font-medium text-gray-900">Media — {color}</h5>
                            {(thumbUrl || banners.length > 0) && (
                              <button
                                type="button"
                                className="inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
                                onClick={() => clearColorMedia(color)}
                              >Clear all</button>
                            )}
                          </div>

                          {/* Thumbnail */}
                          <div className="mt-3 grid grid-cols-1 md:grid-cols-[auto,1fr] gap-4 items-start">
                            <div className="flex flex-col items-center gap-2">
                              {thumbUrl ? (
                                <Image
                                  src={thumbUrl}
                                  alt={`${color} thumbnail`}
                                  className="h-24 w-24 rounded-xl object-cover border"
                                  width={96}
                                  height={96}
                                  unoptimized
                                />
                              ) : (
                                <div className="h-24 w-24 rounded-xl border bg-gray-50 flex items-center justify-center text-xs text-gray-400">No image</div>
                              )}
                              {thumbUrl && (
                                <button
                                  type="button"
                                  className="inline-flex items-center rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
                                  onClick={() => {
                                    if (thumbUrl) safeRevoke(thumbUrl);
                                    setColorMedia((prev) => ({
                                      ...prev,
                                      [color]: { ...prev[color], thumbnailUrl: undefined, thumbName: undefined, bannerUrls: prev[color]?.bannerUrls || [] },
                                    }));
                                    if (colorThumbRefs.current[color]) colorThumbRefs.current[color]!.value = "";
                                  }}
                                >Remove</button>
                              )}
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Thumbnail (1 image)</label>
                              <p className="text-xs text-gray-500 mt-1">Recommended square image, e.g., 600×600px.</p>
                              <div className={`mt-2 flex items-center justify-between gap-3 rounded-xl border border-dashed border-gray-300 bg-white p-3`}>
                                <input
                                  ref={(el) => { colorThumbRefs.current[color] = el; }}
                                  id={`thumbInput-${color}`}
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleColorThumbFiles(color, [file]);
                                  }}
                                />
                                <div className="flex items-center gap-3">
                                  <button
                                    type="button"
                                    className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                                    onClick={() => colorThumbRefs.current[color]?.click()}
                                  >{thumbUrl ? "Replace thumbnail" : "Upload thumbnail"}</button>
                                  <span className="text-xs text-gray-500">{cm.thumbName || (!thumbUrl ? "No file selected" : "1 file selected")}</span>
                                </div>
                                <span className="text-[11px] text-gray-400">PNG, JPG up to ~5MB</span>
                              </div>
                            </div>
                          </div>

                          {/* Banners */}
                          <div className="mt-5">
                            <div className="flex items-center justify-between">
                              <label className="block text-sm font-medium text-gray-700">Banner Images</label>
                              <span className="text-xs text-gray-500">{banners.length}/5 selected</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">Upload up to 5 images. Ideal aspect 16:9.</p>
                            <div className={`mt-2 rounded-xl border border-dashed border-gray-300 p-3`}>
                              <input
                                ref={(el) => { colorBannerRefs.current[color] = el; }}
                                id={`bannerInput-${color}`}
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={(e) => handleColorBannerFiles(color, e.target.files || [])}
                              />
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                                  onClick={() => colorBannerRefs.current[color]?.click()}
                                >Add images</button>
                                {banners.length > 0 && (
                                  <button
                                    type="button"
                                    className="inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    onClick={() => {
                                      banners.forEach((u) => safeRevoke(u));
                                      setColorMedia((prev) => ({ ...prev, [color]: { ...prev[color], bannerUrls: [] } }));
                                      if (colorBannerRefs.current[color]) colorBannerRefs.current[color]!.value = "";
                                    }}
                                  >Clear all</button>
                                )}
                              </div>
                            </div>

                            {banners.length > 0 && (
                              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                                {banners.map((url, idx) => (
                                  <div key={idx} className="group relative">
                                    <Image
                                      src={url}
                                      alt={`${color} banner ${idx + 1}`}
                                      className="h-24 w-full object-cover rounded-xl border"
                                      width={240}
                                      height={96}
                                      unoptimized
                                    />
                                    <div className="absolute inset-0 hidden group-hover:flex items-start justify-end p-1">
                                      <button
                                        type="button"
                                        className="bg-white/90 hover:bg-white text-xs px-2 py-1 rounded-lg border border-gray-200 shadow-sm"
                                        onClick={() => {
                                          setColorMedia((prev) => {
                                            const next = [...(prev[color]?.bannerUrls || [])];
                                            const [removed] = next.splice(idx, 1);
                                            if (removed) safeRevoke(removed);
                                            return { ...prev, [color]: { ...prev[color], bannerUrls: next } };
                                          });
                                        }}
                                      >Remove</button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>


        </section>

        {/* Actions */}
        <div className="px-6 py-4 bg-gray-50/60 flex items-center justify-end gap-3 sticky bottom-0 z-[1]">
          <button
            type="button"
            onClick={() => {
              // Clear but preserve status selection
              safeRevoke(form.thumbnailUrl as string);
              (form.bannerUrls || []).forEach((u) => safeRevoke(u as string));
              if (thumbInputRef.current) thumbInputRef.current.value = "";
              if (bannerInputRef.current) bannerInputRef.current.value = "";
              setThumbName("");
              setErrors({});
              setSelectedColors([]);
              setSelectedSizes([]);
              setColorMedia({});
              setForm({ name: "", category: "", price: 0, stock: 0, status: form.status, thumbnailUrl: "", bannerUrls: [], productType: "single", variants: [] });
            }}
            className="inline-flex items-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-100"
          >Reset</button>
          <button
            type="submit"
            className="inline-flex items-center rounded-xl border border-transparent bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >Create</button>
        </div>
      </form>
    </div>
  );
}
