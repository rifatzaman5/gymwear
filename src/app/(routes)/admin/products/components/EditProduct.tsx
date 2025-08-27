"use client";
import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import CreateProductFormContent from "./CreateProductFormContent";
import type { Product } from "./AllProducts";
import type { Category } from "./CategoriesTab";
import { slugify, buildVariantCombos, syncVariants, validateProduct, type Variant, type ProductFormLike } from "../services/productCreateService";
import { productService } from "../services/productService";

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

  // Load product data when component mounts
  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const product = await productService.getProductById(productId);
        setForm(product);
        
        // Set variant options if it's a variant product
        if (product.productType === "variant" && product.variants && product.variants.length > 0) {
          const colors = Array.from(new Set(product.variants.map(v => v.color)));
          const sizes = Array.from(new Set(product.variants.map(v => v.size)));
          setSelectedColors(colors);
          setSelectedSizes(sizes);
          
          // Initialize colorMedia if it exists in the product data
          if (product.colorMedia) {
            setColorMedia(product.colorMedia);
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

  const safeRevoke = (url?: string) => {
    if (url && url.startsWith("blob:")) {
      try { URL.revokeObjectURL(url); } catch {}
    }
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
      
      // Files - only append if new files were selected
      if (thumbFile) fd.append("thumbnail", thumbFile);
      bannerFiles.forEach((f) => fd.append("banners", f));
      
      // Always include existing media data for both single and variant products
      if (form.thumbnailUrl && !form.thumbnailUrl.startsWith('blob:')) {
        fd.append("existingThumbnail", form.thumbnailUrl);
      }
      
      if (form.bannerUrls && form.bannerUrls.length > 0) {
        fd.append("existingBanners", JSON.stringify(
          form.bannerUrls.filter(url => !url.startsWith('blob:'))
        ));
      }

      // For variant products
      if (isVariant && payload.variants) {
        fd.append("variants", JSON.stringify(payload.variants || []));
        
        // Add colorMedia if available
        if (Object.keys(colorMedia).length > 0) {
          // Process all blob URLs to files first
          const blobPromises: Promise<void>[] = [];
          
          // Process color thumbnails
          for (const [color, media] of Object.entries(colorMedia)) {
            if (media.thumbnailUrl && media.thumbnailUrl.startsWith('blob:')) {
              const thumbPromise = async () => {
                try {
                  const response = await fetch(media.thumbnailUrl as string);
                  const blob = await response.blob();
                  const file = new File([blob], media.thumbName || `${color}-thumb.jpg`, { type: blob.type });
                  fd.append('colorThumbnail', file); // Use 'colorThumbnail' field for color-specific thumbnails
                  console.log(`Added thumbnail for color ${color}:`, file.name);
                } catch (error) {
                  console.error(`Failed to process thumbnail for ${color}:`, error);
                }
              };
              blobPromises.push(thumbPromise());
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
              }
            }
          }
          
          // Wait for all blob processing to complete
          console.log('Waiting for all blob promises to resolve...');
          await Promise.all(blobPromises);
          console.log('All blob promises resolved.');
          
          // Add colorMedia data - clean up before sending
          const cleanedColorMedia = Object.entries(colorMedia).reduce((acc, [color, media]) => {
            // Remove blob URLs and internal flags before sending to backend
            const cleanMedia = {
              ...media,
              // Keep only non-blob URLs
              bannerUrls: media.bannerUrls.filter(url => !url.startsWith('blob:')),
              thumbnailUrl: media.thumbnailUrl?.startsWith('blob:') ? undefined : media.thumbnailUrl
            };
            // Remove the modified flag as it's only for frontend tracking
            delete cleanMedia.modified;
            
            // Only include this color if it has content or was modified
            if (media.modified || cleanMedia.thumbnailUrl || cleanMedia.bannerUrls.length > 0) {
              acc[color] = cleanMedia;
            }
            return acc;
          }, {} as Record<string, Omit<ColorMediaData, 'modified'>>);
          
          fd.append("colorMedia", JSON.stringify(cleanedColorMedia));
        }
      }

      await productService.updateProduct(productId, fd);
      showToast("Product updated successfully", "success");
      onSuccess();
    } catch (err) {
      console.error("Failed to update product", err);
      showToast("Failed to update product", "error");
    }
  };

  const setField = <K extends keyof ProductFormLike>(key: K, value: ProductFormLike[K]) => {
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
    setField("thumbnailUrl", url as unknown as ProductFormLike["thumbnailUrl"]);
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
    setField("bannerUrls", [...existing, ...urls] as unknown as ProductFormLike["bannerUrls"]);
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
      // Always use color-prefixed filename for thumbnails
      const thumbName = `${color}-thumb.jpg`;
      return {
        ...prev,
        [color]: {
          thumbnailUrl: url,
          bannerUrls: prev[color]?.bannerUrls || [],
          bannerNames: prev[color]?.bannerNames || [],
          thumbName: thumbName,
          modified: true // Mark as modified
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
      // Store color-prefixed filenames for banners
      const bannerNames = toAdd.map((_, i) => `${color}-banner-${existing.length + i}.jpg`);
      return { 
        ...prev, 
        [color]: { 
          ...curr, 
          bannerUrls: nextBanners,
          bannerNames: [...(curr.bannerNames || []), ...bannerNames],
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
      if (nextNames.length > index) {
        nextNames.splice(index, 1);
      }
      if (removed) safeRevoke(removed);
      
      // Mark this color media as modified to ensure it's sent to the backend
      return { 
        ...prev, 
        [color]: { 
          ...prev[color], 
          bannerUrls: next, 
          bannerNames: nextNames,
          modified: true // Add a flag to track modifications
        } 
      };
    });
  };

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
