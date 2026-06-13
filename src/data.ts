/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, TechInsight, Review } from './types';

export const CATEGORIES = [
  {
    id: 'phones',
    name: 'Phones',
    count: '01',
    description: 'Great cameras, beautiful screens, and easy to use.',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'laptops',
    name: 'Laptops',
    count: '02',
    description: 'Fast, quiet, and perfect for school, work, or fun.',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'gaming',
    name: 'Gaming',
    count: '03',
    description: 'High-speed screens and controls to play your favorite games.',
    image: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'audio',
    name: 'Audio',
    count: '04',
    description: 'Clear sound, deep bass, and comfortable to wear.',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'accessories',
    name: 'Accessories',
    count: '05',
    description: 'Fast chargers, cables, and keyboard accessories.',
    image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'smart-devices',
    name: 'Smart Devices',
    count: '06',
    description: 'Smart watches, home helpers, and smart clocks.',
    image: 'https://images.unsplash.com/photo-1543512214-318c7553f230?q=80&w=600&auto=format&fit=crop',
  },
];

export const PRODUCTS: Product[] = [
  // SPOTLIGHT PRODUCT
  {
    id: 'x1-ultra-workstation',
    name: 'X1 Ultra Laptop',
    brand: 'TechHead Studio',
    category: 'Laptops',
    price: 3899,
    rating: 4.9,
    reviewCount: 42,
    images: [
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1587831990711-23ca6441447b?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A super fast laptop with a bright screen, long battery life, and lots of storage.',
    description: 'Our most powerful laptop. It works incredibly fast, stays cool, and runs quietly. The strong metal case looks amazing and does not get dirty with fingerprints.',
    specs: {
      'Speed': 'Super Fast 24-Core Chip',
      'Memory': '128GB (Can open dozens of apps at once)',
      'Screen': '16.2" Bright Screen (Clear and smooth)',
      'Battery': 'Up to 18 Hours (Lasts all day)',
      'Body Design': 'Strong titanium metal case',
      'Cooling': 'Whisper-quiet fans inside',
    },
    colors: [
      { name: 'Dark Titanium', value: '#1C1C1E' },
      { name: 'Satin Silver', value: '#E5E5EA' },
    ],
    storageOptions: ['1TB Storage', '2TB Storage', '4TB Storage'],
    featured: true,
    tag: 'Our Best Pick',
    stock: 12,
    storyBlocks: [
      {
        title: 'Super Fast Performance',
        text: 'A super fast chip inside helps you open apps instantly, play games smoothly, and edit video without any lag.',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=600&auto=format&fit=crop',
      },
      {
        title: 'Cool and Extremely Quiet',
        text: 'We built this laptop to stay cool under pressure. Even when you are playing games or working hard, the fans stay ultra quiet like a soft whisper.',
        image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?q=80&w=600&auto=format&fit=crop',
      }
    ],
  },
  // NEW ARRIVALS
  {
    id: 'aura-tab-pro',
    name: 'Aura Tablet Pro',
    brand: 'TechHead Pro',
    category: 'Phones',
    price: 899,
    rating: 4.8,
    reviewCount: 31,
    images: [
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1527690184786-7d439e1e129c?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A beautiful 13-inch tablet that is super thin with a smooth screen that does not glare.',
    description: 'A tablet that feels like drawing on real paper. The screen is clear, bright, and lets you draw, write, or watch videos with ease.',
    specs: {
      'Screen Size': '13.1" Smooth Paper-Like Screen',
      'Picture Quality': 'Ultra-Clear High Resolution',
      'Memory': '16GB for smooth multitasking',
      'Weight': 'Very light and easy to carry',
    },
    colors: [
      { name: 'Matte Charcoal', value: '#242426' },
      { name: 'Ceramic White', value: '#F2F2F7' },
    ],
    storageOptions: ['256GB Storage', '512GB Storage', '1TB Storage'],
    newArrival: true,
    tag: 'New Item',
    stock: 25,
    storyBlocks: [
      {
        title: 'Feels Like Real Paper',
        text: 'The screen has a special texture that makes drawing feel like pencil on paper. It gives you great control when writing or sketching.',
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=600&auto=format&fit=crop',
      }
    ],
  },
  {
    id: 'sonic-buds-v2',
    name: 'Sonic Buds V2',
    brand: 'Acoustic Head',
    category: 'Audio',
    price: 199,
    rating: 4.7,
    reviewCount: 108,
    images: [
      'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'Comfortable wireless earbuds with amazing, clear sound and great bass.',
    description: 'These wireless earbuds sound incredible. They block out loud background noises so you can focus on your favorite music and podcasts.',
    specs: {
      'Sound': 'Deep Bass and Clear Vocals',
      'Noise Blocking': 'Blocks out loud outside noises',
      'Battery Life': 'Up to 8 hours on a single charge',
      'Charging Case': 'Holds 28 extra hours of power',
      'Wireless Connection': 'Strong and simple Bluetooth setup',
    },
    colors: [
      { name: 'Snow White', value: '#FFFFFF' },
      { name: 'Stealth Grey', value: '#2C2C2E' },
    ],
    newArrival: true,
    tag: 'Pure Sound',
    stock: 40,
    storyBlocks: [
      {
        title: 'Fits Comfortably and Snugly',
        text: 'The comfortable ear tips fit gently in your ears. They block out room noise and make the bass sound rich and warm without hurting your ears.',
        image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=600&auto=format&fit=crop',
      }
    ],
  },
  {
    id: 'terra-watch',
    name: 'Terra Smart Watch',
    brand: 'TechHead Active',
    category: 'Smart Devices',
    price: 449,
    rating: 4.6,
    reviewCount: 74,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A strong titanium smartwatch that tracks your steps, heart rate, and sleep.',
    description: 'Built to be tough. This watch is waterproof, scratchproof, and made of durable metal. It helps you keep track of your health every single day.',
    specs: {
      'Case Material': 'Strong and lightweight titanium metal',
      'Screen': 'Scratchproof sapphire glass face',
      'Health Tracker': 'Measures heart rate, sleep, and daily steps',
      'Battery': 'Lasts up to 5 days on one charge',
    },
    colors: [
      { name: 'Sand Gold', value: '#D4C3A3' },
      { name: 'Matt Black', value: '#101010' },
    ],
    newArrival: true,
    tag: 'Strong & Tough',
    stock: 18,
  },
  {
    id: 'voltpad-mini',
    name: 'VoltPad Charger',
    brand: 'VoltGrid',
    category: 'Accessories',
    price: 399,
    rating: 4.9,
    reviewCount: 52,
    images: [
      'https://images.unsplash.com/photo-1622445262465-2481c4574875?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A premium wireless charging pad that charges three devices at the same time.',
    description: 'A beautiful charging pad wrapped in soft leather. It keeps your desk neat and tidy by charging your phone, watch, and earbuds all at once without extra wires.',
    specs: {
      'Charging Spots': 'Three wireless areas (Phone, Watch, Buds)',
      'Surface': 'Soft, real leather that gets nicer with age',
      'Safety': 'Stays cool and turns off automatically when full',
    },
    colors: [
      { name: 'Saddle Tan Wood', value: '#8B5A2B' },
      { name: 'Matt Charcoal', value: '#1A1A1A' },
    ],
    newArrival: true,
    tag: 'Useful Desk Accessory',
    stock: 35,
  },
  {
    id: 'echo-dock-pro',
    name: 'Echo Home Speaker',
    brand: 'TechHead Home',
    category: 'Smart Devices',
    price: 129,
    rating: 4.5,
    reviewCount: 19,
    images: [
      'https://images.unsplash.com/photo-1543512214-318c7553f230?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A smart home assistant with a beautiful wooden finish and a soft digital clock.',
    description: 'This helpful little speaker plays music, answers questions, and controls your smart home. It has a real wood look that matches any room.',
    specs: {
      'Sound Output': 'Sounds great from anywhere in the room',
      'Clock': 'Soft glowing clock face on the front',
      'Smart Compatibility': 'Works with Alexa, Google, and Apple Home',
    },
    colors: [
      { name: 'Light Oak', value: '#DFD5C6' },
      { name: 'Dark Walnut', value: '#4A3B32' },
    ],
    newArrival: true,
    tag: 'Smart Home Helper',
    stock: 50,
  },

  // BEST SELLERS
  {
    id: 'zenith-anc-max',
    name: 'Zenith Headphones Max',
    brand: 'Acoustic Head',
    category: 'Audio',
    price: 549,
    rating: 4.9,
    reviewCount: 312,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'Super comfortable over-ear headphones that block out all outside noise.',
    description: 'These large premium headphones make you feel like you are in a quiet room alone. The soft ear cups stay cool and breathe naturally, making them perfect for long listening sessions.',
    specs: {
      'Sound Quality': 'Rich, clear sound like a live concert',
      'Noise Blocking': 'Blocks out loud background sounds completely',
      'Battery Life': 'Up to 40 hours on one charge',
      'Comfort': 'Soft memory foam cushions that breathe',
    },
    colors: [
      { name: 'Warm Cream', value: '#EFEFEA' },
      { name: 'Asphalt Black', value: '#252528' },
    ],
    bestSeller: true,
    tag: 'Customer Favorite',
    stock: 15,
  },
  {
    id: 'click-pro-tkl',
    name: 'Click Pro Keyboard',
    brand: 'TechHead Studio',
    category: 'Accessories',
    price: 229,
    rating: 4.8,
    reviewCount: 145,
    images: [
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A smooth and quiet mechanical keyboard for typing and gaming.',
    description: 'This keyboard feels amazing to type on. The keys are incredibly smooth and quiet, and the heavy metal base keeps it from sliding around on your desk.',
    specs: {
      'Keys': 'Quiet and buttery-smooth key switches',
      'Keycaps': 'Durable, non-fade keys that do not get shiny',
      'Case': 'Heavy metal frame that stays in place',
    },
    colors: [
      { name: 'Silver Steel', value: '#D8D8DB' },
      { name: 'Charcoal Black', value: '#1E1E22' },
    ],
    bestSeller: true,
    tag: 'Great for Typing',
    stock: 22,
  },
  {
    id: 'base-charge-100',
    name: 'Base Fast Charger 100',
    brand: 'VoltGrid',
    category: 'Accessories',
    price: 89,
    rating: 4.7,
    reviewCount: 220,
    images: [
      'https://images.unsplash.com/photo-1609154767011-aa74a8996fc4?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A tiny but super fast charger that fits right in your pocket.',
    description: 'A tiny charger that can charge your laptop, phone, and tablet all at the same time. It is much smaller than normal chargers and stays safe and cool.',
    specs: {
      'Ports': 'Charges up to 4 devices at once',
      'Speed': 'Fast 100-Watt power output',
      'Safety': 'Protects devices from overheating or overcharging',
    },
    colors: [
      { name: 'Ceramic Ivory', value: '#F9F9F6' },
      { name: 'Dark Slate', value: '#2C2D31' },
    ],
    bestSeller: true,
    tag: 'Super Speed Charger',
    stock: 60,
  },
  {
    id: 'swift-drive-2tb',
    name: 'Swift Hard Drive 2TB',
    brand: 'TechHead Studio',
    category: 'Accessories',
    price: 179,
    rating: 4.8,
    reviewCount: 92,
    images: [
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A super fast external hard drive that holds thousands of files and photos.',
    description: 'Save your photos, videos, and files in seconds. It is built in a tough, drop-safe case that is also waterproof.',
    specs: {
      'Storage': 'Huge 2 Terabyte storage (Holds millions of photos)',
      'Speed': 'Extremely fast saving and loading times',
      'Durability': 'Waterproof, dustproof, and drop-safe',
    },
    colors: [
      { name: 'Titanium Grey', value: '#505052' },
      { name: 'Sage Green', value: '#A0B2A6' },
    ],
    bestSeller: true,
    tag: 'Safe Storage',
    stock: 28,
  },
  {
    id: 'nova-phone-x',
    name: 'Nova Phone X',
    brand: 'TechHead Pro',
    category: 'Phones',
    price: 999,
    rating: 4.9,
    reviewCount: 450,
    images: [
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A fast smartphone with a bright screen and incredible cameras.',
    description: 'Our best phone yet. It has a beautiful borderless screen and three cameras on the back to take amazing photos and videos, even in the dark.',
    specs: {
      'Processor': 'Super fast everyday chip',
      'Cameras': 'Take crystal-clear photos and videos',
      'Screen Size': 'Big 6.7" smooth display',
      'Mobile Network': 'Fast 5G connectivity',
    },
    colors: [
      { name: 'Pearl White', value: '#FAFAFC' },
      { name: 'Deep Black', value: '#101012' },
    ],
    storageOptions: ['128GB Storage', '256GB Storage', '512GB Storage'],
    bestSeller: true,
    tag: 'Top Pick Phone',
    stock: 14,
  },
  {
    id: 'corebook-air',
    name: 'CoreBook Air Laptop',
    brand: 'TechHead Studio',
    category: 'Laptops',
    price: 1199,
    rating: 4.8,
    reviewCount: 180,
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'An ultra-thin, silent laptop that is lightweight and easy to carry.',
    description: 'Our lightest laptop. It is perfect for bringing to school or work. It has a beautiful metal case, lasts all day on one charge, and never makes a sound because it has no loud fans.',
    specs: {
      'Memory': '16GB memory for fast everyday loading',
      'Screen': '14.1" Crystal-clear, bright screen',
      'Weight': 'Very light (Only about 2.5 pounds)',
      'Ports': 'Two Type-C ports and a classic headphone jack',
    },
    colors: [
      { name: 'Silver Steel', value: '#DCDCDE' },
      { name: 'Charcoal Black', value: '#242426' },
    ],
    storageOptions: ['256GB Storage', '512GB Storage'],
    bestSeller: true,
    tag: 'Super Lightweight',
    stock: 19,
  },
  {
    id: 'pulse-speaker-mini',
    name: 'Pulse Speaker Mini',
    brand: 'Acoustic Head',
    category: 'Audio',
    price: 149,
    rating: 4.6,
    reviewCount: 88,
    images: [
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A small Bluetooth speaker with rich sound and deep bass.',
    description: 'This little wireless speaker fills the room with warm sound. Turn the fun wheel on top to easily adjust the volume.',
    specs: {
      'Sound': 'Spreads sound in all directions',
      'Bass': 'Deep, rich sound plates inside',
      'Waterproof': 'Safe from splashes of water',
    },
    colors: [
      { name: 'Soft Cream', value: '#EDECE7' },
      { name: 'Charcoal Grey', value: '#3E3E40' },
    ],
    bestSeller: true,
    tag: 'Perfect Gym or Room Friend',
    stock: 45,
  },
  {
    id: 'gamedeck-pro',
    name: 'GameDeck Pro Console',
    brand: 'TechHead Active',
    category: 'Gaming',
    price: 699,
    rating: 4.8,
    reviewCount: 112,
    images: [
      'https://images.unsplash.com/photo-1605901309584-818e25960a8f?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A portable gaming device to play all your favorite computer games on the go.',
    description: 'Play your favorite computer games anywhere. It has comfortable buttons, a bright, smooth screen, and plenty of power so games look and run great.',
    specs: {
      'Processor': 'Powerful gaming chip',
      'Memory': 'Fast memory for quick game loading',
      'Screen Size': '7.2" beautiful smooth touch display',
      'Cooling': 'Quiet internal fans keep it cool',
    },
    colors: [
      { name: 'Frosted White', value: '#ECEFF1' },
      { name: 'Space Black', value: '#121213' },
    ],
    storageOptions: ['512GB Storage', '1TB Storage'],
    bestSeller: true,
    tag: 'Gaming On The Go',
    stock: 16,
  }
];

export const TECH_INSIGHTS: TechInsight[] = [
  {
    id: 'phones-buy-year',
    title: 'Best Phones to Buy This Year: Our Easy Guide',
    category: 'Easy Guide',
    excerpt: 'We look at the newest phones to help you choose the best one for your budget and daily needs.',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=400&auto=format&fit=crop',
    date: 'June 10, 2026',
  },
  {
    id: 'choose-right-laptop',
    title: 'How to Choose the Right Laptop',
    category: 'Shopping Tips',
    excerpt: 'We explain what to look for, like screen size, battery speed, and storage, in simple, friendly words.',
    readTime: '8 min read',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=400&auto=format&fit=crop',
    date: 'May 28, 2026',
  },
  {
    id: 'gaming-setup-essentials',
    title: 'Simple Tips to Make Games Run Better',
    category: 'Pro Tips',
    excerpt: 'Easy ways to set up your screen, controllers, and desk so you can play your games without any slowdowns.',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?q=80&w=400&auto=format&fit=crop',
    date: 'April 14, 2026',
  },
  {
    id: 'why-original-chargers-matter',
    title: 'Why a Good Charger Keeps Your Phone Safe',
    category: 'Helpful Tips',
    excerpt: 'Cheap chargers can hurt your battery life. Learn why a high-quality charger keeps your device healthy and safe.',
    readTime: '9 min read',
    image: 'https://images.unsplash.com/photo-1609154767011-aa74a8996fc4?q=80&w=400&auto=format&fit=crop',
    date: 'March 09, 2026',
  }
];

export const REVIEWS: Review[] = [
  {
    id: 'rev-1',
    userName: 'Sarah Jenkins',
    rating: 5,
    productName: 'Zenith Headphones Max',
    text: 'Great sound and so comfortable! These headphones block out all the noise in my house so I can focus. Well worth the price.',
    date: 'May 12, 2026',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop'
  },
  {
    id: 'rev-2',
    userName: 'Marcus Aurelius',
    rating: 5,
    productName: 'CoreBook Air Laptop',
    text: 'I love how light this laptop is. It never makes a single noise when I am writing, and the metal body feels great.',
    date: 'June 02, 2026',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=100&auto=format&fit=crop'
  },
  {
    id: 'rev-3',
    userName: 'Kenji Sato',
    rating: 5,
    productName: 'Sonic Buds V2',
    text: 'These fit perfectly in my ears and never fall out. The battery charges fast, and I can still hear cars when riding my bike.',
    date: 'June 08, 2026',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop'
  },
  {
    id: 'rev-4',
    userName: 'Clara Montgomery',
    rating: 5,
    productName: 'Aura Tablet Pro',
    text: 'Drawing on this tablet feels just like using real paper and pencils. It is very easy to use and looks beautiful.',
    date: 'May 20, 2026',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=100&auto=format&fit=crop'
  }
];

export const BRANDS = [
  'Apple',
  'Samsung',
  'HP',
  'Dell',
  'Lenovo',
  'Sony',
  'JBL',
  'Logitech',
  'Anker',
  'Microsoft'
];
