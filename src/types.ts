/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ColorSwatch {
  name: string;
  value: string; // Hex color code
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: 'Phones' | 'Laptops' | 'Audio' | 'Gaming' | 'Accessories' | 'Smart Devices';
  price: number;
  rating: number;
  reviewCount: number;
  images: string[];
  shortDesc: string;
  description: string;
  specs: Record<string, string>;
  colors: ColorSwatch[];
  storageOptions?: string[];
  featured?: boolean;
  newArrival?: boolean;
  bestSeller?: boolean;
  tag?: string;
  stock: number;
  storyBlocks?: { title: string; text: string; image: string }[];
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
  serviceMode: 'Carry-In' | 'Mail-In' | 'Home Visit';
  date: string;
  time: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  notes?: string;
  status: 'Pending' | 'In Progress' | 'Ready' | 'Completed';
  priceQuote: number;
}

export interface Order {
  id: string;
  date: string;
  items: {
    productId: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
    color: string;
    storage?: string;
  }[];
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  shippingAddress: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: string;
  status: 'Order Placed' | 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered';
  trackingNumber?: string;
  estimatedDelivery: string;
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
