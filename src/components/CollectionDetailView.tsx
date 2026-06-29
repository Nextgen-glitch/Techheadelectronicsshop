import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Product, Collection } from '../types';
import { CollectionProducts } from './CollectionProducts';
import { Sparkles, ArrowLeft } from 'lucide-react';

interface CollectionDetailViewProps {
  slug: string;
  onNavigate: (view: string, targetProduct?: Product) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onAddToWishlist: (product: Product) => void;
  wishlistIds: string[];
}

export default function CollectionDetailView({
  slug,
  onNavigate,
  onAddToCart,
  onAddToWishlist,
  wishlistIds
}: CollectionDetailViewProps) {
  const [colData, setColData] = useState<Collection | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchCollection = async () => {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .eq('slug', slug)
          .single();

        if (mounted) {
          if (data) {
            const mappedData: Collection = {
              id: data.id,
              name: data.name,
              slug: data.slug,
              description: data.description || '',
              image: data.image_url || '',
              type: 'manual',
              autoSort: null,
              displayOrder: 1,
              active: true,
              createdAt: data.created_at,
              updatedAt: data.updated_at
            };
            setColData(mappedData);
          }
          setLoading(false);
        }
      } catch (e) {
        console.error("Error fetching collection detail", e);
        if (mounted) setLoading(false);
      }
    };
    fetchCollection();
    return () => { mounted = false; };
  }, [slug]);

  if (loading) return <div className="py-20 flex justify-center"><div className="animate-pulse w-8 h-8 rounded-full bg-brand-muted" /></div>;

  if (!colData) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold font-display text-brand-primary-text">Collection Not Found</h2>
        <button onClick={() => onNavigate('home')} className="text-brand-electric hover:underline text-sm font-bold">Return Home</button>
      </div>
    );
  }

  return (
    <div className="px-4 md:px-4 lg:px-4 max-w-[1920px] mx-auto py-10 space-y-8 text-left">
      
      <button 
        onClick={() => onNavigate('home')}
        className="flex items-center gap-2 text-xs font-bold text-brand-muted hover:text-brand-primary-text transition-colors w-max"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {/* Collection Header */}
      <div className="relative bento-card bg-white p-8 md:p-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 overflow-hidden">
        <div className="absolute inset-0 dot-pattern pointer-events-none" />
        <div className="absolute top-0 right-0 w-[300px] h-full bg-brand-accent/5 rounded-full blur-[85px] -z-10" />
        
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-luxury text-white text-[10px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-brand-accent" />
            {colData.type === 'automatic' ? 'Curated Selection' : 'Hand-picked Collection'}
          </div>
          <h1 className="text-3xl md:text-4.5xl font-extrabold tracking-tight text-brand-primary-text font-display">
            {colData.name}
          </h1>
          <p className="text-sm text-brand-secondary-text max-w-lg">
            {colData.description}
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <CollectionProducts 
        slug={slug}
        layout="grid"
        maxItems={50} // larger limit for dedicated page
        onNavigate={onNavigate}
        onAddToCart={onAddToCart}
        onAddToWishlist={onAddToWishlist}
        wishlistIds={wishlistIds}
      />
    </div>
  );
}
