import React, { useState } from 'react';
import { Package } from 'lucide-react';
import { Product } from '../types';

interface ProductImageProps {
  product: Product;
  src?: string;
  index?: number;
  className?: string;
}

function getCategoryFallbackImage(category?: string): string | null {
  if (!category) return null;
  const cat = category.toLowerCase().trim();
  
  const mapping: Record<string, string[]> = {
    'phone-cases.jpg': [
      'apple iphone cases',
      'iphone screen protectors',
      'samsung galaxy screen protectors'
    ],
    'chargers.jpg': [
      'laptop chargers',
      'macbook chargers;laptop chargers',
      'samsung chargerports',
      'iphone chargingport'
    ],
    'batteries.jpg': [
      'iphone batteries'
    ],
    'repairs.jpg': [
      'iphone battery repair',
      'iphone charging port repair',
      'iphone lcd repairs',
      'iphone lcd replacement',
      'nokia lcd repair',
      'samsung lcd repairs',
      'samsung screen/lcd repair',
      'repair item'
    ],
    'accessories.jpg': [
      'android accessories',
      'apple products',
      'car accessories',
      'pc accessories'
    ],
    'gaming.jpg': [
      'nintendo switch accessories',
      'playstation 4 parts/accessories',
      'video game accessories'
    ],
    'computer-parts.jpg': [
      "pc/laptop parts/component's"
    ],
    'software.jpg': [
      'windows software'
    ]
  };

  for (const [img, categories] of Object.entries(mapping)) {
    if (categories.includes(cat)) {
      return `/assets/${img}`;
    }
  }

  return null;
}

export default function ProductImage({ product, src, index = 0, className = "" }: ProductImageProps) {
  const [error, setError] = useState(false);
  const [fallbackError, setFallbackError] = useState(false);
  const primaryImageUrl = src || (product.images && product.images.length > index ? product.images[index] : null);
  const fallbackImageUrl = getCategoryFallbackImage(product.category);
  
  const currentImageUrl = (!error && primaryImageUrl) ? primaryImageUrl : (!fallbackError ? fallbackImageUrl : null);

  if (!currentImageUrl) {
    return (
      <div className={`flex flex-col items-center justify-center bg-[#FAFAF8] text-brand-muted p-4 space-y-2 select-none ${className}`}>
        <div className="w-10 h-10 rounded-full bg-white border border-black/5 flex items-center justify-center shadow-sm">
          <Package className="w-5 h-5 text-brand-muted" />
        </div>
        <div className="text-center px-2">
          <span className="text-[10px] font-bold uppercase tracking-widest block truncate max-w-full">
            {product.category || 'Product'}
          </span>
          <span className="text-[8px] opacity-50 block mt-0.5">Image Pending</span>
        </div>
      </div>
    );
  }

  return (
    <img 
      src={currentImageUrl} 
      alt={product.name}
      onError={() => {
        if (!error && primaryImageUrl) {
          setError(true);
        } else {
          setFallbackError(true);
        }
      }}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
