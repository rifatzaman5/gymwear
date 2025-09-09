# 🛍️ Product Detail Service & API

A complete product detail system with its own public API that doesn't require authentication middleware.

## 🏗️ Structure

```
product-detail/
├── services/
│   └── productDetailService.ts    # Main service with API calls
├── types/
│   └── product.ts                 # Type definitions and transforms
├── components/
│   ├── RecommendedProductsNew.tsx # Uses new service
│   ├── ProductImageGallery.tsx    # Existing component
│   ├── ProductInfo.tsx            # Existing component
│   └── ProductHighlight.tsx       # Existing component
├── [id]/
│   └── page.tsx                   # Updated to use new service
└── README.md                      # This file
```

## 🌐 Backend API Endpoints (Public - No Auth Required)

All these endpoints are publicly accessible without authentication:

```
GET    /product-detail/:idOrSlug           # Get product by ID or slug
GET    /product-detail/:productId/related  # Get related products
GET    /products-by-category/:category     # Get products by category
GET    /products/search                    # Search products with filters
GET    /products/featured                  # Get featured products
GET    /products/top-rated                 # Get top-rated products
GET    /product-categories                 # Get all categories with counts
```

### API Examples

**Get Product Detail:**
```javascript
GET /product-detail/running-shoes-123
// or
GET /product-detail/64a1b2c3d4e5f6789

Response:
{
  "success": true,
  "message": "Product retrieved successfully",
  "product": {
    "_id": "64a1b2c3d4e5f6789",
    "name": "Running Shoes Pro",
    "slug": "running-shoes-pro",
    "description": "Professional running shoes...",
    "price": 2999,
    "discountedPrice": 2499,
    "category": "Footwear",
    "brand": "SportsBrand",
    "inStock": true,
    "stockQuantity": 50,
    "thumbnailUrl": "/uploads/products/shoe1.jpg",
    "colorMedia": {
      "red": {
        "thumbnailUrl": "/uploads/products/shoe1-red.jpg",
        "bannerUrls": ["/uploads/products/shoe1-red-banner.jpg"]
      }
    },
    "variants": [
      {
        "color": "red",
        "size": "M",
        "price": 2999,
        "discountedPrice": 2499,
        "stock": 10
      }
    ]
  }
}
```

**Search Products:**
```javascript
GET /products/search?q=shoes&category=footwear&minPrice=1000&maxPrice=5000&page=1&limit=12

Response:
{
  "success": true,
  "message": "Products retrieved successfully",
  "products": [...],
  "total": 25,
  "totalPages": 3,
  "currentPage": 1,
  "hasNextPage": true
}
```

## 🎯 Frontend Service Usage

### Basic Usage

```tsx
import { productDetailService } from '../services/productDetailService';

// Get product detail
const product = await productDetailService.getProductDetail('product-id-or-slug');

// Get related products
const related = await productDetailService.getRelatedProducts('product-id', 4);

// Search products
const searchResults = await productDetailService.searchProducts('running shoes', {
  category: 'footwear',
  minPrice: 1000,
  maxPrice: 5000,
  page: 1,
  limit: 12
});
```

### Helper Methods

```tsx
// Get full image URL
const imageUrl = productDetailService.getImageUrl('/uploads/product.jpg');

// Format price
const formattedPrice = productDetailService.formatPrice(2999); // "Rs 2,999"

// Calculate discount percentage
const discount = productDetailService.getDiscountPercentage(2999, 2499); // 17

// Check if on sale
const isOnSale = productDetailService.isOnSale(product);

// Get available colors
const colors = productDetailService.getAvailableColors(product);

// Get sizes for color
const sizes = productDetailService.getAvailableSizesForColor(product, 'red');
```

## 🔧 Type System

The service includes a bridge type system to maintain compatibility:

```tsx
import { transformProductForUI, type ProductForUI } from '../types/product';

// Convert API response to UI-compatible format
const product = await productDetailService.getProductDetail('id');
const uiProduct = transformProductForUI(product);
```

## 🎨 Component Integration

### Product Detail Page

```tsx
import { productDetailService } from '../services/productDetailService';
import { transformProductForUI } from '../types/product';

function ProductDetail() {
  const [product, setProduct] = useState<ProductForUI | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      const data = await productDetailService.getProductDetail(productId);
      const transformed = transformProductForUI(data);
      setProduct(transformed);
    };
    fetchProduct();
  }, [productId]);

  return (
    <div>
      <ProductInfo product={product} />
      <RecommendedProductsNew 
        currentProductId={product?._id}
        currentCategory={product?.category}
      />
    </div>
  );
}
```

### Recommended Products Component

