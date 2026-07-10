/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Laptop, Smartphone, Music, Gamepad, Sparkles, Heart, ShoppingBag, 
  User, Wrench, Grid, Compass, HelpCircle, X, ShieldCheck, ArrowRight,
  Menu, Info, Terminal, Settings, Search, Check
} from 'lucide-react';
import { Routes, Route, useNavigate, useLocation, Navigate, useParams } from 'react-router-dom';

// Models, Mock Data & Interlocking Views
import { Product, ColorSwatch, CartItem, Order, RepairBooking } from './types';
import { PRODUCTS } from './data';

import { Toaster } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
// Custom Sub-Views
import HomeView from './components/HomeView';
import ProductsPage from './components/ProductsPage';
import ProductDetailView from './components/ProductDetailView';
import CartView from './components/CartView';
import CheckoutView from './components/CheckoutView';
import RepairView from './components/RepairView';
import AccountView from './components/AccountView';
import OrderTrackingView from './components/OrderTrackingView';
import AuthView from './components/AuthView';
import { ProtectedRoute } from './components/ProtectedRoute';
import ContactView from './components/ContactView';
import AdminDashboard from './components/AdminDashboard';
import { OrderInformationPage } from './components/OrderInformationPage';
import CollectionDetailView from './components/CollectionDetailView';
import SplashScreen from './components/SplashScreen';
import ProductImage from './components/ProductImage';
import { fetchProducts, fetchRepairs, fetchOrders, createOrder, createRepairBooking } from './lib/dataService';

// Wrapper to handle direct navigation to product pages
const ProductDetailWrapper = ({ products, selectedProduct, onNavigate, onAddToCart, onAddToWishlist, wishlistIds }: any) => {
  const { id } = useParams();
  const product = selectedProduct || products.find((p: any) => p.id === id);
  
  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center p-24 text-center">
        <h2 className="text-xl font-bold mb-4">Product Not Found</h2>
        <button onClick={() => onNavigate('catalog')} className="px-6 py-2 bg-black text-white rounded-full text-xs font-bold uppercase tracking-wider">
          Return to Shop
        </button>
      </div>
    );
  }
  
  return (
    <ProductDetailView 
      product={product}
      onNavigate={onNavigate}
      onAddToCart={onAddToCart}
      onAddToWishlist={onAddToWishlist}
      wishlistIds={wishlistIds}
    />
  );
};

