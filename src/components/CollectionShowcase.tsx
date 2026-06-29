import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Collection } from '../types';
import { ArrowUpRight } from 'lucide-react';

interface CollectionShowcaseProps {
  onNavigate: (view: string, targetSlug?: string) => void;
}

export function CollectionShowcase({ onNavigate }: CollectionShowcaseProps) {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchCollections = async () => {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .order('name', { ascending: true });

        if (error) throw error;
        
        if (mounted) {
          const mappedData: Collection[] = (data || []).map((c: any, idx: number) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            description: c.description || '',
            image: c.image_url || '',
            type: 'manual',
            autoSort: null,
            displayOrder: idx + 1,
            active: true,
            createdAt: c.created_at,
            updatedAt: c.updated_at
          }));
          setCollections(mappedData);
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to fetch collections showcase", err);
        if (mounted) setLoading(false);
      }
    };
    fetchCollections();
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return <div className="py-12 flex justify-center"><div className="animate-pulse w-8 h-8 rounded-full bg-admin-border" /></div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {collections.map((cat, idx) => {
        // Apply different column spans on desktop to make a luxury mosaic
        const colSpan = idx === 0 ? 'lg:col-span-2' : idx === 3 ? 'lg:col-span-2' : 'lg:col-span-1';
        return (
          <div
            key={cat.id}
            onClick={() => onNavigate('collection-detail', cat.slug)}
            className={`${colSpan} group relative bento-card p-0 overflow-hidden cursor-pointer h-64 md:h-72 lg:h-80`}
          >
            {/* Image */}
            {cat.image ? (
              <img 
                src={cat.image} 
                alt={cat.name} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-tr from-brand-accent to-[#1687C7] transition-transform duration-700 group-hover:scale-105" />
            )}
            
            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

            {/* Content */}
            <div className="absolute inset-0 p-6 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-xs font-mono font-bold text-white/50 bg-white/10 px-2.5 py-1 rounded-full backdrop-blur-sm">
                  {cat.slug}
                </span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 w-8 h-8 rounded-full bg-white/95 flex items-center justify-center text-brand-primary-text">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white tracking-tight mb-1 font-display">
                  {cat.name}
                </h3>
                <p className="text-xs text-white/70 font-sans line-clamp-1">
                  {cat.description}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