```tsx
import { productDetailService } from '../services/productDetailService';

function RecommendedProducts({ currentProductId, currentCategory }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchRecommended = async () => {
      // Try related products first
      let result = await productDetailService.getRelatedProducts(currentProductId, 4);
      
      // Fallback to category products
      if (result.products.length < 4) {
        const categoryResult = await productDetailService.getProductsByCategory(
          currentCategory, 
          currentProductId, 
          8
        );
        result.products = [...result.products, ...categoryResult.products];
      }
      
      setProducts(result.products.slice(0, 8));
    };
    fetchRecommended();
  }, [currentProductId, currentCategory]);

  return (
    <div className="grid grid-cols-4 gap-6">
      {products.map(product => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
```

## ⚡ Performance Features

### Caching
- **API Responses**: Cached with `next: { revalidate: 300 }` (5 minutes)
- **Images**: Automatic CDN caching
- **Search Results**: Client-side caching

### Optimizations
- **Image URLs**: Automatic URL resolution
- **Lazy Loading**: Components load data only when needed
- **Error Boundaries**: Graceful error handling
- **Fallbacks**: Default data when API fails

## 🔍 Search & Filtering

Advanced search capabilities:

```tsx
const results = await productDetailService.searchProducts('shoes', {
  category: 'footwear',           // Filter by category
  minPrice: 1000,                 // Minimum price
  maxPrice: 5000,                 // Maximum price
  brand: 'Nike',                  // Filter by brand
  inStock: true,                  // Only in-stock items
  sortBy: 'price',                // Sort by: name, price, createdAt, rating
  sortOrder: 'asc',               // asc or desc
  page: 1,                        // Pagination
  limit: 12                       // Items per page
});
```

## 📱 Responsive Design

All components are mobile-optimized:
- **Grid Layouts**: Responsive breakpoints
- **Image Loading**: Optimized for mobile
- **Touch Interactions**: Mobile-friendly buttons
- **Performance**: Lazy loading and caching

## 🔧 Backend Implementation

### Controller Methods

```javascript
// src/controller/productDetailController.js

const getProductDetail = async (req, res) => {
  const { idOrSlug } = req.params;
  
  // Support both ID and slug
  let query = {};
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    query._id = idOrSlug;
  } else {
    query.slug = idOrSlug;
  }
  
  // Only published products
  query.status = 'published';
  
  const product = await Product.findOne(query);
  // ... return formatted response
};
```

### Routes Registration

```javascript
// Added to src/routes/allRoutes.js

router.get('/product-detail/:idOrSlug', productDetailController.getProductDetail);
router.get('/product-detail/:productId/related', productDetailController.getRelatedProducts);
router.get('/products-by-category/:category', productDetailController.getProductsByCategory);
router.get('/products/search', productDetailController.searchProducts);
router.get('/products/featured', productDetailController.getFeaturedProducts);
router.get('/products/top-rated', productDetailController.getTopRatedProducts);
router.get('/product-categories', productDetailController.getProductCategories);
```

## 🚀 Benefits

### For Users
- **Faster Loading**: No authentication checks
- **Better SEO**: Public endpoints work with search engines
- **Improved UX**: Seamless product browsing

### For Developers
- **Clean API**: Dedicated product detail endpoints
- **Type Safety**: Full TypeScript support
- **Easy Integration**: Simple service interface
- **Scalable**: Separate from admin functionality

### For Performance
- **Caching**: Aggressive caching strategies
- **CDN Ready**: Image URL optimization
- **Mobile Optimized**: Fast mobile loading

## 🎯 Key Features

✅ **Public API** - No authentication required  
✅ **Type Safe** - Full TypeScript coverage  
✅ **Performance Optimized** - Caching and lazy loading  
✅ **SEO Friendly** - Public endpoints for search engines  
✅ **Mobile Responsive** - Works on all devices  
✅ **Error Handling** - Graceful fallbacks  
✅ **Search & Filter** - Advanced product search  
✅ **Related Products** - Smart recommendations  
✅ **Image Optimization** - Automatic URL resolution  
✅ **Backward Compatible** - Works with existing components  

## 🔄 Migration from Admin Service

If you're migrating from the admin product service:

1. **Import the new service:**
```tsx
// Before
import { productService } from '../../admin/products/services/productService';

// After
import { productDetailService } from '../services/productDetailService';
```

2. **Use transform function:**
```tsx
// Before
const product = await productService.getProductById(id);

// After
const productData = await productDetailService.getProductDetail(id);
const product = transformProductForUI(productData);
```

3. **Update component props:**
```tsx
// The transform function ensures compatibility with existing components
<ProductInfo product={transformedProduct} />
```

Your product detail system is now completely independent with its own public API! 🎉