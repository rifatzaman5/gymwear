"use client";
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Image from "next/image";
import { toast } from "react-hot-toast";
import { FiPlus, FiX } from "react-icons/fi";
import type { Product, ProductVariant } from "./AllProducts";
import type { Category } from "./CategoriesTab";
import { slugify, buildVariantCombos, syncVariants, type Variant } from "../services/productCreateService";
import { productService } from "../services/productService";

// Extended Product type with SEO and description fields
interface ExtendedProduct extends Product {
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  metaSchema?: string;
  description?: string;
  shortDescription?: string;
  features?: string[] | string;
}

export interface ProductFormData extends Omit<Product, "id"> {
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  metaSchema?: string;
  description?: string;
  shortDescription?: string;
  features?: string[] | string;
}

interface ProductFormProps {
  mode: "create" | "edit";
  initialData?: Product;
  categories: Category[];
  colorOptions: string[];
  sizeOptions: string[];
  onSubmit?: (data: ProductFormData) => void;
  onCancel?: () => void;
  onSuccess?: () => void;
  onManageAttributes?: () => void;
}

interface ColorMediaData {
  thumbnailUrl?: string;
  bannerUrls: string[];
  thumbFile?: File;
  bannerFiles?: File[];
  modified?: boolean;
}

const META_TITLE_LIMIT = 60;
const META_DESC_LIMIT = 155;

const initialFormData: ProductFormData = {
  name: "",
  category: "",
  price: 0,
  stock: 0,
  status: "draft",
  thumbnailUrl: "",
  bannerUrls: [],
  productType: "single",
  variants: [],
  metaTitle: "",
  metaDescription: "",
  metaKeywords: "",
  metaSchema: "",
  description: "",
  shortDescription: "",
  features: []
};

