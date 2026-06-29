import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Product, Collection } from '../types';
import { Star, Heart, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductImage from './ProductImage';

interface CollectionProductsProps {
  slug: string;
  onNavigate: (view: string, targetProduct?: Product) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onAddToWishlist: (product: Product) => void;
  wishlistIds: string[];
  layout?: 'grid' | 'carousel';
  maxItems?: number;
}

export function CollectionProducts({
  slug,
  onNavigate,
  onAddToCart,
  onAddToWishlist,
  wishlistIds,
  layout = 'grid',
  maxItems = 12
}: CollectionProductsProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [colData, setColData] = useState<Collection | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchCollectionAndProducts = async () => {
      try {
        // 1. Get category info
        const isAutomatic = slug === 'newest-arrivals' || slug === 'best-sellers';
        const autoSort = slug === 'newest-arrivals' ? 'newest' : 'bestsellers';

        const { data: cData, error: cError } = await supabase
          .from('categories')
          .select('*')
          .eq('slug', slug)
          .single();
        
        if (cError || !cData) {
          setLoading(false);
          return;
        }

        if (mounted) {
          setColData({
            id: cData.id,
            name: cData.name,
            slug: cData.slug,
            description: cData.description || '',
            image: cData.image_url || '',
            type: isAutomatic ? 'automatic' : 'manual',
            autoSort: isAutomatic ? autoSort : null,
            displayOrder: 1,
            active: true,
            createdAt: cData.created_at,
            updatedAt: cData.updated_at
          } as Collection);
        }

        // 2. Query products based on type
        let query = supabase.from('products').select('*');
        
        if (isAutomatic) {
          if (autoSort === 'newest') {
            query = query.order('created_at', { ascending: false });
          } else {
            // bestsellers
            query = query.order('sales_count', { ascending: false });
          }
        } else {
          // Manual category: filter by category_id or category column matching the name/slug
          query = query.or(`category_id.eq.${cData.id},category.ilike.${cData.name},category.ilike.${cData.slug}`);
        }

        const { data: pList, error: pError } = await query.limit(maxItems);
        
        if (pError) throw pError;

        if (mounted) {
          setProducts((pList || []).filter(p => p.status?.toLowerCase() === 'active') as Product[]);
          setLoading(false);
        }
      } catch (e) {
        console.error("Failed to load collection products", e);
        if (mounted) setLoading(false);
      }
    };

    fetchCollectionAndProducts();
    return () => { mounted = false; };
  }, [slug, maxItems]);

  if (loading) return <div className="py-12 flex justify-center"><div className="animate-pulse w-8 h-8 rounded-full bg-admin-border" /></div>;
  if (!products.length) return null;

  if (layout === 'carousel') {
    return (
      <div 
        className="flex overflow-x-auto gap-6 pb-6 no-scrollbar scroll-snap-x scroll-smooth"
        style={{ scrollbarWidth: 'none' }}
      >
        {products.map((prod) => (
          <div
            key={prod.id}
            className="flex-none w-[280px] sm:w-[320px] md:w-[350px] scroll-snap-align-start bento-card p-4 group"
          >
            <div 
              className="relative h-60 md:h-64 rounded-brand-lg overflow-hidden bg-[#FAFAF8] cursor-pointer"
              onClick={() => onNavigate('product-detail', prod)}
            >
              <ProductImage 
                product={prod}
                className="transition-transform duration-500 group-hover:scale-105"
              />
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToWishlist(prod);
                }}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md border border-black/5 flex items-center justify-center hover:bg-white text-brand-muted hover:text-[#FF5C5C] active:scale-90 transition-all z-10 shadow-sm"
              >
                <Heart className={`w-4 h-4 ${wishlistIds.includes(prod.id) ? 'fill-[#FF5C5C] text-[#FF5C5C]' : ''}`} />
              </button>
            </div>

            <div className="pt-4 px-1 space-y-2 text-left">
              <div className="flex justify-between items-baseline">
                <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">{prod.brand}</span>
              </div>
              <h3 
                className="text-lg font-bold text-brand-primary-text font-display cursor-pointer hover:text-brand-electric duration-200 line-clamp-1"
                onClick={() => onNavigate('product-detail', prod)}
              >
                {prod.name}
              </h3>
              <p className="text-xs text-brand-secondary-text tracking-wide line-clamp-2 min-h-[32px]">
                {prod.shortDesc}
              </p>
              <div className="flex justify-between items-center pt-2">
                <span className="text-lg font-bold text-brand-primary-text font-mono tracking-tight">
                  ${prod.price}
                </span>
                <button
                  onClick={() => onAddToCart(prod, 1)}
                  className="h-10 px-4 rounded-full bg-brand-luxury text-white hover:bg-black/90 text-xs font-semibold active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Grid layout
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
      {products.map((prod) => (
        <div key={prod.id} className="bento-card p-4 group flex flex-col justify-between">
          <div>
            <div 
              className="relative h-48 md:h-52 rounded-brand-lg overflow-hidden bg-[#FAFAF8] cursor-pointer"
              onClick={() => onNavigate('product-detail', prod)}
            >
              <ProductImage 
                product={prod}
                className="transition-transform duration-500 group-hover:scale-105"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToWishlist(prod);
                }}
                className="absolute top-2.5 right-2.5 w-7.5 h-7.5 rounded-full bg-white/95 backdrop-blur-sm border border-black/5 flex items-center justify-center text-brand-muted hover:text-[#FF5C5C] active:scale-90 transition-all z-10 shadow-sm"
              >
                <Heart className={`w-3.5 h-3.5 ${wishlistIds.includes(prod.id) ? 'fill-[#FF5C5C] text-[#FF5C5C]' : ''}`} />
              </button>
            </div>
            <div className="pt-4 space-y-1.5 text-left">
              <div className="flex justify-between items-center text-[10px] font-bold text-brand-muted uppercase tracking-wider">
                <span>{prod.brand}</span>
              </div>
              <h3 
                className="text-base font-bold text-brand-primary-text font-display cursor-pointer hover:text-brand-electric transition-colors line-clamp-1"
                onClick={() => onNavigate('product-detail', prod)}
              >
                {prod.name}
              </h3>
              <p className="text-xs text-brand-secondary-text line-clamp-2 min-h-[32px] leading-relaxed">
                {prod.shortDesc}
              </p>
            </div>
          </div>
          <div className="flex justify-between items-center pt-4 border-t border-black/5 mt-4">
            <span className="text-base font-bold font-mono text-brand-primary-text">${prod.price}</span>
            <button
              onClick={() => onAddToCart(prod, 1)}
              className="h-9 px-3.5 rounded-full bg-brand-luxury text-white hover:bg-black/90 text-xs font-semibold active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Quick Add
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
