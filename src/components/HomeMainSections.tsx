import React, { useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, ChevronRight, ArrowRight, 
  Package, Smartphone, Laptop, Gamepad, Headphones, 
  Watch, MousePointer2, Flame, Sparkles, Box
} from 'lucide-react';
import { Product } from '../types';

interface SectionProps {
  products: Product[];
  onNavigate: (view: string, targetProduct?: Product) => void;
}

const CategoryIconMap: Record<string, any> = {
  'Phones': Smartphone,
  'Laptops': Laptop,
  'Gaming': Gamepad,
  'Audio': Headphones,
  'Accessories': MousePointer2,
  'Smart Devices': Watch,
};

const ProductCard = ({ product, onNavigate, badge }: { product: Product, onNavigate: any, badge?: { text: string, color: string } }) => {
  const price = product.salePrice || product.price;
  
  return (
    <div 
      onClick={() => onNavigate('product-detail', product)}
      className="min-w-[230px] flex-shrink-0 group cursor-pointer"
    >
      <div className="relative aspect-square bg-[#F4F6F8] rounded-2xl overflow-hidden mb-3 border border-black/5 transition-all group-hover:shadow-md">
        {product.images && product.images[0] ? (
          <img 
            src={product.images[0]} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-brand-muted">
            <Package className="w-12 h-12 opacity-20" />
          </div>
        )}
        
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
      </div>
    </div>
  );
};

const CarouselSection = ({ title, subtitle, icon: Icon, items, onNavigate, badge, viewAllId }: { 
  title: string, 
  subtitle: string, 
  icon?: any, 
  items: Product[], 
  onNavigate: any,
  badge?: { text: string, color: string },
  viewAllId?: string
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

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

      <div 
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto pb-4 scroll-smooth no-scrollbar scroll-snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {items.map((product) => (
          <div key={product.id} className="snap-start">
            <ProductCard product={product} onNavigate={onNavigate} badge={badge} />
          </div>
        ))}
      </div>
    </section>
  );
};

export const HomeMainSections = ({ products, onNavigate }: SectionProps) => {
  // Section 1: Newest Arrivals
  const newestArrivals = useMemo(() => {
    return [...products]
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 10);
  }, [products]);

  // Section 2: Shop by Category
  const categoriesData = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach(p => {
      if (p.category) {
        counts[p.category] = (counts[p.category] || 0) + 1;
      }
    });
    
    return Object.entries(counts).map(([name, count]) => ({
      name,
      count,
      icon: CategoryIconMap[name] || Box
    }));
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
          badge={{ text: 'New', color: 'bg-[#10B981]' }}
        />
      </div>

      {/* SECTION 2: SHOP BY CATEGORY */}
      <section className="py-12 md:py-16">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-[#16313F] tracking-tight">Shop by category</h2>
          <p className="text-sm text-brand-muted font-medium">Find exactly what you need</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoriesData.map((cat) => (
            <div 
              key={cat.name}
              onClick={() => onNavigate('catalog', { category: cat.name } as any)}
              className="bg-white border border-black/5 rounded-2xl p-6 flex items-center gap-5 cursor-pointer hover:shadow-lg transition-all group"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#266C86]/10 flex items-center justify-center transition-colors group-hover:bg-[#266C86]/20">
                <cat.icon className="w-7 h-7 text-[#266C86]" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#16313F] group-hover:text-[#266C86] transition-colors">{cat.name}</h3>
                <p className="text-xs text-brand-muted font-medium uppercase tracking-wider">{cat.count} Products</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: BEST SELLERS */}
      <CarouselSection 
        title="Best sellers"
        subtitle="Most popular right now"
        icon={Flame}
        items={bestSellers}
        onNavigate={onNavigate}
        badge={{ text: 'Popular', color: 'bg-[#F59E0B]' }}
      />
    </div>
  );
};