export default function ProductForm({
  mode,
  initialData,
  categories,
  colorOptions,
  sizeOptions,
  onSubmit,
  onCancel,
  onSuccess,
  onManageAttributes
}: ProductFormProps) {
  const [form, setForm] = useState<ProductFormData>(initialData ? {
    ...initialData,
    // Add backend URL prefix to image URLs for display (if not already present)
    thumbnailUrl: initialData.thumbnailUrl
      ? (initialData.thumbnailUrl.startsWith('http')
          ? initialData.thumbnailUrl
          : `${process.env.NEXT_PUBLIC_BACKEND_URL}${initialData.thumbnailUrl}`)
      : initialData.thumbnailUrl,
    bannerUrls: Array.isArray(initialData.bannerUrls)
      ? initialData.bannerUrls.map((url: string) =>
          url.startsWith('http')
            ? url
            : `${process.env.NEXT_PUBLIC_BACKEND_URL}${url}`)
      : initialData.bannerUrls,
    metaTitle: (initialData as ExtendedProduct)?.metaTitle || "",
    metaDescription: (initialData as ExtendedProduct)?.metaDescription || "",
    metaKeywords: (initialData as ExtendedProduct)?.metaKeywords || "",
    metaSchema: (initialData as ExtendedProduct)?.metaSchema || "",
    description: (initialData as ExtendedProduct)?.description || "",
    shortDescription: (initialData as ExtendedProduct)?.shortDescription || "",
    features: (() => {
      const f = (initialData as ExtendedProduct)?.features;
      if (Array.isArray(f)) return f;
      if (typeof f === 'string' && f) {
        // Split by newlines and clean up carriage returns, filter empty lines
        return f.split(/\r?\n/).map(line => line.trim()).filter(line => line);
      }
      return [];
    })()
  } : initialFormData);
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<"content" | "description" | "seo">("content");
  const [isLoading, setIsLoading] = useState(false);
  
  // File handling state
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [bannerFiles, setBannerFiles] = useState<File[]>([]);
  // Removed unused thumbName state
  
  // Variant state
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [colorMedia, setColorMedia] = useState<Record<string, ColorMediaData>>({});
  
  // Refs
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const colorThumbRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const colorBannerRefs = useRef<Record<string, HTMLInputElement | null>>({});
  
  const isVariant = form.productType === "variant";
  const slug = useMemo(() => slugify(form.name), [form.name]);
  
  
  // Helper to clean URL for sending to backend (remove domain, keep relative path)
  const cleanUrlForBackend = (url: string): string => {
    if (!url) return url;
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || '';
    let cleanUrl = url;
    if (backendUrl && cleanUrl.startsWith(backendUrl)) {
      cleanUrl = cleanUrl.replace(backendUrl, '');
    }
    return cleanUrl.startsWith('/') ? cleanUrl : `/${cleanUrl}`;
  };
  // Initialize form data from initialData for edit mode
  useEffect(() => {
    if (mode === "edit" && initialData) {
      // Extract variants information to set selected colors and sizes
      if (initialData.productType === "variant" && initialData.variants) {
        const colors = Array.from(new Set((initialData.variants as ProductVariant[]).map(v => v.color)));
        const sizes = Array.from(new Set((initialData.variants as ProductVariant[]).map(v => v.size)));
        setSelectedColors(colors);
        setSelectedSizes(sizes);
        
        // Initialize colorMedia from existing product data
        if (initialData.colorMedia && typeof initialData.colorMedia === 'object') {
          const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
          const colorMediaData: Record<string, ColorMediaData> = {};
          Object.entries(initialData.colorMedia).forEach(([color, media]) => {
            if (media && typeof media === 'object') {
              colorMediaData[color] = {
                thumbnailUrl: media.thumbnailUrl ? `${backendUrl}${media.thumbnailUrl}` : undefined,
                bannerUrls: Array.isArray(media.bannerUrls) 
                  ? media.bannerUrls.map((url: string) => `${backendUrl}${url}`) 
                  : [],
                bannerFiles: [], // No files initially since these are existing URLs
                modified: false // Mark as not modified initially
              };
            }
          });
          console.log('Initializing colorMedia for edit mode:', colorMediaData);
          setColorMedia(colorMediaData);
        }
      }
    }
  }, [mode, initialData]);
  
  // Build all color-size combinations
  const variantCombos = useMemo(
    () => buildVariantCombos(selectedColors, selectedSizes),
    [selectedColors, selectedSizes]
  );
  
  // Keep form.variants in sync with selections
  useEffect(() => {
    if (!isVariant) return;
    const next = syncVariants((form.variants || []) as unknown as Variant[], variantCombos);
    if (JSON.stringify(next) !== JSON.stringify(form.variants || [])) {
      setField("variants", next as ProductVariant[]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variantCombos, isVariant]);
  
  const safeRevoke = useCallback((url?: string) => {
    if (url && url.startsWith("blob:")) {
      try { URL.revokeObjectURL(url); } catch {}
    }
  }, []);
  
  const isValidJson = (val: string) => {
    if (!val.trim()) return true;
    try {
      const parsed = JSON.parse(val);
      return typeof parsed === "object";
    } catch {
      return false;
    }
  };
  
  const validate = () => {
    const e: Record<string, string> = {};
    
    // Basic validations
    if (!form.name?.trim()) e.name = "Name is required";
    if (!form.category) e.category = "Category is required";
    
    if (!isVariant) {
      if (!form.price || form.price < 0) e.price = "Price must be a positive number";
      if (form.stock < 0) e.stock = "Stock cannot be negative";
      if (mode === "create" && !thumbFile && !form.thumbnailUrl?.trim()) {
        e.thumbnail = "Thumbnail is required";
      }
    } else {
      if (selectedColors.length === 0) e.colors = "Select at least one color";
      if (selectedSizes.length === 0) e.sizes = "Select at least one size";
    }
    
    // SEO validations
    if (form.metaTitle && form.metaTitle.length > META_TITLE_LIMIT) {
      e.metaTitle = `Keep under ${META_TITLE_LIMIT} characters`;
    }
    if (form.metaDescription && form.metaDescription.length > META_DESC_LIMIT) {
      e.metaDescription = `Keep under ${META_DESC_LIMIT} characters`;
    }
    if (!isValidJson(form.metaSchema || "")) {
      e.metaSchema = "Meta Schema must be valid JSON (JSON-LD).";
    }
    
    setErrors(e);
    return Object.keys(e).length === 0;
  };
  
  const setField = useCallback(<K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) => {
    setForm((prev) => {
      if (key === 'name' && typeof value === 'string') {
        const metaTitle = prev.metaTitle ? prev.metaTitle : value.slice(0, META_TITLE_LIMIT);
        return { ...prev, [key]: value, metaTitle };
      }
      return { ...prev, [key]: value };
    });
  }, []);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: "thumbnail" | "banner") => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    
    if (type === "thumbnail") {
      if (form.thumbnailUrl && form.thumbnailUrl.toString().startsWith("blob:")) {
        safeRevoke(form.thumbnailUrl.toString());
      }
      const url = URL.createObjectURL(file);
      setThumbFile(file);
      // Removed setThumbName since it was unused
      setField("thumbnailUrl", url);
      setErrors(prev => ({ ...prev, thumbnail: "" }));
    } else {
      const existing = form.bannerUrls || [];
      if (existing.length >= 10) {
        toast.error("Maximum 10 banner images allowed");
        return;
      }
      const url = URL.createObjectURL(file);
      setField("bannerUrls", [...existing, url]);
      setBannerFiles(prev => [...prev, file]);
    }
  };
  
  const handleMultipleBannerFiles = (files: FileList) => {
    const existing = form.bannerUrls || [];
    const spaceLeft = 5 - existing.length;
    const filesToAdd = Array.from(files).slice(0, spaceLeft);
    
    if (filesToAdd.length < files.length) {
      toast.error(`Only ${spaceLeft} more banner images can be added`);
    }
    
    filesToAdd.forEach(file => {
      if (file.type.startsWith("image/")) {
        const url = URL.createObjectURL(file);
        setField("bannerUrls", [...(form.bannerUrls || []), url]);
        setBannerFiles(prev => [...prev, file]);
      }
    });
  };
  
  const removeBanner = (index: number) => {
    const banners = [...(form.bannerUrls || [])];
    const [removed] = banners.splice(index, 1);
    if (removed) safeRevoke(removed.toString());
    setField("bannerUrls", banners);
    setBannerFiles(prev => prev.filter((_, i) => i !== index));
  };
  
  const handleColorThumbFiles = (color: string, files: FileList | File[]) => {
    const file = Array.from(files)[0];
    if (!file) return;
    
    setColorMedia((prev) => {
      const prevUrl = prev[color]?.thumbnailUrl;
      if (prevUrl && prevUrl.startsWith("blob:")) {
        safeRevoke(prevUrl);
      }
      const url = URL.createObjectURL(file);
      return {
        ...prev,
        [color]: {
          ...prev[color],
          thumbnailUrl: url,
          thumbFile: file,
          bannerUrls: prev[color]?.bannerUrls || [],
          modified: true
        },
      };
    });
  };
  
  const handleColorBannerFiles = (color: string, files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;
    
    setColorMedia((prev) => {
      const curr = prev[color] || { bannerUrls: [], bannerFiles: [] };
      const existing = curr.bannerUrls || [];
      const existingFiles = curr.bannerFiles || [];
      const spaceLeft = 10 - existing.length;
      const toAdd = incoming.slice(0, Math.max(0, spaceLeft));
      const urls = toAdd.map((f) => URL.createObjectURL(f));
      
      return { 
        ...prev, 
        [color]: { 
          ...curr, 
          bannerUrls: [...existing, ...urls],
          bannerFiles: [...existingFiles, ...toAdd],
          modified: true 
        } 
      };
    });
  };
  
  const removeColorBanner = (color: string, index: number) => {
    setColorMedia((prev) => {
      const banners = [...(prev[color]?.bannerUrls || [])];
      const files = [...(prev[color]?.bannerFiles || [])];
      const [removed] = banners.splice(index, 1);
      files.splice(index, 1);
      if (removed) safeRevoke(removed);
      return { 
        ...prev, 
        [color]: { 
          ...prev[color], 
          bannerUrls: banners,
          bannerFiles: files,
          modified: true 
        } 
      };
    });
  };
  
  const clearColorMedia = (color: string) => {
    setColorMedia((prev) => {
      const curr = prev[color];
      if (curr?.thumbnailUrl) safeRevoke(curr.thumbnailUrl);
      (curr?.bannerUrls || []).forEach(safeRevoke);
      return {
        ...prev,
        [color]: { bannerUrls: [], bannerFiles: [], modified: true }
      };
    });
    if (colorThumbRefs.current[color]) colorThumbRefs.current[color]!.value = "";
    if (colorBannerRefs.current[color]) colorBannerRefs.current[color]!.value = "";
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      if (errors.metaTitle || errors.metaDescription || errors.metaSchema) setActiveTab("seo");
      return;
    }
    
    setIsLoading(true);
    try {
      const fallbackMetaTitle = (form.metaTitle || form.name || "").slice(0, META_TITLE_LIMIT);
      
      const formData = new FormData();
      
      // Basic fields
      formData.append("name", form.name);
      formData.append("slug", slug);
      formData.append("category", form.category);
      formData.append("price", String(form.price ?? 0));
      if (form.discountedPrice !== undefined && form.discountedPrice !== null) {
        formData.append("discountedPrice", String(form.discountedPrice));
      }
      formData.append("stock", String(form.stock ?? 0));
      formData.append("status", form.status);
      formData.append("productType", form.productType || "single");
      
      // Description fields
      formData.append("description", form.description || "");
      formData.append("shortDescription", form.shortDescription || "");

      // Convert features array to string format for backend (JSON or newline-separated)
      if (Array.isArray(form.features)) {
        // Filter out empty features and join with newlines
        const featuresString = form.features.filter(f => f.trim()).join('\n');
        formData.append("features", featuresString);
      } else {
        formData.append("features", form.features || "");
      }

      // SEO fields
      formData.append("metaTitle", fallbackMetaTitle);
      formData.append("metaDescription", form.metaDescription || "");
      formData.append("metaKeywords", form.metaKeywords || "");
      formData.append("metaSchema", form.metaSchema || "");
      
      if (isVariant && form.variants) {
        // Handle variant products
        const variantStock = form.variants.reduce((sum, v) => sum + (Number((v as ProductVariant).stock) || 0), 0);
        const basePrice = (form.variants[0] as ProductVariant)?.price ?? 0;
        formData.set("stock", String(variantStock));
        formData.set("price", String(basePrice));
        formData.append("variants", JSON.stringify(form.variants));
        
        // Handle color-specific media
        console.log('Processing colorMedia for submission:', colorMedia);
        
        // If no colorMedia exists but we have variants, ensure each color gets processed
        if (Object.keys(colorMedia).length === 0 && selectedColors.length > 0) {
          console.log('No colorMedia found, but have selected colors:', selectedColors);
          // Initialize empty colorMedia for each selected color
          selectedColors.forEach(color => {
            if (!colorMedia[color]) {
              colorMedia[color] = { bannerUrls: [], modified: false };
            }
          });
        }
        
        for (const [color, media] of Object.entries(colorMedia)) {
          console.log(`Processing color ${color}:`, media);
          
          // Always process media in edit mode, regardless of modified status
          if (mode === "edit" || media.modified) {
            // Send new thumbnail file if uploaded
            if (media.thumbFile) {
              const thumbFileName = `${color}_${media.thumbFile.name}`;
              const renamedThumbFile = new File([media.thumbFile], thumbFileName, { type: media.thumbFile.type });
              formData.append("colorThumbnail", renamedThumbFile);
            } else if (media.thumbnailUrl && !media.thumbnailUrl.startsWith('blob:')) {
              // Keep existing thumbnail if no new file uploaded
              const cleanUrl = cleanUrlForBackend(media.thumbnailUrl);
              formData.append("existingColorThumbnails", JSON.stringify({ color, url: cleanUrl }));
            }
            
            // Send new banner files if uploaded
            if (media.bannerFiles && media.bannerFiles.length > 0) {
              media.bannerFiles.forEach((file, index) => {
                const bannerFileName = `${color}_${index}_${file.name}`;
                const renamedBannerFile = new File([file], bannerFileName, { type: file.type });
                formData.append("colorBanner", renamedBannerFile);
              });
            }
            
            // Always send existing banner URLs in edit mode
            const existingBanners = (media.bannerUrls || []).filter(url => 
              typeof url === 'string' && !url.startsWith('blob:')
            );
            if (existingBanners.length > 0) {
              const cleanUrls = existingBanners.map(cleanUrlForBackend);
              formData.append("existingColorBanners", JSON.stringify({ color, urls: cleanUrls }));
            }
          }
        }
      } else {
        // Handle single products
        if (thumbFile) formData.append("thumbnail", thumbFile);
        bannerFiles.forEach((f) => formData.append("banners", f));
      }
      
      // For edit mode, preserve existing images
      if (mode === "edit" && initialData) {
        if (!isVariant) {
          if (!thumbFile && initialData.thumbnailUrl) {
            // Clean the thumbnail URL to get relative path
            const cleanThumbUrl = cleanUrlForBackend(form.thumbnailUrl || initialData.thumbnailUrl);
            formData.append("existingThumbnail", cleanThumbUrl);
          }
          // Send the current banner URLs (which may have been modified by removal)
          // Filter out blob URLs and only keep actual server URLs
          const existingServerBanners = (form.bannerUrls || []).filter(url => 
            typeof url === 'string' && !url.startsWith('blob:')
          ).map(cleanUrlForBackend);
          if (existingServerBanners.length > 0 || bannerFiles.length > 0) {
            formData.append("existingBanners", JSON.stringify(existingServerBanners));
          }
        }
      }
      
      if (mode === "create") {
        await productService.createProduct(formData);
      } else {
        await productService.updateProduct((initialData as Product).id, formData);
      }
      
      if (onSubmit) {
        const submitData: ProductFormData = {
          ...form,
          slug,
          metaTitle: fallbackMetaTitle,
          metaDescription: form.metaDescription || "",
          metaKeywords: form.metaKeywords || "",
          metaSchema: form.metaSchema || ""
        };
        onSubmit(submitData);
      }
      
      toast.success(`Product ${mode === "create" ? "created" : "updated"} successfully!`);
      
      if (mode === "create") {
        // Reset form
        setForm(initialFormData);
        setSelectedColors([]);
        setSelectedSizes([]);
        setColorMedia({});
        setThumbFile(null);
        setBannerFiles([]);
        // Removed setThumbName since it was unused
        if (thumbInputRef.current) thumbInputRef.current.value = "";
        if (bannerInputRef.current) bannerInputRef.current.value = "";
      }
      
      if (onSuccess) onSuccess();
      
    } catch (error) {
      console.error(`Error ${mode === "create" ? "creating" : "updating"} product:`, error);
      toast.error(`Failed to ${mode} product`);
    } finally {
      setIsLoading(false);
    }
  };
  
  // SEO Preview
  const previewTitle = (form.metaTitle || form.name || "").slice(0, META_TITLE_LIMIT);
  const previewUrl = `/products/${slug || "your-slug"}`;
  const previewDesc = (form.metaDescription || `${form.name} - ${form.category} - Starting from £${form.price}`).slice(0, META_DESC_LIMIT);
  
  return (
    <div className="bg-white shadow sm:rounded-lg">
      <form onSubmit={handleSubmit} className="px-4 py-5 sm:p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            {mode === "create" ? "Create Product" : "Edit Product"}
          </h3>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            {[
              { key: "content", label: "Product Details" },
              { key: "description", label: "Description" },
              { key: "seo", label: "SEO" },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key as "content" | "description" | "seo")}
                className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
                  activeTab === t.key
                    ? "border-indigo-500 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        {/* CONTENT TAB */}
        {activeTab === "content" && (
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Compression T-Shirt"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">URL Slug</label>
                <input
                  type="text"
                  readOnly
                  value={slug}
                  className="mt-1 block w-full rounded-md border-gray-300 bg-gray-50 shadow-sm text-gray-500"
                />
                <p className="mt-1 text-xs text-gray-500">Auto-generated from name</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Category *</label>
                <select
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  value={form.category}
                  onChange={(e) => setField("category", e.target.value)}
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Price (£) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required={!isVariant}
                  disabled={isVariant}
                  placeholder="0.00"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-50"
                  value={form.price}
                  onChange={(e) => setField("price", Number(e.target.value))}
                />
                {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price}</p>}
                {isVariant && <p className="mt-1 text-xs text-gray-500">Set prices per variant below</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Discounted Price (£)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  disabled={isVariant}
                  placeholder="0.00"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-50"
                  value={form.discountedPrice ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setField("discountedPrice", val === "" ? undefined : Number(val));
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Stock</label>
                <input
                  type="number"
                  min="0"
                  disabled={isVariant}
                  placeholder="0"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-50"
                  value={form.stock}
                  onChange={(e) => setField("stock", Number(e.target.value))}
                />
                {errors.stock && <p className="mt-1 text-sm text-red-600">{errors.stock}</p>}
                {isVariant && <p className="mt-1 text-xs text-gray-500">Total stock will sum the variants</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <select
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  value={form.status}
                  onChange={(e) => setField("status", e.target.value as ProductFormData["status"])}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>
            </div>

            {/* Product Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Product Type</label>
              <div className="flex items-center gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="productType"
                    value="single"
                    checked={!isVariant}
                    onChange={() => {
                      setField("productType", "single");
                      setSelectedColors([]);
                      setSelectedSizes([]);
                      setField("variants", []);
                    }}
                    className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">Single Product</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="productType"
                    value="variant"
                    checked={isVariant}
                    onChange={() => setField("productType", "variant")}
                    className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">Variant Product (Colors & Sizes)</span>
                </label>
              </div>
            </div>

            {/* Variant Configuration */}
            {isVariant && (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-medium text-gray-700">Colors *</label>
                    {onManageAttributes && (
                      <button
                        type="button"
                        onClick={onManageAttributes}
                        className="text-sm text-indigo-600 hover:text-indigo-500"
                      >
                        Manage Colors
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {colorOptions.map((color) => (
                      <label key={color} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedColors.includes(color)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedColors([...selectedColors, color]);
                            } else {
                              setSelectedColors(selectedColors.filter(c => c !== color));
                            }
                          }}
                          className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">{color}</span>
                      </label>
                    ))}
                  </div>
                  {errors.colors && <p className="mt-1 text-sm text-red-600">{errors.colors}</p>}
                </div>

                <div>
                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-medium text-gray-700">Sizes *</label>
                    {onManageAttributes && (
                      <button
                        type="button"
                        onClick={onManageAttributes}
                        className="text-sm text-indigo-600 hover:text-indigo-500"
                      >
                        Manage Sizes
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {sizeOptions.map((size) => (
                      <label key={size} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedSizes.includes(size)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedSizes([...selectedSizes, size]);
                            } else {
                              setSelectedSizes(selectedSizes.filter(s => s !== size));
                            }
                          }}
                          className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">{size}</span>
                      </label>
                    ))}
                  </div>
                  {errors.sizes && <p className="mt-1 text-sm text-red-600">{errors.sizes}</p>}
                </div>

                {/* Variants Table */}
                {variantCombos.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Variant Pricing & Stock</label>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Color</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Size</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price (£)</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {(form.variants as ProductVariant[] || []).map((variant: ProductVariant, index: number) => (
                            <tr key={`${variant.color}-${variant.size}`}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{variant.color}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{variant.size}</td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  value={variant.price || ""}
                                  onChange={(e) => {
                                    const newVariants = [...(form.variants as ProductVariant[] || [])];
                                    newVariants[index] = { ...variant, price: Number(e.target.value) };
                                    setField("variants", newVariants);
                                  }}
                                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <input
                                  type="number"
                                  min="0"
                                  value={variant.stock || ""}
                                  onChange={(e) => {
                                    const newVariants = [...(form.variants as ProductVariant[] || [])];
                                    newVariants[index] = { ...variant, stock: Number(e.target.value) };
                                    setField("variants", newVariants);
                                  }}
                                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Images */}
            {!isVariant && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Thumbnail Image *</label>
                  <input
                    ref={thumbInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, "thumbnail")}
                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                  {form.thumbnailUrl && (
                    <div className="mt-2">
                      <Image
                        src={form.thumbnailUrl.toString()}
                        alt="Thumbnail preview"
                        width={150}
                        height={150}
                        className="object-cover rounded"
                        unoptimized
                      />
                    </div>
                  )}
                  {errors.thumbnail && <p className="mt-1 text-sm text-red-600">{errors.thumbnail}</p>}
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">Banner Images (Max 10)</label>
                  <div className="flex items-center">
                    <input
                      ref={bannerInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        if (e.target.files) {
                          handleMultipleBannerFiles(e.target.files);
                        }
                      }}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                    />
                    {form.bannerUrls && form.bannerUrls.length > 0 && (
                      <span className="ml-3 text-sm text-gray-500">
                        {form.bannerUrls.length}/10 images
                      </span>
                    )}
                  </div>
                  {form.bannerUrls && form.bannerUrls.length > 0 && (
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                      {form.bannerUrls.map((url, index) => (
                        <div key={index} className="relative group bg-gray-50 p-2 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all">
                          <div className="relative aspect-[3/2] overflow-hidden rounded-md">
                            <Image
                              src={url.toString()}
                              alt={`Banner ${index + 1}`}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                          <div className="absolute top-1 right-1">
                            <button
                              type="button"
                              onClick={() => removeBanner(index)}
                              className="bg-white bg-opacity-75 hover:bg-opacity-100 text-red-600 rounded-full w-7 h-7 flex items-center justify-center shadow hover:shadow-md transition-all"
                              aria-label={`Remove banner image ${index + 1}`}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                              </svg>
                            </button>
                          </div>
                          <div className="mt-2 text-center text-xs text-gray-500">
                            Banner {index + 1}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Color-specific images for variant products */}
            {isVariant && selectedColors.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-900">Color-Specific Images</h4>
                {selectedColors.map((color) => (
                  <div key={color} className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-all">
                    <h5 className="font-medium text-gray-700 mb-3 flex items-center">
                      <span className="inline-block w-4 h-4 rounded-full mr-2" style={{ backgroundColor: color.toLowerCase() }}></span>
                      {color}
                    </h5>
                    
                    <div className="space-y-3">
                      <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">Thumbnail</label>
                        <input
                          ref={(el) => { colorThumbRefs.current[color] = el; }}
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files) {
                              handleColorThumbFiles(color, e.target.files);
                            }
                          }}
                          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                        {colorMedia[color]?.thumbnailUrl && (
                          <div className="mt-3">
                            <div className="relative bg-gray-50 p-2 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all inline-block">
                              <div className="relative overflow-hidden rounded-md">
                                <Image
                                  src={colorMedia[color].thumbnailUrl!}
                                  alt={`${color} thumbnail`}
                                  width={120}
                                  height={120}
                                  className="object-cover rounded"
                                  unoptimized
                                />
                              </div>
                              <div className="mt-2 text-center text-xs text-gray-500">
                                {color} Thumbnail
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">Banners (Max 5)</label>
                        <div className="flex items-center">
                          <input
                            ref={(el) => { colorBannerRefs.current[color] = el; }}
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => {
                              if (e.target.files) {
                                handleColorBannerFiles(color, e.target.files);
                              }
                            }}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                          />
                          {colorMedia[color]?.bannerUrls && colorMedia[color].bannerUrls.length > 0 && (
                            <span className="ml-3 text-sm text-gray-500">
                              {colorMedia[color].bannerUrls.length}/5 images
                            </span>
                          )}
                        </div>
                        {colorMedia[color]?.bannerUrls && colorMedia[color].bannerUrls.length > 0 && (
                          <div className="mt-2 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1.5">
                            {colorMedia[color].bannerUrls.map((url, index) => (
                              <div key={index} className="relative group bg-white rounded border border-gray-200 hover:shadow-sm transition-all">
                                <div className="relative aspect-square">
                                  <Image
                                    src={url}
                                    alt={`${color} banner ${index + 1}`}
                                    fill
                                    className="object-cover"
                                    unoptimized
                                  />
                                </div>
                                <div className="absolute top-1 right-1">
                                  <button
                                    type="button"
                                    onClick={() => removeColorBanner(color, index)}
                                    className="absolute -top-2 -right-2 bg-white hover:bg-red-50 text-red-600 rounded-full w-6 h-6 flex items-center justify-center border border-red-200 shadow-sm hover:shadow transition-all"
                                    aria-label={`Remove ${color} banner image ${index + 1}`}
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                  </button>
                                </div>
                                <div className="p-0.5 text-center text-[11px] leading-tight text-gray-500 truncate">
                                  {color} {index + 1}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <button
                        type="button"
                        onClick={() => clearColorMedia(color)}
                        className="mt-2 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        Clear all {color} images
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* DESCRIPTION TAB */}
        {activeTab === "description" && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Short Description
                <span className="text-gray-400 text-xs ml-2">(Brief product summary, visible in listings)</span>
              </label>
              <textarea
                rows={3}
                placeholder="Enter a brief, compelling summary of the product (2-3 sentences)"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                value={form.shortDescription || ""}
                onChange={(e) => setField("shortDescription", e.target.value)}
                maxLength={500}
              />
              <p className="mt-1 text-xs text-gray-500">
                {(form.shortDescription || "").length}/500 characters
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Full Description
                <span className="text-gray-400 text-xs ml-2">(Detailed product information)</span>
              </label>
              <textarea
                rows={10}
                placeholder="Enter comprehensive product details, materials, care instructions, benefits, and any other relevant information."
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                value={form.description || ""}
                onChange={(e) => setField("description", e.target.value)}
              />
              <p className="mt-1 text-xs text-gray-500">
                Tip: Use line breaks for better formatting. Include materials, fit, care instructions, and benefits.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Key Features
                <span className="text-gray-400 text-xs ml-2">(Add product highlights)</span>
              </label>
              <div className="mt-2 space-y-2">
                {(Array.isArray(form.features) && form.features.length > 0 ? form.features : [""]).map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={feature}
                      onChange={(e) => {
                        const currentFeatures = Array.isArray(form.features) && form.features.length > 0 ? form.features : [""];
                        const newFeatures = [...currentFeatures];
                        newFeatures[index] = e.target.value;
                        setField("features", newFeatures);
                      }}
                      placeholder="Enter a key feature (e.g., Moisture-wicking fabric)"
                      className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const currentFeatures = Array.isArray(form.features) && form.features.length > 0 ? form.features : [""];
                        const newFeatures = currentFeatures.filter((_, i) => i !== index);
                        setField("features", newFeatures.length > 0 ? newFeatures : []);
                      }}
                      className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                      title="Remove feature"
                    >
                      <FiX className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    const currentFeatures = Array.isArray(form.features) ? form.features : [];
                    setField("features", [...currentFeatures, ""]);
                  }}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors border border-dashed border-indigo-300"
                >
                  <FiPlus className="h-4 w-4" />
                  Add Feature
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-500">
                Add key product features that will be displayed as bullet points on the product page.
              </p>
            </div>
          </div>
        )}

        {/* SEO TAB */}
        {activeTab === "seo" && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Meta Title <span className="text-gray-400">({(form.metaTitle || "").length}/{META_TITLE_LIMIT})</span>
              </label>
              <input
                type="text"
                placeholder="Keep it under ~60 characters, include primary keyword"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                value={form.metaTitle || ""}
                onChange={(e) => setField("metaTitle", e.target.value)}
                maxLength={120}
              />
              {errors.metaTitle && <p className="mt-1 text-sm text-red-600">{errors.metaTitle}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Meta Description{" "}
                <span className="text-gray-400">({(form.metaDescription || "").length}/{META_DESC_LIMIT})</span>
              </label>
              <textarea
                rows={3}
                placeholder="Compelling summary under ~155 characters"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                value={form.metaDescription || ""}
                onChange={(e) => setField("metaDescription", e.target.value)}
                maxLength={320}
              />
              {errors.metaDescription && <p className="mt-1 text-sm text-red-600">{errors.metaDescription}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Meta Keywords (comma-separated)</label>
              <input
                type="text"
                placeholder="e.g., compression shirt, athletic wear, gym clothing"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                value={form.metaKeywords || ""}
                onChange={(e) => setField("metaKeywords", e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Meta Schema (JSON-LD)</label>
              <textarea
                rows={8}
                placeholder='Paste valid JSON-LD here. Example: {"@context":"https://schema.org","@type":"Product",...}'
                className={`mt-1 block w-full font-mono text-sm rounded-md shadow-sm ${
                  errors.metaSchema ? "border-red-300 focus:border-red-400 focus:ring-red-200" : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                }`}
                value={form.metaSchema || ""}
                onChange={(e) => setField("metaSchema", e.target.value)}
              />
              {errors.metaSchema && <p className="mt-1 text-sm text-red-600">{errors.metaSchema}</p>}
            </div>

            {/* Google Preview */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Engine Preview</label>
              <div className="rounded-md border border-gray-200 p-4 bg-gray-50">
                <p className="text-sm text-[#1a0dab] leading-snug truncate">{previewTitle || "Your Product Title Here"}</p>
                <p className="text-xs text-[#006621]">{previewUrl}</p>
                <p className="text-sm text-gray-700">{previewDesc || "Your meta description preview will appear here."}</p>
              </div>
              <p className="mt-2 text-xs text-gray-500">Preview approximates Google snippets; actual display may vary.</p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {isLoading 
              ? (mode === "create" ? "Creating..." : "Updating...")
              : (mode === "create" ? "Create Product" : "Update Product")
            }
          </button>
        </div>
      </form>
    </div>
  );
}