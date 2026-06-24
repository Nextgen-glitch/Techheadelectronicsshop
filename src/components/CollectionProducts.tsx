import React, { useState, useEffect } from 'react';
import { collection as firestoreCollection, query, where, getDocs, orderBy, limit, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, Collection } from '../types';
import { Star, Heart, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';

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
        // 1. Get collection info
        const qCol = query(firestoreCollection(db, 'collections'), where('slug', '==', slug));
        const colSnap = await getDocs(qCol);
        
        let cData: Collection | null = null;
        if (!colSnap.empty) {
          cData = colSnap.docs[0].data() as Collection;
          if (mounted) setColData(cData);
        } else {
          setLoading(false);
          return;
        }

        // 2. Query products based on type
        let qProds;
        if (cData.type === 'automatic') {
          if (cData.autoSort === 'newest') {
            qProds = query(
              firestoreCollection(db, 'products'),
              where('status', '==', 'Active'),
              orderBy('createdAt', 'desc'),
              limit(maxItems)
            );
          } else {
            // bestsellers
            qProds = query(
              firestoreCollection(db, 'products'),
              where('status', '==', 'Active'),
              orderBy('salesCount', 'desc'),
              limit(maxItems)
            );
          }
        } else {
          // manual
          qProds = query(
            firestoreCollection(db, 'products'),
            where('status', '==', 'Active'),
            where('collections', 'array-contains', slug),
            limit(maxItems)
          );
        }

        const prodSnap = await getDocs(qProds);
        const pList = prodSnap.docs.map(d => ({ id: d.id, ...(d.data() as object) } as Product));
        
        if (mounted) {
          setProducts(pList);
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
              {prod.images && prod.images[0] && (
                <img 
                  src={prod.images[0]} 
                  alt={prod.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              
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
              {prod.images && prod.images[0] && (
                <img 
                  src={prod.images[0]} 
                  alt={prod.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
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
