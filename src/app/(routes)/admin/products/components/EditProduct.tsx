"use client";
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import CreateProductFormContent from "./CreateProductFormContent";
import type { Product } from "./AllProducts";
import type { Category } from "./CategoriesTab";
import { slugify, buildVariantCombos, syncVariants, validateProduct, type Variant, type ProductFormLike } from "../services/productCreateService";
import { productService } from "../services/productService";

// Get backend URL from environment variables
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '';

interface EditProductFormProps {
  productId: string;
  categories: Category[];
  colorOptions: string[];
  sizeOptions: string[];
  onManageAttributes?: () => void;
  onCancel: () => void;
  onSuccess: () => void;
}

export default function EditProduct({ 
  productId, 
  categories, 
  colorOptions, 
  sizeOptions, 
  onManageAttributes, 
  onCancel,
  onSuccess 
}: EditProductFormProps) {
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Product>({
    id: "",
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
    bannerNames?: string[];
    modified?: boolean;
    thumbFile?: File; // Track the actual file
    bannerFiles?: File[]; // Track the actual banner files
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

  // Helper function to format image URLs with backend URL if needed
  const formatImageUrl = (url: string): string => {
    if (!url) return url;
    // If URL doesn't start with http/https and doesn't include the backend URL, add it
    if (!url.startsWith('http') && !url.includes(BACKEND_URL)) {
      return `${BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`;
    }
    return url;
  };

  // Load product data when component mounts
  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const product = await productService.getProductById(productId);
        
        // Process product data to ensure URLs are properly formatted
        const processedProduct = {
          ...product,
          // Format thumbnailUrl if it exists and isn't a blob URL
          thumbnailUrl: product.thumbnailUrl && !product.thumbnailUrl.startsWith('blob:') ? 
            formatImageUrl(product.thumbnailUrl) : product.thumbnailUrl,
          // Format banner URLs if they exist
          bannerUrls: product.bannerUrls?.map(url => 
            url && !url.startsWith('blob:') ? formatImageUrl(url) : url
          ) || []
        };
        
        setForm(processedProduct);
        
        // Set variant options if it's a variant product
        if (product.productType === "variant" && product.variants && product.variants.length > 0) {
          const colors = Array.from(new Set(product.variants.map(v => v.color)));
          const sizes = Array.from(new Set(product.variants.map(v => v.size)));
          setSelectedColors(colors);
          setSelectedSizes(sizes);
          
          // Initialize colorMedia if it exists in the product data
          if (product.colorMedia) {
            // Convert the colorMedia to include the modified flag and format URLs
            const initialColorMedia = Object.entries(product.colorMedia).reduce((acc, [color, media]) => {
              acc[color] = {
                ...media,
                // Format thumbnailUrl if it exists and isn't a blob URL
                thumbnailUrl: media.thumbnailUrl && !media.thumbnailUrl.startsWith('blob:') ? 
                  formatImageUrl(media.thumbnailUrl) : media.thumbnailUrl,
                // Format banner URLs if they exist
                bannerUrls: (media.bannerUrls || []).map(url => 
                  url && !url.startsWith('blob:') ? formatImageUrl(url) : url
                ),
                modified: false, // Initialize as not modified
                thumbFile: undefined,
                bannerFiles: []
              };
              return acc;
            }, {} as Record<string, ColorMediaData>);
            
            setColorMedia(initialColorMedia);
          }
        }
        
        setLoading(false);
      } catch (error) {
        console.error("Failed to load product:", error);
        showToast("Failed to load product data", "error");
        onCancel(); // Go back if we can't load the product
      }
    };
    
    loadProduct();
  }, [productId, onCancel]);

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
      setField("variants", next as unknown as ProductFormLike["variants"]);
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
    let patched = form as ProductFormLike;
    if (isVariant) {
      const firstColorWithThumb = selectedColors.find((c) => colorMedia[c]?.thumbnailUrl);
      const repThumb = firstColorWithThumb ? colorMedia[firstColorWithThumb!].thumbnailUrl : undefined;
      const firstColorWithBanners = selectedColors.find((c) => (colorMedia[c]?.bannerUrls?.length || 0) > 0);
      const repBanners = firstColorWithBanners ? colorMedia[firstColorWithBanners!].bannerUrls : undefined;
      patched = {
        ...form,
        // In variant mode, validate using per-color media only
        thumbnailUrl: repThumb || form.thumbnailUrl,
        bannerUrls: repBanners || form.bannerUrls,
      } as ProductFormLike;
    }
    const e = validateProduct(patched, isVariant, selectedColors, selectedSizes);
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const safeRevoke = useCallback((url?: string) => {
    if (url && url.startsWith("blob:")) {
      try { URL.revokeObjectURL(url); } catch {}
    }
  }, []);
  
  // Drag & drop helpers
  const preventDefaults = (e: React.DragEvent) => { 
    e.preventDefault(); 
    e.stopPropagation(); 
  };
  
  const highlight = (el: HTMLDivElement | null, on: boolean) => { 
    if (!el) return; 
    el.classList.toggle("ring-2", on); 
    el.classList.toggle("ring-indigo-400", on); 
    el.classList.toggle("bg-indigo-50", on); 
  };

  // Handle thumbnail file selection for single products
  const handleThumbFiles = (files: FileList | File[]) => {
    const file = Array.from(files)[0];
    if (!file) return;
    safeRevoke(form.thumbnailUrl as string);
    const url = URL.createObjectURL(file);
    setThumbName(file.name);
    setField("thumbnailUrl", url as unknown as ProductFormLike["thumbnailUrl"]);
    setErrors((p) => ({ ...p, thumbnail: "" }));
    setThumbFile(file);
  };

  // Handle banner file selection for single products
  const handleBannerFiles = (files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;
    setErrors((prev) => ({ ...prev, banners: "" }));
    const existing = form.bannerUrls || [];
    const spaceLeft = 5 - existing.length;
    const toAdd = incoming.slice(0, Math.max(0, spaceLeft));
    const urls = toAdd.map((f) => URL.createObjectURL(f));
    setField("bannerUrls", [...existing, ...urls] as unknown as ProductFormLike["bannerUrls"]);
    setBannerFiles((prev) => [...prev, ...toAdd]);
    if (existing.length + incoming.length > 5) {
      setErrors((prev) => ({ ...prev, banners: "You can upload up to 5 banner images" }));
    }
  };

  // Clear all media for a specific color
  const clearColorMedia = (color: string) => {
    setColorMedia((prev) => {
      const curr = prev[color];
      if (curr?.thumbnailUrl) safeRevoke(curr.thumbnailUrl);
      (curr?.bannerUrls || []).forEach((u) => safeRevoke(u));
      const next = { ...prev };
      next[color] = { bannerUrls: [], bannerNames: [], modified: true, thumbFile: undefined, bannerFiles: [] };
      return next;
    });
    if (colorThumbRefs.current[color]) colorThumbRefs.current[color]!.value = "";
    if (colorBannerRefs.current[color]) colorBannerRefs.current[color]!.value = "";
  };

  const setField = useCallback((key: keyof ProductFormLike, value: ProductFormLike[keyof ProductFormLike]) => {
    setForm((prev) => {
      if (key === 'productType' && prev.productType !== value) {
        if (prev.thumbnailUrl && prev.thumbnailUrl.toString().startsWith('blob:')) {
          safeRevoke(prev.thumbnailUrl.toString());
        }
        (prev.bannerUrls || []).forEach(url => {
          if (url && url.toString().startsWith('blob:')) {
            safeRevoke(url.toString());
          }
        });
        if (value === 'variant') {
          return { ...prev, [key]: value, thumbnailUrl: '', bannerUrls: [] };
        }
      }
      return { ...prev, [key]: value };
    });
  }, [safeRevoke]);

  const handleColorThumbFiles = (color: string, files: FileList | File[]) => {
    const file = Array.from(files)[0];
    if (!file) return;
    setColorMedia((prev) => {
      const prevUrl = prev[color]?.thumbnailUrl;
      if (prevUrl && prevUrl.startsWith("blob:")) {
        try { URL.revokeObjectURL(prevUrl); } catch {}
      }
      const url = URL.createObjectURL(file);
      // Always use color-prefixed filename for thumbnails
      const thumbName = `${color}-thumb.jpg`;
      return {
        ...prev,
        [color]: {
          ...prev[color],
          thumbnailUrl: url,
          thumbName: thumbName,
          thumbFile: file, // Store the actual file
          modified: true
        },
      };
    });
  };

  const handleColorBannerFiles = (color: string, files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;
    setColorMedia((prev) => {
      const curr = prev[color] || { bannerUrls: [], bannerNames: [], bannerFiles: [] } as ColorMediaData;
      const existing = curr.bannerUrls || [];
      const existingFiles = curr.bannerFiles || [];
      const spaceLeft = 5 - existing.length;
      const toAdd = incoming.slice(0, Math.max(0, spaceLeft));
      const urls = toAdd.map((f) => URL.createObjectURL(f));
      const nextBanners = [...existing, ...urls];
      // Store color-prefixed filenames for banners
      const bannerNames = toAdd.map((_, i) => `${color}-banner-${existing.length + i}.jpg`);
      return { 
        ...prev, 
        [color]: { 
          ...curr, 
          bannerUrls: nextBanners,
          bannerNames: [...(curr.bannerNames || []), ...bannerNames],
          bannerFiles: [...existingFiles, ...toAdd], // Store the actual files
          modified: true
        } 
      };
    });
  };

  // Remove a single banner image for a given color
  const removeColorBannerAt = (color: string, index: number) => {
    setColorMedia((prev) => {
      const next = [...(prev[color]?.bannerUrls || [])];
      const nextNames = [...(prev[color]?.bannerNames || [])];
      const nextFiles = [...(prev[color]?.bannerFiles || [])];
      const [removed] = next.splice(index, 1);
      if (nextNames.length > index) {
        nextNames.splice(index, 1);
      }
      if (nextFiles.length > index) {
        nextFiles.splice(index, 1);
      }
      if (removed) safeRevoke(removed);
      
      return { 
        ...prev, 
        [color]: { 
          ...prev[color], 
          bannerUrls: next, 
          bannerNames: nextNames,
          bannerFiles: nextFiles,
          modified: true
        } 
      };
    });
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
      
      // Track all added files for console logging
      const addedFiles: { type: string; name: string; color?: string }[] = [];
      
      // Files - only append if new files were selected
      if (thumbFile) {
        fd.append("thumbnail", thumbFile);
        addedFiles.push({ type: "Main thumbnail", name: thumbFile.name });
      }
      
      bannerFiles.forEach((f) => {
        fd.append("banners", f);
        addedFiles.push({ type: "Main banner", name: f.name });
      });
      
      // Always include existing media data for both single and variant products
      if (form.thumbnailUrl && !form.thumbnailUrl.startsWith('blob:')) {
        let formattedThumbnailUrl = form.thumbnailUrl;
        if (!formattedThumbnailUrl.startsWith('http') && !formattedThumbnailUrl.includes(BACKEND_URL)) {
          formattedThumbnailUrl = `${BACKEND_URL}${formattedThumbnailUrl.startsWith('/') ? '' : '/'}${formattedThumbnailUrl}`;
        }
        fd.append("existingThumbnail", formattedThumbnailUrl);
      }
      
      if (form.bannerUrls && form.bannerUrls.length > 0) {
        const formattedBannerUrls = form.bannerUrls
          .filter(url => !url.startsWith('blob:'))
          .map(url => {
            if (!url.startsWith('http') && !url.includes(BACKEND_URL)) {
              return `${BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`;
            }
            return url;
          });
          
        fd.append("existingBanners", JSON.stringify(formattedBannerUrls));
      }

      // For variant products
      if (isVariant && payload.variants) {
        fd.append("variants", JSON.stringify(payload.variants || []));
        
        // Add colorMedia if available
        if (Object.keys(colorMedia).length > 0) {
          // Process color thumbnails and banners
          for (const [color, media] of Object.entries(colorMedia)) {
            // Add new thumbnail files with color metadata
            if (media.thumbFile) {
              // Use fixed field name and attach color as metadata
              fd.append('colorThumbnail', media.thumbFile, `${color}_${media.thumbFile.name}`);
              addedFiles.push({ type: "Color thumbnail", name: media.thumbFile.name, color });
            }
            
            // Add new banner files with color metadata
            if (media.bannerFiles && media.bannerFiles.length > 0) {
              media.bannerFiles.forEach((file) => {
                // Use fixed field name and attach color as metadata in filename
                fd.append('colorBanner', file, `${color}_${file.name}`);
                addedFiles.push({ type: "Color banner", name: file.name, color });
              });
            }
            
            // Add existing URLs
            if (media.thumbnailUrl && !media.thumbnailUrl.startsWith('blob:')) {
              let formattedThumbnailUrl = media.thumbnailUrl;
              if (!formattedThumbnailUrl.startsWith('http') && !formattedThumbnailUrl.includes(BACKEND_URL)) {
                formattedThumbnailUrl = `${BACKEND_URL}${formattedThumbnailUrl.startsWith('/') ? '' : '/'}${formattedThumbnailUrl}`;
              }
              
              fd.append('existingColorThumbnails', JSON.stringify({
                color,
                url: formattedThumbnailUrl
              }));
            }
            
            const existingBannerUrls = media.bannerUrls.filter(url => url && !url.startsWith('blob:'));
            if (existingBannerUrls.length > 0) {
              const formattedUrls = existingBannerUrls.map(url => {
                if (!url.startsWith('http') && !url.includes(BACKEND_URL)) {
                  return `${BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`;
                }
                return url;
              });
              
              fd.append('existingColorBanners', JSON.stringify({
                color,
                urls: formattedUrls
              }));
            }
          }
          
          // Create a proper Map-compatible object for MongoDB
          const cleanedColorMedia: Record<string, { thumbnailUrl?: string, bannerUrls: string[] }> = {};
          
          Object.entries(colorMedia).forEach(([color, media]) => {
            if (!media.modified && !media.thumbnailUrl && (!media.bannerUrls || media.bannerUrls.length === 0)) {
              return;
            }
            
            cleanedColorMedia[color] = {
              thumbnailUrl: media.thumbnailUrl && !media.thumbnailUrl.startsWith('blob:') ? media.thumbnailUrl : undefined,
              bannerUrls: media.bannerUrls.filter(url => url && !url.startsWith('blob:'))
            };
            
            if (!cleanedColorMedia[color].thumbnailUrl && cleanedColorMedia[color].bannerUrls.length === 0) {
              delete cleanedColorMedia[color];
            }
          });
          
          fd.append("colorMedia", JSON.stringify(cleanedColorMedia));
        }
      }
      
      // Display the added files in console
      console.log('%c=== ADDED FILES ===', 'background: #2ecc71; color: white; font-size: 14px; font-weight: bold; padding: 4px 8px;');
      
      if (addedFiles.length > 0) {
        addedFiles.forEach((file, index) => {
          const colorInfo = file.color ? ` (${file.color})` : '';
          console.log(`${index + 1}. ${file.type}${colorInfo}: ${file.name}`);
        });
        console.log(`%cTotal files added: ${addedFiles.length}`, 'color: #2ecc71; font-weight: bold;');
      } else {
        console.log('No new files added - only updating existing data');
      }
      
      console.log('%c==================', 'background: #2ecc71; color: white; font-size: 14px; font-weight: bold; padding: 4px 8px;');
     
      // Ready to submit the form data
      await productService.updateProduct(productId, fd);
      showToast("Product updated successfully", "success");
      onSuccess();
    } catch (err) {
      console.error("Failed to update product", err);
      showToast("Failed to update product", "error");
    }
  };

  // Cleanup color media when colors are deselected
  useEffect(() => {
    setColorMedia((prev) => {
      const next: Record<string, ColorMediaData> = {};
      selectedColors.forEach((c) => {
        next[c] = prev[c] || { bannerUrls: [], bannerNames: [], bannerFiles: [], modified: false };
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
  }, [selectedColors, safeRevoke]);
  
  // Cleanup all blob URLs when component unmounts
  useEffect(() => {
    return () => {
      // Clean up single product media
      if (form.thumbnailUrl && form.thumbnailUrl.toString().startsWith('blob:')) {
        safeRevoke(form.thumbnailUrl.toString());
      }
      (form.bannerUrls || []).forEach(url => {
        if (url && url.toString().startsWith('blob:')) {
          safeRevoke(url.toString());
        }
      });
      
      // Clean up variant product media
      Object.values(colorMedia).forEach(media => {
        if (media.thumbnailUrl && media.thumbnailUrl.startsWith('blob:')) {
          safeRevoke(media.thumbnailUrl);
        }
        (media.bannerUrls || []).forEach(url => {
          if (url && url.startsWith('blob:')) {
            safeRevoke(url);
          }
        });
      });
    };
  }, [form.thumbnailUrl, form.bannerUrls, colorMedia, safeRevoke]);

  if (loading) {
    return (
      <div className="bg-white shadow-sm ring-1 ring-gray-200/60 rounded-2xl p-8 text-center">
        <div className="animate-pulse">Loading product data...</div>
      </div>
    );
  }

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
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Edit Product</h2>
          <button 
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </div>
      <CreateProductFormContent
        form={form}
        errors={errors}
        isVariant={isVariant}
        slug={slug}
        statusId={statusId}
        nameId={nameId}
        slugId={slugId}
        catId={catId}
        priceId={priceId}
        discountedPriceId={discountedPriceId}
        stockId={stockId}
        categories={categories}
        colorOptions={colorOptions}
        sizeOptions={sizeOptions}
        selectedColors={selectedColors}
        setSelectedColors={setSelectedColors}
        selectedSizes={selectedSizes}
        setSelectedSizes={setSelectedSizes}
        variantCombos={variantCombos}
        setField={setField}
        handleSubmit={handleSubmit}
        onManageAttributes={onManageAttributes}
        onReset={onCancel}
        safeRevoke={safeRevoke}
        preventDefaults={preventDefaults}
        highlight={highlight}
        thumbInputRef={thumbInputRef}
        bannerInputRef={bannerInputRef}
        dropZoneThumbRef={dropZoneThumbRef}
        dropZoneBannersRef={dropZoneBannersRef}
        handleThumbFiles={handleThumbFiles}
        handleBannerFiles={handleBannerFiles}
        setBannerFiles={setBannerFiles}
        setThumbName={setThumbName}
        thumbName={thumbName}
        colorMedia={colorMedia}
        clearColorMedia={clearColorMedia}
        colorThumbRefs={colorThumbRefs}
        colorBannerRefs={colorBannerRefs}
        handleColorThumbFiles={handleColorThumbFiles}
        handleColorBannerFiles={handleColorBannerFiles}
        removeColorBannerAt={removeColorBannerAt}
        isEdit={true}
      />
    </div>
  );
}