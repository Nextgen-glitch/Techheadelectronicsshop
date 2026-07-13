import React, { useRef, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, ChevronRight, ArrowRight, 
  Package, Smartphone, Laptop, Gamepad, Headphones, 
  Watch, MousePointer2, Flame, Sparkles, Box
} from 'lucide-react';
import { Product } from '../types';
import ProductImage from './ProductImage';

interface SectionProps {
  products: Product[];
  syncStatus?: any;
  onNavigate: (view: string, targetProduct?: Product) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
}

const CategoryIconMap: Record<string, any> = {
  'Phones': Smartphone,
  'Laptops': Laptop,
  'Gaming': Gamepad,
  'Audio': Headphones,
  'Accessories': MousePointer2,
  'Smart Devices': Watch,
};

const ProductCard = ({ product, onNavigate, onAddToCart, badge }: { product: Product, onNavigate: any, onAddToCart: (product: Product, quantity?: number) => void, badge?: { text: string, color: string } }) => {
  const price = product.salePrice || product.price;
  
  return (
    <div 
      onClick={() => onNavigate('product-detail', product)}
      className="min-w-[230px] flex-shrink-0 group cursor-pointer"
    >
      <div className="relative aspect-square bg-[#F4F6F8] rounded-2xl overflow-hidden mb-3 border border-black/5 transition-all group-hover:shadow-md">
        <ProductImage 
          product={product} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
        />
        
        {badge && (
          <div className={`absolute top-3 left-3 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider text-white shadow-sm ${badge.color}`}>
            {badge.text}
          </div>
        )}
      </div>
      
      <div className="space-y-1 px-1">
        <h3 className="text-sm font-bold text-[#16313F] line-clamp-2 leading-tight group-hover:text-[#266C86] transition-colors">
          {product.name}
        </h3>
        <p className="text-sm font-bold text-[#266C86]">
          ${price}
        </p>
        <button 
          onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
          className="mt-2 w-full py-2 bg-brand-luxury text-white text-[10px] font-bold rounded-full hover:bg-black transition-colors"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};

const CarouselSection = ({ title, subtitle, icon: Icon, items, onNavigate, onAddToCart, badge, syncStatus }: { 
  title: string, 
  subtitle: string, 
  icon?: any, 
  items: Product[], 
  onNavigate: any,
  onAddToCart: (product: Product, quantity?: number) => void,
  badge?: { text: string, color: string },
  syncStatus?: any
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  const isSyncing = !syncStatus || syncStatus.status === 'never_run' || syncStatus.status === 'pending';

  return (
    <section className="py-12 md:py-16">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {Icon && <Icon className="w-4 h-4 text-[#266C86]" />}
            <h2 className="text-2xl md:text-3xl font-bold text-[#16313F] tracking-tight">{title}</h2>
          </div>
          <p className="text-sm text-brand-muted font-medium">{subtitle}</p>
        </div>
        
        <div className="flex items-center gap-4 w-full sm:w-auto justify-between">
          <button 
            onClick={() => onNavigate('catalog')}
            className="flex items-center gap-1.5 text-sm font-bold text-[#266C86] hover:opacity-80 transition-opacity"
          >
            View all
            <ArrowRight className="w-4 h-4" />
          </button>
          
          <div className="flex gap-2">
            <button 
              onClick={() => scroll('left')}
              className="w-10 h-10 rounded-full border border-black/5 bg-white shadow-sm flex items-center justify-center hover:bg-gray-50 active:scale-95 transition-all"
            >
              <ChevronLeft className="w-5 h-5 text-[#16313F]" />
            </button>
            <button 
              onClick={() => scroll('right')}
              className="w-10 h-10 rounded-full border border-black/5 bg-white shadow-sm flex items-center justify-center hover:bg-gray-50 active:scale-95 transition-all"
            >
              <ChevronRight className="w-5 h-5 text-[#16313F]" />
            </button>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-[#F4F6F8] rounded-[32px] p-10 border border-dashed border-black/10 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[#266C86] shadow-sm">
            <Package className={`w-6 h-6 ${isSyncing ? 'animate-pulse' : ''}`} />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#16313F]">
              {isSyncing ? "Catalog is being synchronized" : "No products available yet"}
            </h3>
            <p className="text-xs text-brand-muted max-w-xs mx-auto">
              {isSyncing 
                ? "We're currently importing our latest inventory from our POS system. This will take just a moment." 
                : "We're currently updating our catalog with the latest tech. Please check back soon."
              }
            </p>
          </div>
        </div>
      ) : (
        <div 
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto pb-4 scroll-smooth no-scrollbar scroll-snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {items.map((product) => (
            <div key={product.id} className="snap-start">
              <ProductCard product={product} onNavigate={onNavigate} onAddToCart={onAddToCart} badge={badge} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

const cleanCategoryName = (name: string): string => {
  // Remove punctuation: slashes, semicolons, apostrophes, etc.
  const cleaned = name.replace(/[/;'"]/g, ' ');
  
  const lowerName = name.toLowerCase();
  // Map specific messy categories to better keywords
  if (lowerName.includes('charger')) return 'laptop charger';
  if (lowerName.includes('protector') || lowerName.includes('screen')) return 'phone screen';
  if (lowerName.includes('component') || lowerName.includes('part')) return 'computer parts';
  if (lowerName.includes('case') || lowerName.includes('cover')) return 'phone case';
  if (lowerName.includes('macbook')) return 'macbook laptop';
  
  // Take first 1-2 meaningful words
  const words = cleaned.trim().split(/\s+/);
  return words.slice(0, 2).join(' ');
};

const CategoryTile = ({ cat, onNavigate }: { cat: any, onNavigate: any }) => {
  const [imgError, setImgError] = useState(false);
  const imageUrl = `https://images.unsplash.com/featured/?${encodeURIComponent(cat.keywords)}`;

  return (
    <div 
      onClick={() => onNavigate('catalog', { category: cat.name } as any)}
      className="relative h-56 rounded-2xl overflow-hidden cursor-pointer group shadow-md hover:shadow-xl transition-all duration-500"
    >
      {!imgError ? (
        <img 
          src={imageUrl} 
          alt={cat.name}
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
      ) : (
        <div className="absolute inset-0 bg-[#266C86] flex flex-col items-center justify-center p-6 text-center">
          <cat.icon className="w-12 h-12 text-white/40 mb-2" />
        </div>
      )}
      
      {/* Dark Overlay - Scrim for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent z-10" />
      
      {/* Content */}
      <div className="absolute inset-0 z-20 p-6 flex flex-col justify-end">
        <h3 className="text-xl font-bold text-white group-hover:text-[#00FFFE] transition-colors leading-tight">
          {cat.name}
        </h3>
        <p className="text-sm font-medium text-white/70 uppercase tracking-widest mt-1">
          {cat.count} {cat.count === 1 ? 'Product' : 'Products'}
        </p>
      </div>
    </div>
  );
};

export const HomeMainSections = ({ products, syncStatus, onNavigate, onAddToCart }: SectionProps) => {
  // Section 1: Newest Arrivals
  const newestArrivals = useMemo(() => {
    return [...products]
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 10);
  }, [products]);

  // Section 2: Shop by Category (Top 5)
  const categoriesData = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach(p => {
      if (p.category) {
        counts[p.category] = (counts[p.category] || 0) + 1;
      }
    });
    
    return Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        icon: CategoryIconMap[name] || Box,
        keywords: cleanCategoryName(name)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [products]);

  // Section 3: Best Sellers
  const bestSellers = useMemo(() => {
    // Prefer products explicitly marked as best sellers or featured, or those with high salesCount
    let filtered = products.filter(p => p.bestSeller || p.featured || (p.salesCount && p.salesCount > 5));
    if (filtered.length < 4) {
      // Fallback to top rated or just first 10
      filtered = [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 10);
    }
    return filtered;
  }, [products]);

  return (
    <div className="max-w-[1400px] mx-auto px-6">
      {/* SECTION 1: NEWEST ARRIVALS */}
      <div id="newest-arrivals-section">
        <CarouselSection 
          title="Newest arrivals"
          subtitle="Just added to the store"
          items={newestArrivals}
          onNavigate={onNavigate}
          onAddToCart={onAddToCart}
          badge={{ text: 'New', color: 'bg-[#10B981]' }}
          syncStatus={syncStatus}
        />
      </div>

      {/* SECTION 2: SHOP BY CATEGORY */}
      <section className="py-12 md:py-20">
        <div className="mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-[#16313F] tracking-tight">Shop by category</h2>
          <p className="text-sm text-brand-muted font-medium">Find exactly what you need</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {categoriesData.map((cat) => (
            <CategoryTile key={cat.name} cat={cat} onNavigate={onNavigate} />
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <button 
            onClick={() => onNavigate('catalog')}
            className="px-10 py-4 bg-[#266C86] text-white font-bold rounded-xl hover:bg-[#16313F] active:scale-95 transition-all shadow-lg flex items-center gap-2"
          >
            Shop all categories
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* SECTION 3: BEST SELLERS */}
      <CarouselSection 
        title="Best sellers"
        subtitle="Most popular right now"
        icon={Flame}
        items={bestSellers}
        onNavigate={onNavigate}
        onAddToCart={onAddToCart}
        badge={{ text: 'Popular', color: 'bg-[#F59E0B]' }}
        syncStatus={syncStatus}
      />
    </div>
  );
};
