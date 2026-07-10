/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  uid: string;
  email: string;
  role: 'admin' | 'staff';
  status: 'active' | 'disabled';
  name: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: string[];
  createdAt: string;
}

export interface Transaction {
  id: string;
  refId: string; // Order ID or Repair ID
  refType: 'order' | 'repair';
  customerId: string;
  amount: number;
  method: string;
  status: 'success' | 'pending' | 'refunded' | 'failed';
  createdAt: string;
}

export interface ColorSwatch {
  name: string;
  hex?: string;
  value?: string;
}

export interface Product {
  id: string;
  // General Info
  name: string;
  shortDesc: string;
  description: string;
  type: string; 
  brand: string;
  model: string;
  series: string;
  manufacturer: string;
  condition: 'New' | 'Used' | 'Refurbished' | 'Open Box';
  category: string;
  subcategory?: string;
  tags: string[];
  tag?: string;
  keywords: string[];

  // Identifiers
  sku: string;
  barcode?: string;
  upc?: string;
  ean?: string;
  mpn?: string;
  serialNumber?: string;
  supplierProductCode?: string;
  internalProductCode?: string;

  // Pricing
  cost: number;
  price: number;
  salePrice?: number;
  wholesalePrice?: number;
  mapPrice?: number;
  currency: string;

  // Inventory
  stock: number;
  quantity?: number;
  reservedStock: number;
  availableStock: number;
  lowStockThreshold: number;
  reorderLevel: number;
  maxStockLevel: number;
  warehouseLocation: string;
  shelfLocation: string;
  storageBin: string;
  supplier?: string;
  supplierContact?: string;
  lastRestockDate?: string;
  nextExpectedRestock?: string;

  // Options
  colors?: ColorSwatch[];
  storageOptions?: string[];
  rating?: number;
  reviewCount?: number;
  storyBlocks?: { title: string; body?: string; text?: string; image?: string; align: 'left' | 'right' }[];

  // Media
  images: string[];
  galleryImages: string[];
  videoUrls: string[];
  documentUrls: string[];

  // Technical Specs
  specs: Record<string, string>;
  
  // Warranty
  warrantyPeriod?: string;
  warrantyType?: string;
  warrantyProvider?: string;
  
  // Shopify
  shopify: {
    status?: string;
    productType?: string;
    vendor?: string;
    collections?: string[];
    tags?: string[];
    seoTitle?: string;
    seoDescription?: string;
    handle?: string;
  };

  // Marketing & SEO
  featured?: boolean;
  newArrival?: boolean;
  bestSeller?: boolean;
  marketing: {
    seoTitle?: string;
    seoDescription?: string;
    seoKeywords?: string[];
    metaKeywords?: string[];
    socialCaption?: string;
    featured: boolean;
    trending: boolean;
    recommended: boolean;
    newArrival: boolean;
    bestSeller: boolean;
  };
  
  status: 'Draft' | 'Active' | 'Inactive' | 'Archived' | 'Out Of Stock' | 'Coming Soon' | 'Discontinued';
  createdAt: string;
  updatedAt: string;
  inventoryValue: number;
  collections?: string[];
  salesCount?: number;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  type: 'manual' | 'automatic';
  autoSort: null | 'newest' | 'bestsellers';
  displayOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  productName: string;
  text: string;
  date: string;
  avatar?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor: ColorSwatch;
  selectedStorage?: string;
}

export interface RepairBooking {
  id: string;
  deviceType: string;
  brandModel: string;
  issue: string;
  serviceMode: string;
  date: string;
  time: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  notes?: string;
  status: string;
  priceQuote: number;
  diagnosis?: string;
  estimatedCost?: number;
  createdAt?: string;
  device?: any;
  issueType?: string;
  description?: string;
  deliveryDate?: string;
  customerId?: string;
  priority?: string;
}

export interface Customer {
  id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postal_code?: string;
  country: string;
  created_at?: string;
}

export interface OrderItem {
  id?: string;
  order_id: string;
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  color?: string | null;
  storage?: string | null;
  created_at?: string;
}

export interface Order {
  id?: string;
  customer_id: string;
  status: 'Pending' | 'Preparing' | 'Ready for Pickup' | 'Completed' | 'Cancelled';
  payment_status: 'Payment Pending' | 'Paid';
  fulfillment_status: 'Pending' | 'Ready' | 'Fulfilled';
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  payment_method: string;
  shipping_address: string;
  created_at?: string;
}

export interface TechInsight {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  readTime: string;
  image: string;
  date: string;
}
