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
    description: 'Cinematic captures, absolute precision.',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'laptops',
    name: 'Laptops',
    count: '02',
    description: 'Quiet fans, continuous power, unthrottled chips.',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'gaming',
    name: 'Gaming',
    count: '03',
    description: 'Instant response, fluid latency tuning, immersion.',
    image: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'audio',
    name: 'Audio',
    count: '04',
    description: 'True sound architecture, crafted acoustics.',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'accessories',
    name: 'Accessories',
    count: '05',
    description: 'Sleek power hubs, precision mechanical decks.',
    image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'smart-devices',
    name: 'Smart Devices',
    count: '06',
    description: 'Intelligent controllers, ambient docks.',
    image: 'https://images.unsplash.com/photo-1543512214-318c7553f230?q=80&w=600&auto=format&fit=crop',
  },
];

export const PRODUCTS: Product[] = [
  // SPOTLIGHT PRODUCT
  {
    id: 'x1-ultra-workstation',
    name: 'X1 Ultra Workstation',
    brand: 'TechHead Studio',
    category: 'Laptops',
    price: 3899,
    rating: 4.9,
    reviewCount: 42,
    images: [
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1587831990711-23ca6441447b?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'The definitive creative powerhouse. M4 Nano, 128GB Unified Memory, zero thermal throttling.',
    description: 'The X1 Ultra is engineered for those who refuse to wait. Featuring our bespoke liquid-vapor thermodynamic chamber, it sustains heavy rendering workloads indefinitely. Finished in high-density space titanium, every surface is glass-bead blasted for an incredibly smooth matte texture that resists fingerprints and structural wear.',
    specs: {
      'Processor': 'Intel-M4 Nano Core 24-Thread',
      'Unified Memory': '128GB Ultra-LPDDR6X',
      'Graphics': '64-Core Ray Traced GPU',
      'Display': '16.2" OLED Pro-Motion 120Hz (3.2K)',
      'Battery Life': 'Up to 18 Hours sustained productivity',
      'Material': 'Grade 5 Bio-Titanium CNC Chassis',
      'Thermal Control': 'Integrated Active Dual Vapor Loop',
    },
    colors: [
      { name: 'Space Titanium', value: '#1C1C1E' },
      { name: 'Satin Alabaster', value: '#E5E5EA' },
    ],
    storageOptions: ['1TB NVMe Gen5', '2TB NVMe Gen5', '4TB NVMe Gen5'],
    featured: true,
    tag: 'Spotlight',
    stock: 12,
    storyBlocks: [
      {
        title: 'Unthrottled Nano Performance',
        text: 'The newly pioneered M4 Nano Processor combines extreme structural parallel cores with optimized memory buffers to make compile runs, 8K video exports, and heavy 3D visualizations instantaneous.',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=600&auto=format&fit=crop',
      },
      {
        title: 'Silent Vapor Loop Architecture',
        text: 'We replaced traditional thermal heatpipes with an advanced active vapor chamber. Even during 100% continuous CPU and GPU load, the dual-fan acoustics never exceed a whisper-quiet 24 decibels.',
        image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?q=80&w=600&auto=format&fit=crop',
      }
    ],
  },
  // NEW ARRIVALS
  {
    id: 'aura-tab-pro',
    name: 'Aura Tab Pro',
    brand: 'TechHead Pro',
    category: 'Phones', // Classified under Phones/Tablets category or portable smart
    price: 899,
    rating: 4.8,
    reviewCount: 31,
    images: [
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1527690184786-7d439e1e129c?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A flawless 13-inch creative canvas. Ultra-thin fluid glass, non-reflective micro-texture.',
    description: 'The Aura Tab Pro has been re-imagined with a focus on tactile creative feedback. Boasting our proprietary satin-glass surface, the screen emulates the resistance of premium paper when writing or painting, without sacrificing pixel clarity or color volume.',
    specs: {
      'Display': '13.1" Fluid-OLED 144Hz (matte)',
      'Resolution': '2880 x 1920 ProPixels',
      'System RAM': '16GB LPDDR5X',
      'Ink Latency': '1.2ms with TechHead Stylus V2',
      'Weight': 'Only 490 grams',
    },
    colors: [
      { name: 'Matte Obsidian', value: '#242426' },
      { name: 'Ceramic Chalk', value: '#F2F2F7' },
    ],
    storageOptions: ['256GB', '512GB', '1TB'],
    newArrival: true,
    tag: 'New Edition',
    stock: 25,
    storyBlocks: [
      {
        title: 'Tactile Drawing Resistance',
        text: 'Our micro-textured glass surface creates slight kinetic resistance for your pencil, offering professional digital artists the precise control and pressure tracking of traditional physical mediums.',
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
    shortDesc: 'Nothing but pure high-resolution latency-free acoustic resonance, encased in absolute luxury.',
    description: 'Composed of ultra-dense polymer shells with high-fidelity custom armature drivers, the Sonic Buds V2 reproduce absolute sound accuracy. Experience acoustic transparency and multi-grid active noise cancellation.',
    specs: {
      'Acoustic Driver': '11mm Custom Dual Magnet Armature',
      'ANC Rating': 'Up to -48dB Adaptive Cancellation',
      'Battery (Earbuds)': '8.5 hours (ANC enabled)',
      'Charging Case': 'Additional 28 hours, Qi-Wireless',
      'Connectivity': 'Bluetooth 5.4 Ultra-Codec',
    },
    colors: [
      { name: 'Polar Alabaster', value: '#FFFFFF' },
      { name: 'Stealth Grey', value: '#2C2C2E' },
    ],
    newArrival: true,
    tag: 'Pure Sound',
    stock: 40,
    storyBlocks: [
      {
        title: 'Zero-Leak Acoustic Sealed Chambers',
        text: 'The ergonomic design provides an absolute physical seal. Custom software monitors back-pressure 1000 times per second to optimize bass resonance without causing discomfort.',
        image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=600&auto=format&fit=crop',
      }
    ],
  },
  {
    id: 'terra-watch',
    name: 'Terra Watch',
    brand: 'TechHead Active',
    category: 'Smart Devices',
    price: 449,
    rating: 4.6,
    reviewCount: 74,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A beautiful titanium chronometer that tracks environmental bio-metrics, crafted for modern explorers.',
    description: 'Constructed to withstand 10-atmosphere pressure drops, the Terra Watch couples aerospace titanium with durable sapphire watch crystals to offer extreme resilience and stunning elegance on the wrist.',
    specs: {
      'Enclosure': 'Bio-Grade Titanium brushed casing',
      'Bezel Dial': 'Tactile physical rotating ring',
      'GPS Band': 'Dual-frequency Multi-Satellite Tracking',
      'Bio Sensors': 'Heart, SpO2, HRV, Electro-Thermal Bio-scanner',
    },
    colors: [
      { name: 'Aerospace Sand', value: '#D4C3A3' },
      { name: 'Surgical Black', value: '#101010' },
    ],
    newArrival: true,
    tag: 'Rugged Luxury',
    stock: 18,
  },
  {
    id: 'voltpad-mini',
    name: 'VoltPad Mini',
    brand: 'VoltGrid',
    category: 'Accessories',
    price: 399,
    rating: 4.9,
    reviewCount: 52,
    images: [
      'https://images.unsplash.com/photo-1622445262465-2481c4574875?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'Premium leather and tempered glass wireless station. Charges three items simultaneously.',
    description: 'Crafted from full-grain vegetable-tanned leather and high-performance copper charging cores, the VoltPad Mini organizes your tech workspace with high-end premium aesthetics.',
    specs: {
      'Output': 'Dual 15W Qi wireless coils + 5W Smart Watch core',
      'Input Port': 'USB-C (Power Delivery 45W required)',
      'Material Casing': 'Anodized Aluminum and full-grain leather surface',
    },
    colors: [
      { name: 'Tan Saddle Wood', value: '#8B5A2B' },
      { name: 'Carbon Black', value: '#1A1A1A' },
    ],
    newArrival: true,
    tag: 'Crafted Desk',
    stock: 35,
  },
  {
    id: 'echo-dock-pro',
    name: 'Echo Dock Pro',
    brand: 'TechHead Home',
    category: 'Smart Devices',
    price: 129,
    rating: 4.5,
    reviewCount: 19,
    images: [
      'https://images.unsplash.com/photo-1543512214-318c7553f230?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'Ambient smart assistant hub with real oak finish and warm glow clock face.',
    description: 'The Echo Dock Pro acts as a high-fidelity control deck for your home smart system. Wrapped in physical acoustic linen and crafted local wood, it blends with natural minimalist décor.',
    specs: {
      'Sensors': 'Temperature, Ambient Light, Barometric pressure',
      'Speaker Output': 'Dual-Acoustic 360 sound-stage',
      'Wireless Tech': 'Thread, Matter, Zigbee and HomeKit compatible',
    },
    colors: [
      { name: 'Natural Oak Wood', value: '#DFD5C6' },
      { name: 'Dark Walnut Wood', value: '#4A3B32' },
    ],
    newArrival: true,
    tag: 'Smart Living',
    stock: 50,
  },

  // BEST SELLERS
  {
    id: 'zenith-anc-max',
    name: 'Zenith ANC Max',
    brand: 'Acoustic Head',
    category: 'Audio',
    price: 549,
    rating: 4.9,
    reviewCount: 312,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'The gold standard in active noise cancellation. Bespoke beryllium transducers.',
    description: 'Built for audiophiles, the Zenith ANC Max combines absolute frequency responsiveness with deep sound isolation. The magnetic memory-foam ear cushions are wrapped in customized weave fabrics that stay cool and breathe naturally.',
    specs: {
      'Drivers': '40mm Custom Bespoke Beryllium Transducers',
      'Isolation Block': 'Adaptive Hybrid-9 microphone arrays',
      'Surround Engine': 'Uptuned Spatial Sound with dynamic head tracking',
      'Codec Tech': 'DAC 32-bit Native playback over ultra-lossless link',
      'Battery Space': '40 hours playback with maximum performance active',
    },
    colors: [
      { name: 'Warm Alabaster', value: '#EFEFEA' },
      { name: 'Stealth Asphalt', value: '#252528' },
    ],
    bestSeller: true,
    tag: 'Acoustic Masterpiece',
    stock: 15,
  },
  {
    id: 'click-pro-tkl',
    name: 'Click Pro TKL',
    brand: 'TechHead Studio',
    category: 'Accessories',
    price: 229,
    rating: 4.8,
    reviewCount: 145,
    images: [
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A flawless mechanical tenkeyless deck with custom pre-lubricated velvet switches.',
    description: 'The Click Pro TKL is designed for writers and programmers who appreciate deep satisfying tactile keys with absolute velvet-like dampening. Encased in a solid CNC milled heavy aluminum blocks.',
    specs: {
      'Switches': 'TechHead Custom Velvet Silent Linear (Lubed)',
      'Keycaps': 'Double-shot matte high-density PBT',
      'Mount system': 'Integrated Gasket-Mounted multi-layer silicone dampeners',
    },
    colors: [
      { name: 'Sandblasted Silver', value: '#D8D8DB' },
      { name: 'Anodized Carbon', value: '#1E1E22' },
    ],
    bestSeller: true,
    tag: 'Tactile Delight',
    stock: 22,
  },
  {
    id: 'base-charge-100',
    name: 'Base Charge 100',
    brand: 'VoltGrid',
    category: 'Accessories',
    price: 89,
    rating: 4.7,
    reviewCount: 220,
    images: [
      'https://images.unsplash.com/photo-1609154767011-aa74a8996fc4?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A pocket-sized 100W GaN fast charger. Powered by intelligent heat dispersion.',
    description: 'The Base Charge 100 delivers massive laptop-charging speed in a casing half the size of normal power bricks. Powered by GaN-IV silicon pathways.',
    specs: {
      'Total Ports': '3x USB-C Power Delivery + 1x USB-A FastCharge',
      'Power Scale': '100W maximum dynamic smart allocation',
      'Protection': 'Over-current, over-temp, active load checking (100 times/sec)',
    },
    colors: [
      { name: 'Ceramic Ivory', value: '#F9F9F6' },
      { name: 'Dark Slate', value: '#2C2D31' },
    ],
    bestSeller: true,
    tag: 'GaN Powerhouse',
    stock: 60,
  },
  {
    id: 'swift-drive-2tb',
    name: 'Swift Drive 2TB',
    brand: 'TechHead Studio',
    category: 'Accessories',
    price: 179,
    rating: 4.8,
    reviewCount: 92,
    images: [
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'Blazing fast USB4 solid state drive, encased in shockproof rubberized alloy.',
    description: 'For videographers and creators compiling assets on the go. Read speeds up to 3200MB/s sustain extreme transfer workflows without thermal slowdowns.',
    specs: {
      'Capacity': '2TB High-speed NVMe 3D NAND',
      'Interface': 'Full USB 4.0 / Thunderbolt 4 Compliant (40Gbps)',
      'Waterproof': 'IP67 rated, water and sand proof',
    },
    colors: [
      { name: 'Titanium Grey', value: '#505052' },
      { name: 'Rescue Sage', value: '#A0B2A6' },
    ],
    bestSeller: true,
    tag: 'Secure Storage',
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
    shortDesc: 'A flawless symphony of glass and polished steel. Captures cinema log space.',
    description: 'The Nova Phone X features our finest screen technology to date: an OLED display with incredibly slim sub-millimeter borders. Backed by a bespoke triple-lens camera matrix, it shoots direct uncompressed log video with custom color profiles built in.',
    specs: {
      'Processor': 'Octa-Core Bionic Spark CPU',
      'Main Camera': '50MP Primary sensor with Liquid Gimbal V2',
      'Screen Size': '6.7" Super OLED 1-120hz dynamic Refresh',
      'Cellular': 'Sub-6G UltraBand 5G Multi-antenna',
    },
    colors: [
      { name: 'Ethereal White', value: '#FAFAFC' },
      { name: 'Deep Platinum', value: '#101012' },
    ],
    storageOptions: ['128GB', '256GB', '512GB'],
    bestSeller: true,
    tag: 'Elite Mobile',
    stock: 14,
  },
  {
    id: 'corebook-air',
    name: 'CoreBook Air',
    brand: 'TechHead Studio',
    category: 'Laptops',
    price: 1199,
    rating: 4.8,
    reviewCount: 180,
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'The lightest laptop built for everyday creators. Zero fans, beautiful aluminum chassis.',
    description: 'A masterpiece of balance, weight, and battery performance. Encased in beautiful recycled metal and styled with luxurious margins, the CoreBook Air stays cool to the touch without ever relying on noisy spinning fans.',
    specs: {
      'RAM': '16GB Joint Unified Memory',
      'Display screen': '14.1" Liquid Retina IPS (500nits bright)',
      'Total Weight': '1.14 kilograms',
      'Ports': '2x Thunderbolt 4 / USB-C, 3.5mm hi-fi jack',
    },
    colors: [
      { name: 'Brushed Platinum', value: '#DCDCDE' },
      { name: 'Charcoal Black', value: '#242426' },
    ],
    storageOptions: ['256GB', '512GB'],
    bestSeller: true,
    tag: 'Ultra Portable',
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
    shortDesc: 'High-definition compact audio with rich bass and premium acoustic grille.',
    description: 'Enjoy room-filling custom sound from a beautifully designed speaker block that fits right in your palm. Designed with a gorgeous tactile mechanical dial on top to control volume and track sweeps.',
    specs: {
      'Sound Scale': 'Dynamic 20W Omni-directional array',
      'Acoustic Radiator': 'Dual passive custom-tuned bass plates',
      'Waterproof Armor': 'IPX6 splash-resistant certification',
    },
    colors: [
      { name: 'Soft Linen Cream', value: '#EDECE7' },
      { name: 'Carbon Matte Gray', value: '#3E3E40' },
    ],
    bestSeller: true,
    tag: 'Home Companion',
    stock: 45,
  },
  {
    id: 'gamedeck-pro',
    name: 'GameDeck Pro',
    brand: 'TechHead Active',
    category: 'Gaming',
    price: 699,
    rating: 4.8,
    reviewCount: 112,
    images: [
      'https://images.unsplash.com/photo-1605901309584-818e25960a8f?q=80&w=800&auto=format&fit=crop',
    ],
    shortDesc: 'A high-end handheld computer built to play modern AAA PC games on high graphics.',
    description: 'Designed in cooperation with elite esports champions. Dynamic tactile triggers, mechanical keyboard-grade switch keys, and a crystal clear 120Hz display with incredible peak brightness.',
    specs: {
      'Processor Core': 'Custom AMD Zen5 Extreme APU',
      'Memory Interface': '16GB Quad-Channel LPDDR5X (8533MT/s)',
      'Display screen': '7.2" OLED Variable Refresh rate (45-120Hz)',
      'Cooling engine': 'Jet-Stream low noise dual-exhaust piping',
    },
    colors: [
      { name: 'Frosted Transparent', value: '#ECEFF1' },
      { name: 'Obsidian Black', value: '#121213' },
    ],
    storageOptions: ['512GB', '1TB'],
    bestSeller: true,
    tag: 'Ultimate Handheld',
    stock: 16,
  }
];

export const TECH_INSIGHTS: TechInsight[] = [
  {
    id: 'phones-buy-year',
    title: 'Best Phones to Buy This Year: The Elite Guide',
    category: 'Comparison',
    excerpt: 'Detailed analysis of sensor pixel pitch, software support timelines, and thermodynamic cooling efficiency across premium smartphones.',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=400&auto=format&fit=crop',
    date: 'June 10, 2026',
  },
  {
    id: 'choose-right-laptop',
    title: 'How to Choose the Right Laptop in 2026',
    category: 'E-Guide',
    excerpt: 'Do you actually need a unified memory architecture? We break down compile speeds, video rendering buffers, and why vapor chambers prevent throttling.',
    readTime: '8 min read',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=400&auto=format&fit=crop',
    date: 'May 28, 2026',
  },
  {
    id: 'gaming-setup-essentials',
    title: 'Gaming Setup Essentials: Minimizing Input Lag',
    category: 'Pro Tips',
    excerpt: 'The math behind polling rates, keycap travel tolerances, and why standard Bluetooth accessories fail under high APM environments.',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?q=80&w=400&auto=format&fit=crop',
    date: 'April 14, 2026',
  },
  {
    id: 'why-original-chargers-matter',
    title: 'Why Original GaN Chargers Matter for Device Lifespans',
    category: 'Tech Deepdive',
    excerpt: 'Analyzing dynamic watt allocation curves. Cheap charging blocks burn battery cells due to unmoderated ripples. Heres how intelligent GaN-IV avoids overstress.',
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
    productName: 'Zenith ANC Max',
    text: 'Absolute sonic perfection. Reminds me of my old luxury analog audio setups but equipped with modern acoustics and premium noise isolation that completely quiet my home office. Worth every premium dollar.',
    date: 'May 12, 2026',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop'
  },
  {
    id: 'rev-2',
    userName: 'Marcus Aurelius',
    rating: 5,
    productName: 'CoreBook Air',
    text: 'Stripped down, beautifully industrial. The aluminum chassis is warm to the touch and the zero-fan design makes my writing sessions completely peaceful. Techhead has set a design benchmark here.',
    date: 'June 02, 2026',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=100&auto=format&fit=crop'
  },
  {
    id: 'rev-3',
    userName: 'Kenji Sato',
    rating: 5,
    productName: 'Sonic Buds V2',
    text: 'Seamless implementation. The ear tip seal is absolutely tight, and carrying case charges rapidly. The companion ambient transparency mode allows safe urban cycling to the office studio.',
    date: 'June 08, 2026',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop'
  },
  {
    id: 'rev-4',
    userName: 'Clara Montgomery',
    rating: 5,
    productName: 'Aura Tab Pro',
    text: 'The satin drawing surface feels incredibly natural. It mimics paper resistance perfectly when drawing layouts and editing illustrations in high resolution with almost sub-millisecond drawing feedback.',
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
