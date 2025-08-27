"use client";
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import CreateProductFormContent from "./CreateProductFormContent";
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

export default function CreateProduct({ categories, colorOptions, sizeOptions, onManageAttributes }: CreateProductFormProps) {

  // Create refs for file inputs to reset them when needed
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const dropZoneThumbRef = useRef<HTMLDivElement>(null);
  const dropZoneBannersRef = useRef<HTMLDivElement>(null);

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

  // Per-color media state for variant products
  interface ColorMediaData {
    thumbnailUrl?: string;
    bannerUrls: string[];
    thumbName?: string;
    bannerNames?: string[];
    modified?: boolean; // Flag to track if this color media has been modified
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

  const safeRevoke = useCallback((url?: string) => {
    if (url && url.startsWith("blob:")) {
      try { URL.revokeObjectURL(url); } catch {}
    }
  }, []);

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
          // Process all blob URLs to files first
          const blobPromises: Promise<void>[] = [];
          
          // Create a clean version of colorMedia without blob URLs for sending to server
          const cleanColorMedia: Record<string, ColorMediaData> = {};
          
          // Process color thumbnails
          for (const [color, media] of Object.entries(colorMedia)) {
            // Initialize clean media entry
            cleanColorMedia[color] = {
              bannerUrls: [],
            };
            
            if (media.thumbnailUrl) {
              if (media.thumbnailUrl.startsWith('blob:')) {
                const thumbPromise = async () => {
                  try {
                    const response = await fetch(media.thumbnailUrl as string);
                    const blob = await response.blob();
                    // Always use color-prefixed filename for thumbnails
                    const file = new File([blob], `${color}-thumb.jpg`, { type: blob.type });
                    fd.append('colorThumbnail', file); // Use 'colorThumbnail' field for color-specific thumbnails
                    console.log(`Added thumbnail for color ${color}:`, file.name);
                  } catch (error) {
                    console.error(`Failed to process thumbnail for ${color}:`, error);
                  }
                };
                blobPromises.push(thumbPromise());
              } else {
                // Non-blob URL, keep it in the clean data
                cleanColorMedia[color].thumbnailUrl = media.thumbnailUrl;
              }
            }
            
            // Process color banners
            for (let i = 0; i < media.bannerUrls.length; i++) {
              const url = media.bannerUrls[i];
              if (url && url.startsWith('blob:')) {
                const bannerPromise = async () => {
                  try {
                    const response = await fetch(url as string);
                    const blob = await response.blob();
                    const file = new File([blob], `${color}-banner-${i}.jpg`, { type: blob.type });
                    fd.append('colorBanner', file); // Use 'colorBanner' field for color-specific banners
                    console.log(`Added banner for color ${color}, index ${i}:`, file.name);
                  } catch (error) {
                    console.error(`Failed to process banner for ${color} at index ${i}:`, error);
                  }
                };
                blobPromises.push(bannerPromise());
              } else if (url) {
                // Non-blob URL, keep it in the clean data
                cleanColorMedia[color].bannerUrls.push(url);
              }
            }
          }
          
          // Wait for all blob processing to complete
          console.log('Waiting for all blob promises to resolve...');
          await Promise.all(blobPromises);
          console.log('All blob promises resolved.');
          
          // Add clean colorMedia data (without blob URLs)
          fd.append("colorMedia", JSON.stringify(cleanColorMedia));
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

  const setField = useCallback(<K extends keyof ProductFormLike>(key: K, value: ProductFormLike[K]) => {
    setForm((prev) => {
      // If changing product type, clean up blob URLs
      if (key === 'productType' && prev.productType !== value) {
        // When switching product types, revoke all blob URLs
        if (prev.thumbnailUrl && prev.thumbnailUrl.toString().startsWith('blob:')) {
          safeRevoke(prev.thumbnailUrl.toString());
        }
        (prev.bannerUrls || []).forEach(url => {
          if (url && url.toString().startsWith('blob:')) {
            safeRevoke(url.toString());
          }
        });
        
        // Reset media fields when switching product types
        if (value === 'variant') {
          return { ...prev, [key]: value, thumbnailUrl: '', bannerUrls: [] };
        }
      }
      return { ...prev, [key]: value };
    });
  }, [safeRevoke]);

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
          bannerNames: prev[color]?.bannerNames || [],
          thumbName: `${color}-thumb.jpg`, // Always use color-prefixed filename
          modified: true // Mark as modified
        },
      };
    });
  };

  const handleColorBannerFiles = (color: string, files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;
    setColorMedia((prev) => {
      const curr = prev[color] || { bannerUrls: [], bannerNames: [] } as ColorMediaData;
      const existing = curr.bannerUrls || [];
      const spaceLeft = 5 - existing.length;
      const toAdd = incoming.slice(0, Math.max(0, spaceLeft));
      const urls = toAdd.map((f) => URL.createObjectURL(f));
      
      // Update banner names array
      const existingNames = curr.bannerNames || [];
      const newNames = toAdd.map((f, i) => `${color}-banner-${existing.length + i}.jpg`);
      const nextBannerNames = [...existingNames, ...newNames];
      
      const nextBanners = [...existing, ...urls];
      return { 
        ...prev, 
        [color]: { 
          ...curr, 
          bannerUrls: nextBanners, 
          bannerNames: nextBannerNames,
          modified: true // Mark as modified
        } 
      };
    });
  };

  const clearColorMedia = (color: string) => {
    setColorMedia((prev) => {
      const curr = prev[color];
      if (curr?.thumbnailUrl) safeRevoke(curr.thumbnailUrl);
      (curr?.bannerUrls || []).forEach((u) => safeRevoke(u));
      const next = { ...prev };
      next[color] = { bannerUrls: [], bannerNames: [], modified: true };
      return next;
    });
    if (colorThumbRefs.current[color]) colorThumbRefs.current[color]!.value = "";
    if (colorBannerRefs.current[color]) colorBannerRefs.current[color]!.value = "";
  };

  // Remove a single banner image for a given color
  const removeColorBannerAt = (color: string, index: number) => {
    setColorMedia((prev) => {
      const next = [...(prev[color]?.bannerUrls || [])];
      const nextNames = [...(prev[color]?.bannerNames || [])];
      const [removed] = next.splice(index, 1);
      nextNames.splice(index, 1);
      if (removed) safeRevoke(removed);
      return { 
        ...prev, 
        [color]: { 
          ...prev[color], 
          bannerUrls: next, 
          bannerNames: nextNames,
          modified: true 
        } 
      };
    });
  };

  // Reset action that preserves current status selection
  const resetPreservingStatus = () => {
    // Clear previews and inputs
    safeRevoke(form.thumbnailUrl as string);
    (form.bannerUrls || []).forEach((u) => safeRevoke(u as string));
    if (thumbInputRef.current) thumbInputRef.current.value = "";
    if (bannerInputRef.current) bannerInputRef.current.value = "";
    setThumbName("");
    setErrors({});
    setSelectedColors([]);
    setSelectedSizes([]);
    setColorMedia({});
    // Preserve status
    setForm({ name: "", category: "", price: 0, stock: 0, status: form.status, thumbnailUrl: "", bannerUrls: [], productType: "single", variants: [] });
    setThumbFile(null);
    setBannerFiles([]);
  };

  // Cleanup color media when colors are deselected
  useEffect(() => {
    setColorMedia((prev) => {
      const next: Record<string, ColorMediaData> = {};
      selectedColors.forEach((c) => {
        next[c] = prev[c] || { bannerUrls: [], bannerNames: [], modified: false };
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
  
  // Handle product type change to clean up media when switching between single/variant
  useEffect(() => {
    // When switching to variant mode, clear single product media
    if (form.productType === 'variant') {
      if (form.thumbnailUrl) {
        safeRevoke(form.thumbnailUrl as string);
      }
      (form.bannerUrls || []).forEach((url) => {
        if (url && url.toString().startsWith('blob:')) {
          safeRevoke(url.toString());
        }
      });
      // Reset single product media fields
      setField('thumbnailUrl', '' as unknown as NewProduct['thumbnailUrl']);
      setField('bannerUrls', [] as unknown as NewProduct['bannerUrls']);
      setThumbFile(null);
      setBannerFiles([]);
      if (thumbInputRef.current) thumbInputRef.current.value = "";
      if (bannerInputRef.current) bannerInputRef.current.value = "";
    }
  }, [form.productType, form.thumbnailUrl, form.bannerUrls, safeRevoke, setField, setThumbFile, setBannerFiles]);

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
        onReset={resetPreservingStatus}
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
      />
    </div>
  );
}