// Wrapper to handle direct navigation to collection pages
const CollectionDetailWrapper = ({ products, selectedProduct, onNavigate, onAddToCart, onAddToWishlist, wishlistIds }: any) => {
  const { id } = useParams();
  
  if (!id) {
    return (
      <div className="flex flex-col items-center justify-center p-24 text-center">
        <h2 className="text-xl font-bold mb-4">Collection Not Found</h2>
        <button onClick={() => onNavigate('home')} className="px-6 py-2 bg-black text-white rounded-full text-xs font-bold uppercase tracking-wider">
          Return to Home
        </button>
      </div>
    );
  }
  
  return (
    <CollectionDetailView 
      slug={id}
      onNavigate={onNavigate}
      onAddToCart={onAddToCart}
      onAddToWishlist={onAddToWishlist}
      wishlistIds={wishlistIds}
    />
  );
};

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // Splash state
  const [showSplash, setShowSplash] = useState(true);

  // Navigation & Page State
  // Active views: 'home' | 'catalog' | 'collection-detail' | 'product-detail' | 'cart' | 'checkout' | 'repairs' | 'account' | 'tracking' | 'contact' | 'admin'
  const [currentView, setCurrentView] = useState<string>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [initialCatalogCategory, setInitialCatalogCategory] = useState<string | null>(null);

  // Sync currentView with URL path
  useEffect(() => {
    const path = location.pathname;
    if (path === '/') setCurrentView('home');
    else if (path === '/products' || path === '/shop' || path === '/catalog') setCurrentView('catalog');
    else if (path === '/cart') setCurrentView('cart');
    else if (path === '/checkout') setCurrentView('checkout');
    else if (path === '/repairs') setCurrentView('repairs');
    else if (path === '/account') setCurrentView('account');
    else if (path === '/tracking') setCurrentView('tracking');
    else if (path === '/contact') setCurrentView('contact');
    else if (path === '/admin') setCurrentView('admin');
    else if (path.startsWith('/product/')) setCurrentView('product-detail');
    else if (path.startsWith('/collection/')) setCurrentView('collection-detail');
  }, [location.pathname]);

  // Core business states
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [syncStatus, setSyncStatus] = useState<any>(null);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('techhead_cart_data');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState<Product[]>([]);

  // Persist cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('techhead_cart_data', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to persist cart data', e);
    }
  }, [cart]);

  // Fetch sync status
  useEffect(() => {
    const checkSyncStatus = async () => {
      try {
        const res = await fetch('/api/sync/status');
        if (res.ok) {
          const data = await res.json();
          setSyncStatus(data);
        } else {
          setSyncStatus(null);
        }
      } catch (err) {
        console.warn('Sync API unavailable (Expected in dev)', err);
        setSyncStatus(null);
      }
    };
    checkSyncStatus();
  }, []);

  // Fetch live products from Supabase (Optimized with caching)
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const allProducts = await fetchProducts();
        const activeProducts = (allProducts || []).filter(p => p.status?.toLowerCase() === 'active');
        
        setProducts(activeProducts);
      } catch (err) {
        console.error('Failed to load products', err);
      } finally {
        setLoadingProducts(false);
      }
    };
    loadProducts();
  }, []);
  
  // Seed initial mock order database
  const [orders, setOrders] = useState<Order[]>([
    {
      id: 'TH-2026-X84A',
      date: '2026-06-11',
      items: [
        {
          productId: 'x1-ultra-workstation',
          name: 'TechHead X1 Ultra Workstation',
          image: PRODUCTS[0].images[0],
          price: 2499,
          quantity: 1,
          color: 'Cosmic Slate',
          storage: '2TB PCIe Gen5 SSD'
        }
      ],
      subtotal: 2499,
      shipping: 0,
      tax: 200,
      discount: 0,
      total: 2699,
      shippingAddress: {
        name: 'Jane Montgomery',
        email: 'jane@creativestudios.com',
        phone: '+1 (555) 902-8324',
        address: '100 Silicon Boulevard, Suite 300',
        city: 'Silicon Valley, CA',
        postalCode: '94105',
        country: 'United States'
      },
      paymentMethod: 'Credit Card (•••• •••• •••• 4111)',
      status: 'Shipped',
      trackingNumber: 'TH-TRACK-201948',
      estimatedDelivery: '2026-06-15'
    }
  ]);

  // Seed initial mock repair diagnostics database
  const [bookings, setBookings] = useState<RepairBooking[]>([
    {
      id: 'TH-REP-CASE-7890-S',
      deviceType: 'Laptops',
      brandModel: 'MacBook Pro M1 Max 16-inch',
      issue: 'Screen Glass Replacement & Calibration',
      serviceMode: 'Carry-In',
      date: '2026-06-16',
      time: 'Midday (12:00 - 15:30)',
      contactName: 'Jane Montgomery',
      contactEmail: 'jane@creativestudios.com',
      contactPhone: '+1 (555) 902-8324',
      notes: 'Dropped near metal workspace desks. Outer housing is pristine but display screen has internal grid fractures.',
      status: 'Pending',
      priceQuote: 260
    }
  ]);

  // Fetch live repairs from Supabase (Optimized with caching)
  useEffect(() => {
    const loadRepairs = async () => {
      try {
        const fetchedBookings = await fetchRepairs();
        if (fetchedBookings.length > 0) {
          setBookings(fetchedBookings);
        }
      } catch (err) {
        console.error('Failed to load repairs', err);
      }
    };
    loadRepairs();
  }, []);

  // Fetch live orders from Supabase (Optimized with caching)
  useEffect(() => {
    const loadOrders = async () => {
      try {
        const fetchedOrders = await fetchOrders();
        if (fetchedOrders.length > 0) {
          setOrders(fetchedOrders);
        }
      } catch (err) {
        console.error('Failed to load orders', err);
      }
    };
    loadOrders();
  }, []);

  const [prefilledOrderId, setPrefilledOrderId] = useState<string | null>(null);
  const [prefilledEmail, setPrefilledEmail] = useState<string | null>(null);
  const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cartBounce, setCartBounce] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Scroll Position tracker for Parallax and Navbar Glassiness
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const handleScroll = () => {
      const scrolled = window.scrollY;
      document.documentElement.style.setProperty('--scroll-y', `${scrolled}px`);
      
      const navbar = document.getElementById('global-navbar');
      if (navbar) {
        if (scrolled > 50) {
          navbar.classList.add('glass', 'shadow-premium');
          navbar.classList.remove('bg-brand-warm-bg/60');
        } else {
          navbar.classList.remove('glass', 'shadow-premium');
          navbar.classList.add('bg-brand-warm-bg/60');
        }
      }
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // IntersectionObserver for Scroll Reveal
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('.reveal-on-scroll, .stagger-container').forEach(el => {
        el.classList.add('is-revealed');
      });
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -40px 0px'
    });

    const elements = document.querySelectorAll('.reveal-on-scroll, .stagger-container');
    elements.forEach(el => observer.observe(el));

    return () => {
      elements.forEach(el => observer.unobserve(el));
    };
  }, [currentView]);

  // Navigation controller ensuring scroll-to-top & closing transient bars
  const handleNavigate = (view: string, targetProduct?: Product) => {
    setIsMobileMenuOpen(false);
    setIsMiniCartOpen(false);
    
    // reset tracking prefills
    if (view !== 'tracking') {
      setPrefilledOrderId(null);
      setPrefilledEmail(null);
    }

    if (view === 'product-detail' && targetProduct) {
      setSelectedProduct(targetProduct);
      navigate(`/product/${targetProduct.id}`);
    } else if (view === 'collection-detail' && targetProduct) {
      setSelectedProduct(targetProduct);
      navigate(`/collection/${targetProduct.id}`);
    } else if (view === 'catalog') {
      const preFiltered = targetProduct ? targetProduct.category : null;
      setInitialCatalogCategory(preFiltered);
      navigate('/products');
    } else if (view === 'home') {
      navigate('/');
    } else {
      navigate(`/${view}`);
    }
    
    // Scroll window smoothly to avoid coordinate jumps
    window.scrollTo({ top: 0 });
  };

  // State modifiers
  const handleAddToCart = (product: Product, quantity = 1, color?: ColorSwatch, storage?: string) => {
    const selColor = color || product.colors[0];
    const selStorage = storage || (product.storageOptions ? product.storageOptions[0] : undefined);

    const existingIdx = cart.findIndex(
      item => item.product.id === product.id && 
              item.selectedColor.name === selColor.name && 
              item.selectedStorage === selStorage
    );

    if (existingIdx > -1) {
      const updated = [...cart];
      updated[existingIdx].quantity += quantity;
      setCart(updated);
    } else {
      setCart([...cart, { product, quantity, selectedColor: selColor, selectedStorage: selStorage }]);
    }
    
    // Cart Bounce Micro interaction triggers
    setCartBounce(true);
    setTimeout(() => setCartBounce(false), 650);

    // Toast notification
    setToast(`Added "${product.name}" to your cart!`);
    setTimeout(() => setToast(null), 3000);
  };

  const handleUpdateCartQuantity = (idx: number, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(idx);
    } else {
      const updated = [...cart];
      updated[idx].quantity = newQty;
      setCart(updated);
    }
  };

  const handleRemoveCartItem = (idx: number) => {
    setCart(cart.filter((_, i) => i !== idx));
  };

  const handleToggleWishlist = (product: Product) => {
    const isCurrentlySaved = wishlist.some(p => p.id === product.id);
    if (isCurrentlySaved) {
      setWishlist(wishlist.filter(p => p.id !== product.id));
    } else {
      setWishlist([...wishlist, product]);
    }
  };

  const handleRemoveFromWishlist = (product: Product) => {
    setWishlist(wishlist.filter(p => p.id !== product.id));
  };

  const handleAddBooking = async (booking: RepairBooking) => {
    try {
      const supabaseBooking = {
        case_id: booking.id,
        device_type: booking.deviceType,
        brand_model: booking.brandModel,
        issue: booking.issue,
        service_mode: booking.serviceMode,
        scheduled_date: booking.date,
        scheduled_time: booking.time,
        contact_name: booking.contactName,
        contact_email: booking.contactEmail,
        contact_phone: booking.contactPhone,
        notes: booking.notes,
        status: booking.status,
        price_quote: booking.priceQuote,
        sync_status: 'pending'
      };

      await createRepairBooking(supabaseBooking);
      
      // Update local state only after successful save
      setBookings([booking, ...bookings]);
      setPrefilledOrderId(booking.id);
      setPrefilledEmail(booking.contactEmail);

      // Trigger Email Stub
      fetch('/api/repairs/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking: supabaseBooking })
      }).catch(console.error);

    } catch (err) {
      console.error('Failed to save repair booking to Supabase', err);
      throw err;
    }
  };

  const handleCompleteCheckout = async (orderId: string, orderDetails: any) => {
    setOrders([orderDetails, ...orders]);
    setPrefilledOrderId(orderId);
    setPrefilledEmail(orderDetails.shippingAddress.email);
    
    // Save to Supabase for POS integration
    try {
      const supabaseOrder = {
        order_number: orderId,
        status: 'pending',
        payment_status: 'paid',
        subtotal: orderDetails.subtotal,
        tax: orderDetails.tax,
        total: orderDetails.total,
        shipping_address: orderDetails.shippingAddress,
        payment_method: orderDetails.paymentMethod,
        sync_status: 'pending'
      };

      await createOrder(supabaseOrder, cart);

      // Trigger POS Order Sync async
      const syncSecret = import.meta.env.VITE_SYNC_SECRET || '';
      fetch('/api/sync/orders', { 
        method: 'POST',
        headers: { 'x-sync-secret': syncSecret }
      }).catch(console.error);
    } catch (err) {
      console.error('Failed to save order to Supabase', err);
    }
  };

  // Administrative overrides
  const handleUpdateOrderStatus = (orderId: string, status: string) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: status as any } : o));
  };

  const handleUpdateRepairStatus = (bookingId: string, status: string) => {
    setBookings(bookings.map(b => b.id === bookingId ? { ...b, status: status as any } : b));
  };

  const handleUpdateStock = (productId: string, count: number) => {
    setProducts(products.map(p => p.id === productId ? { ...p, stock: count } : p));
  };

  // Math helper
  const cartSubtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  }, [cart]);

  const cartTotal = useMemo(() => {
    return cartSubtotal;
  }, [cartSubtotal]);

  const wishlistIds = useMemo(() => {
    return wishlist.map(p => p.id);
  }, [wishlist]);

  return (
    <div className="min-h-screen bg-brand-warm-bg text-brand-primary-text font-sans antialiased pb-20 md:pb-0">
      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 z-[10000]"
          >
            <SplashScreen onComplete={() => setShowSplash(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <Toaster position="bottom-right" richColors />
      {/* GOLD PROMOTIONAL MARQUEE BAR */}
      <div className="bg-stone-950 text-[#D4AF37] text-[10px] py-1.5 overflow-hidden font-mono font-bold tracking-widest whitespace-nowrap">
        <div className="flex animate-marquee">
          <span className="inline-block px-4">Genuine Products • Fast Repairs • Great Deals • Leave the Headache to Us!</span>
          <span className="inline-block px-4">Genuine Products • Fast Repairs • Great Deals • Leave the Headache to Us!</span>
        </div>
      </div>

      {/* PRIMARY GLASSMORPHIC DESKTOP HEADER NAVBAR */}
      {currentView !== 'checkout' && (
        <header id="global-navbar" className="sticky top-0 z-40 bg-brand-warm-bg/60 backdrop-blur-md border-b border-black/[0.04] transition-all">
          <div className="max-w-[1920px] mx-auto px-4 md:px-4 lg:px-4 h-18 flex items-center justify-between">
            {/* Brand Logo Identity */}
            <div 
              onClick={() => handleNavigate('home')}
              className="flex items-center gap-2.5 cursor-pointer select-none shrink-0"
            >
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center overflow-hidden border border-black/5 shadow-sm">
                {/* Visual clean circuit chip logo image */}
                <img src="/techhead_logo.png" alt="TechHead Logo" className="w-full h-full object-contain p-0.5" referrerPolicy="no-referrer" />
              </div>
              <div className="text-left leading-none font-sans">
                <span className="text-base font-extrabold tracking-tight text-brand-primary-text uppercase block font-sans">TechHead</span>
                <span className="text-[8.5px] font-bold text-brand-muted uppercase tracking-wider block mt-0.5 font-sans">Great Tech & Easy Repairs</span>
              </div>
            </div>

            {/* Desktop Center Page Links */}
            <nav className="hidden md:flex xl:gap-8 gap-5 text-xs font-bold uppercase tracking-wider text-stone-700">
              <button 
                onClick={() => handleNavigate('catalog')}
                className={`nav-link nav-link-underline py-2 hover:text-stone-950 transition-colors cursor-pointer ${currentView === 'catalog' ? 'text-[#1687C7] active' : ''}`}
              >
                Shop Products
              </button>
              <button 
                onClick={() => handleNavigate('repairs')}
                className={`nav-link nav-link-underline py-2 hover:text-stone-950 transition-colors cursor-pointer ${currentView === 'repairs' ? 'text-[#1687C7] active' : ''}`}
              >
                Book a Repair
              </button>
              <button 
                onClick={() => handleNavigate('tracking')}
                className={`nav-link nav-link-underline py-2 hover:text-stone-950 transition-colors cursor-pointer ${currentView === 'tracking' ? 'text-[#1687C7] active' : ''}`}
              >
                Track Your Order
              </button>
              <button 
                onClick={() => handleNavigate('contact')}
                className={`nav-link nav-link-underline py-2 hover:text-stone-950 transition-colors cursor-pointer ${currentView === 'contact' ? 'text-[#1687C7] active' : ''}`}
              >
                Need Help
              </button>
            </nav>

            {/* Right Side Badges Area */}
            <div className="flex items-center gap-3">
              
              {/* Premium Search Trigger */}
              <button 
                onClick={() => setIsSearchOpen(true)}
                className="w-10 h-10 rounded-full hover:bg-white border border-black/[0.04] flex items-center justify-center text-stone-700 transition-all icon-micro btn-micro cursor-pointer"
                title="Search products"
              >
                <Search className="w-4.5 h-4.5" />
              </button>

              <button 
                onClick={() => handleNavigate('account')}
                className="w-10 h-10 rounded-full hover:bg-white border border-black/[0.04] flex items-center justify-center text-stone-700 transition-all icon-micro btn-micro cursor-pointer relative"
                title="My Account"
              >
                <User className="w-4.5 h-4.5" />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 bg-[#1687C7] text-[9px] font-extrabold w-4 h-4 text-white rounded-full flex items-center justify-center border border-white">
                    ♥
                  </span>
                )}
              </button>

              <button 
                onClick={() => handleNavigate('cart')}
                className={`w-10 h-10 rounded-full hover:bg-white border border-black/[0.04] bg-white flex items-center justify-center text-stone-700 transition-all icon-micro btn-micro cursor-pointer relative ${cartBounce ? 'animate-cart-bounce' : ''}`}
                title="My Cart"
              >
                <ShoppingBag className="w-4.5 h-4.5" />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#1687C7] text-[10px] font-extrabold font-mono text-white w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                )}
              </button>

              {/* Mobile Sandwich menu */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="w-9 h-9 md:hidden hover:bg-white rounded-full border border-black/5 flex items-center justify-center cursor-pointer btn-micro icon-micro"
              >
                <Menu className="w-4.5 h-4.5 text-stone-700" />
              </button>

            </div>
          </div>
        </header>
      )}

      {/* MOBILE HEADER SANDWICH MENU */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed top-18 inset-x-0 bg-white/95 backdrop-blur-lg border-b border-black/10 z-40 p-6 space-y-4 text-left transition-all">
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-black/5">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                handleNavigate('catalog');
              }}
              className="p-3 bg-neutral-50 rounded-xl text-center text-xs font-bold text-stone-850"
            >
              Shop Products
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                handleNavigate('repairs');
              }}
              className="p-3 bg-neutral-50 rounded-xl text-center text-xs font-bold text-stone-850"
            >
              Book a Repair
            </button>
          </div>
          <div className="flex flex-col gap-3.5 text-xs font-bold uppercase tracking-wider text-stone-700">
            <button onClick={() => { setIsMobileMenuOpen(false); handleNavigate('tracking'); }} className="text-left py-1">Track Your Order</button>
            <button onClick={() => { setIsMobileMenuOpen(false); handleNavigate('contact'); }} className="text-left py-1">Need Help</button>
            <button onClick={() => { setIsMobileMenuOpen(false); handleNavigate('account'); }} className="text-left py-1">My Account & Favorites</button>
          </div>
        </div>
      )}

      {/* MAIN ACTIVE SCREEN VIEW PORT */}
      <main key={currentView} className="min-h-[400px] animate-page-enter">
        <Routes>
          <Route path="/" element={
            <HomeView 
              products={products}
              loading={loadingProducts}
              syncStatus={syncStatus}
              onNavigate={handleNavigate}
              onAddToCart={handleAddToCart}
              onAddToWishlist={handleToggleWishlist}
              wishlistIds={wishlistIds}
            />
          } />
          <Route path="/products" element={
            <ProductsPage 
              products={products}
              loading={loadingProducts}
              syncStatus={syncStatus}
              onNavigate={handleNavigate}
              onAddToCart={(prod) => handleAddToCart(prod, 1, prod.colors?.[0] || { name: 'Default', value: '#000' }, prod.storageOptions?.[0])}
              onAddToWishlist={handleToggleWishlist}
              wishlistIds={wishlistIds}
              initialCategory={initialCatalogCategory}
            />
          } />
          <Route path="/shop" element={<Navigate to="/products" replace />} />
          <Route path="/catalog" element={<Navigate to="/products" replace />} />
          <Route path="/collection/:id" element={
            <CollectionDetailWrapper 
              products={products}
              selectedProduct={selectedProduct}
              onNavigate={handleNavigate}
              onAddToCart={(prod) => handleAddToCart(prod, 1, prod.colors[0], prod.storageOptions?.[0])}
              onAddToWishlist={handleToggleWishlist}
              wishlistIds={wishlistIds}
            />
          } />
          <Route path="/product/:id" element={
            <ProductDetailWrapper 
              products={products}
              selectedProduct={selectedProduct}
              onNavigate={handleNavigate}
              onAddToCart={handleAddToCart}
              onAddToWishlist={handleToggleWishlist}
              wishlistIds={wishlistIds}
            />
          } />
          <Route path="/cart" element={
            <CartView 
              cartItems={cart}
              onUpdateQuantity={handleUpdateCartQuantity}
              onRemoveItem={handleRemoveCartItem}
              onNavigate={handleNavigate}
              onAddToCart={handleAddToCart}
            />
          } />
          <Route path="/auth" element={<AuthView />} />
          <Route path="/order-information" element={
            <ProtectedRoute>
              <OrderInformationPage 
                cart={cart}
                subtotal={cartSubtotal}
                total={cartTotal}
                onClearCart={() => setCart([])}
              />
            </ProtectedRoute>
          } />
          <Route path="/checkout" element={
            <ProtectedRoute>
              <CheckoutView 
                cartItems={cart}
                onClearCart={() => setCart([])}
                onNavigate={handleNavigate}
                onCompleteCheckout={handleCompleteCheckout}
              />
            </ProtectedRoute>
          } />
          <Route path="/repairs" element={
            <RepairView 
              onAddBooking={handleAddBooking}
              onNavigate={handleNavigate}
            />
          } />
          <Route path="/account" element={
            <AccountView 
              orders={orders}
              bookings={bookings}
              wishlist={wishlist}
              onRemoveFromWishlist={handleRemoveFromWishlist}
              onAddToCart={(prod) => handleAddToCart(prod, 1, prod.colors[0], prod.storageOptions?.[0])}
              onNavigate={handleNavigate}
            />
          } />
          <Route path="/tracking" element={
            <OrderTrackingView 
              prefilledOrderId={prefilledOrderId}
              prefilledEmail={prefilledEmail}
            />
          } />
          <Route path="/contact" element={<ContactView />} />
          <Route path="/admin" element={
            <AdminDashboard 
              onNavigate={handleNavigate}
            />
          } />
          <Route path="*" element={<Navigate to="/products" replace />} />
        </Routes>
      </main>

      {/* ULTRA LUXURY PRIMARY PAGE FOOTER (Drawn when not inside step payment corridor checkout) */}
      {currentView !== 'checkout' && (
        <footer className="bg-[#111112] text-neutral-300 py-16 px-4 md:px-4 lg:px-4 border-t border-white/5 relative z-10 text-left">
          <div className="max-w-[1920px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Footer segment 1 */}
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center overflow-hidden border border-white/5 shadow-sm">
                  <img src="/techhead_logo.png" alt="TechHead Logo" className="w-full h-full object-contain p-0.5" referrerPolicy="no-referrer" />
                </div>
                <h3 className="text-sm font-extrabold tracking-widest text-[#1687C7] uppercase">TECHHEAD ELECTRONICS</h3>
              </div>
              <p className="text-[11px] text-neutral-400 max-w-xs leading-relaxed">
                High-quality phones, laptops, quiet headphones, and useful accessories from a friendly team you can trust.
              </p>
              <div className="text-[10px] font-mono text-neutral-500">
                TechHead Electronics Store Demo (2026).
              </div>
            </div>

            {/* Footer links segment 2 */}
            <div className="md:col-span-2 space-y-3 text-xs">
              <h4 className="font-extrabold text-[#FF5C5C] text-[10px] uppercase tracking-wider">Shop Tech</h4>
              <ul className="space-y-2 text-neutral-400 font-medium font-sans">
                <li><button onClick={() => handleNavigate('catalog')} className="hover:text-white transition-colors cursor-pointer text-left">Laptops</button></li>
                <li><button onClick={() => handleNavigate('catalog')} className="hover:text-white transition-colors cursor-pointer text-left">Headphones & Audio</button></li>
                <li><button onClick={() => handleNavigate('catalog')} className="hover:text-white transition-colors cursor-pointer text-left">Chargers & Plugs</button></li>
              </ul>
            </div>

            {/* Footer links segment 3 */}
            <div className="md:col-span-2 space-y-3 text-xs">
              <h4 className="font-extrabold text-neutral-400 text-[10px] uppercase tracking-wider">Repairs</h4>
              <ul className="space-y-2 text-neutral-400 font-medium font-sans">
                <li><button onClick={() => handleNavigate('repairs')} className="hover:text-white transition-colors cursor-pointer text-left">Screen Replacement</button></li>
                <li><button onClick={() => handleNavigate('repairs')} className="hover:text-white transition-colors cursor-pointer text-left">Water Damage Repair</button></li>
                <li><button onClick={() => handleNavigate('repairs')} className="hover:text-white transition-colors cursor-pointer text-left">Diagnostic Check</button></li>
              </ul>
            </div>

            {/* Footer credentials segment 4 */}
            <div className="md:col-span-4 space-y-4 text-xs">
              <h4 className="font-extrabold text-[#1687C7] text-[10px] uppercase tracking-wider">Why Shop with Us?</h4>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                We test every single device to make sure it works perfectly before we ship it to you. Your personal details are always kept safe and secure with us.
              </p>
              <div className="flex items-center gap-1 text-[10px] font-bold text-neutral-400 tracking-wider">
                <ShieldCheck className="w-4 h-4 text-brand-success" />
                Safe and Secure Checkout
              </div>
            </div>

          </div>

          {/* Sub signature */}
          <div className="max-w-[1920px] mx-auto pt-10 mt-10 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-neutral-500 font-sans">
            <span>© 2026 TechHead Electronics. All rights reserved. Free delivery on orders over $350.</span>
            <div className="flex gap-4">
              <span className="hover:text-neutral-400 cursor-pointer">Store Locations</span>
              <span>•</span>
              <span className="hover:text-neutral-400 cursor-pointer">Privacy Policy</span>
              <span>•</span>
              <button 
                onClick={() => handleNavigate(currentView === 'admin' ? 'home' : 'admin')}
                className="hover:text-neutral-400 cursor-pointer"
              >
                Store Manager
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* SLIDE-OUT MINI CART DRAWER OVERLAY (Triggers on add-to-cart clicks) */}
      {isMiniCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden text-left font-sans select-none animate-fade-in-overlay" id="mini-cart-drawer">
          {/* Black shade backdrop */}
          <div 
            onClick={() => setIsMiniCartOpen(false)}
            className="absolute inset-0 bg-stone-950/40 backdrop-blur-xs" 
          />

          <div className="absolute inset-x-0 bottom-0 top-[15vh] md:top-0 md:left-auto md:right-0 md:w-screen md:max-w-md flex flex-col bg-white shadow-heavy rounded-t-[32px] md:rounded-tr-none md:rounded-l-[32px] overflow-hidden animate-slide-up-bottom md:animate-slide-in-right h-[85vh] md:h-full">
            <div className="flex flex-col h-full">
              
              {/* Drawer head */}
              <div className="px-5 py-5 border-b border-black/5 flex items-center justify-between text-stone-950 bg-[#FAFAF8]">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#1687C7]" />
                  <h3 className="text-base font-extrabold leading-none font-sans">My Cart ({cart.reduce((tot, i) => tot + i.quantity, 0)})</h3>
                </div>
                <button 
                  onClick={() => setIsMiniCartOpen(false)}
                  className="w-8 h-8 rounded-full border hover:bg-neutral-100 flex items-center justify-center text-brand-primary-text cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Cart items body list */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 divide-y divide-black/5">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-3.5 py-20 text-xs">
                    <span className="p-3 bg-neutral-50 border rounded-full text-brand-muted">Your cart is empty</span>
                    <p className="text-brand-secondary-text max-w-xs leading-normal">Browse our shop to find beautiful tech devices and add them to your cart.</p>
                  </div>
                ) : (
                  cart.map((item, idx) => (
                     <div key={idx} className="flex gap-4 pt-4 leading-tight text-xs items-center justify-between text-left">
                      <div className="w-14 h-14 shrink-0">
                        <ProductImage product={item.product} className="w-full h-full object-cover rounded-lg bg-neutral-50 border border-black/5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-stone-950 truncate">{item.product.name}</h4>
                        <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider block mt-0.5">
                          {item.selectedColor.name} • {item.selectedStorage || 'Standard'}
                        </span>
                        
                        {/* Quantity adjust stepper */}
                        <div className="flex items-center mt-2.5 gap-2.5 text-xs select-none">
                          <button 
                            onClick={() => handleUpdateCartQuantity(idx, item.quantity - 1)}
                            className="w-5 h-5 bg-neutral-150 border active:scale-90 hover:bg-neutral-200 text-stone-900 rounded flex items-center justify-center font-bold"
                          >
                            -
                          </button>
                          <span className="font-mono text-stone-950 font-bold">{item.quantity}</span>
                          <button 
                            onClick={() => handleUpdateCartQuantity(idx, item.quantity + 1)}
                            className="w-5 h-5 bg-neutral-150 border active:scale-90 hover:bg-neutral-200 text-stone-900 rounded flex items-center justify-center font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono font-bold text-stone-900 block">${item.product.price * item.quantity}</span>
                        <button 
                          onClick={() => handleRemoveCartItem(idx)}
                          className="text-[9px] font-bold uppercase tracking-wider text-brand-error mt-2.5 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Drawer Footer total lines */}
              {cart.length > 0 && (
                <div className="p-5 border-t border-black/5 bg-[#FAFAF8] space-y-4.5 text-xs text-stone-700">
                  <div className="flex justify-between items-baseline font-bold font-sans">
                    <span className="uppercase text-[10px] tracking-widest text-[#555]">Subtotal</span>
                    <span className="font-mono text-base font-extrabold text-stone-950">${cartSubtotal}</span>
                    <span className="font-light text-[9px] text-[#1687C7] uppercase font-sans">Free shipping over $350</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <button
                      onClick={() => handleNavigate('cart')}
                      className="py-3.5 border border-black/10 text-stone-950 font-bold hover:bg-neutral-100 rounded-full text-center"
                    >
                      View Cart
                    </button>
                    <button
                      onClick={() => handleNavigate('checkout')}
                      className="py-3.5 bg-brand-luxury text-white hover:bg-black/95 font-extrabold rounded-full text-center flex items-center justify-center gap-1"
                    >
                      Buy Now
                      <ArrowRight className="w-3.5 h-3.5 text-white" />
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* STICKY BOTTOM NAVIGATION BAR FOR MOBILE (Thumb-friendly visual layout guidelines) */}
      {currentView !== 'checkout' && (
        <div id="mobile-navigation-bar" className="md:hidden fixed bottom-5 inset-x-5 z-45 bg-[#FAFAF8]/95 backdrop-blur-md rounded-full shadow-heavy flex justify-between items-center px-6 py-2.5 border border-black/5 select-none">
          
          <button 
            onClick={() => handleNavigate('home')}
            className={`flex flex-col items-center gap-1 text-[9px] font-bold ${currentView === 'home' ? 'text-[#1687C7]' : 'text-stone-500'}`}
          >
            <Compass className="w-5 h-5 shrink-0" />
            <span>Discover</span>
          </button>

          <button 
            onClick={() => handleNavigate('catalog')}
            className={`flex flex-col items-center gap-1 text-[9px] font-bold ${currentView === 'catalog' ? 'text-[#1687C7]' : 'text-stone-500'}`}
          >
            <Grid className="w-5 h-5 shrink-0" />
            <span>Catalog</span>
          </button>

          {/* Elevated Central thumb-friendly primary Raised Cart Button */}
          <div className="relative -top-5.5 select-none">
            <button 
              onClick={() => handleNavigate('cart')}
              className={`w-14 h-14 bg-stone-950 border-4 border-brand-warm-bg rounded-full flex items-center justify-center text-white active:scale-95 transition-transform shadow-heavy relative ${cartBounce ? 'animate-cart-bounce' : ''}`}
              title="Your cart"
            >
              <ShoppingBag className="w-5.5 h-5.5 text-[#1687C7] shrink-0" />
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#FF5C5C] text-white text-[9px] font-mono font-bold w-5 h-5 rounded-full flex items-center justify-center border border-white">
                  {cart.reduce((sum, i) => sum + i.quantity, 0)}
                </span>
              )}
            </button>
          </div>

          <button 
            onClick={() => handleNavigate('repairs')}
            className={`flex flex-col items-center gap-1 text-[9px] font-bold ${currentView === 'repairs' ? 'text-[#1687C7]' : 'text-stone-500'}`}
          >
            <Wrench className="w-5 h-5 shrink-0" />
            <span>Repairs</span>
          </button>

          <button 
            onClick={() => handleNavigate('account')}
            className={`flex flex-col items-center gap-1 text-[9px] font-bold ${currentView === 'account' ? 'text-[#1687C7]' : 'text-stone-500'}`}
          >
            <User className="w-5 h-5 shrink-0" />
            <span>Account</span>
          </button>

        </div>
      )}

      {/* FLOAT SEARCH OVERLAY */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden font-sans select-none animate-fade-in-overlay bg-stone-950/40 backdrop-blur-xs flex flex-col justify-start">
          <div className="bg-white border-b border-black/10 shadow-premium animate-slide-down-search">
            <div className="max-w-3xl mx-auto px-5 py-8 relative">
              <div className="flex items-center gap-3">
                <Search className="w-5 h-5 text-[#1687C7]" />
                <input 
                  type="text"
                  autoFocus
                  placeholder="Search phones, laptops, chargers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setIsSearchOpen(false);
                      handleNavigate('catalog');
                    }
                  }}
                  className="flex-1 text-base text-stone-900 border-none bg-stone-50 focus:bg-stone-100 px-4 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#1687C7]"
                />
                <button 
                  onClick={() => setIsSearchOpen(false)}
                  className="p-2 hover:bg-stone-100 rounded-full text-stone-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {searchQuery && (
                <div className="mt-4 pt-4 border-t border-black/5 max-h-[250px] overflow-y-auto space-y-3 text-left">
                  {products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.description?.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5).map(prod => (
                    <div 
                      key={prod.id} 
                      onClick={() => {
                        setIsSearchOpen(false);
                        handleNavigate('product-detail', prod);
                      }}
                      className="flex items-center gap-3.5 p-2 rounded-xl hover:bg-stone-50 cursor-pointer transition-colors"
                    >
                      <div className="w-10 h-10 shrink-0">
                        <ProductImage product={prod} className="w-full h-full object-cover rounded-lg border border-black/5 bg-neutral-50" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-stone-950">{prod.name}</div>
                        <div className="text-[10px] text-[#1687C7] font-mono font-bold">${prod.price}</div>
                      </div>
                    </div>
                  ))}
                  {products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                    <div className="text-xs text-brand-muted text-center py-4">No products found. Try searching for something else!</div>
                  )}
                </div>
              )}
            </div>
          </div>
          <div onClick={() => setIsSearchOpen(false)} className="flex-1" />
        </div>
      )}

      {/* FLOATING SUCCESS TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-24 right-5 md:bottom-8 md:right-8 z-50 max-w-sm bg-stone-950 text-white rounded-2xl px-5 py-4 shadow-heavy border border-white/10 flex items-center gap-3 animate-slide-up-bottom">
          <div className="w-6 h-6 rounded-full bg-[#1687C7]/20 flex items-center justify-center text-[#1687C7] shrink-0">
            <Check className="w-4 h-4 text-[#1687C7]" />
          </div>
          <div className="text-xs font-semibold leading-normal">{toast}</div>
          <button onClick={() => setToast(null)} className="text-stone-400 hover:text-white ml-auto">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

    </div>
  );
}
