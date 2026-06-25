import React, { useState } from 'react';
import { Package } from 'lucide-react';
import { Product } from '../types';

interface ProductImageProps {
  product: Product;
  src?: string;
  index?: number;
  className?: string;
}

export default function ProductImage({ product, src, index = 0, className = "" }: ProductImageProps) {
  const [error, setError] = useState(false);
  const imageUrl = src || (product.images && product.images.length > index ? product.images[index] : null);

  if (error || !imageUrl) {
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
      src={imageUrl} 
      alt={product.name}
      onError={() => setError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
