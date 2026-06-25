/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Star, Heart, ShoppingBag, ArrowRight, ArrowLeft, Shield, 
  RotateCcw, Sparkles, Plus, Minus, Wrench, HelpCircle, 
  MessageSquare, Check, Terminal
} from 'lucide-react';
import { Product, ColorSwatch, Review } from '../types';
import { PRODUCTS, REVIEWS } from '../data';

interface ProductDetailViewProps {
  product: Product;
  onNavigate: (view: string, targetProduct?: Product) => void;
  onAddToCart: (product: Product, quantity: number, color: ColorSwatch, storage?: string) => void;
  onAddToWishlist: (product: Product) => void;
  wishlistIds: string[];
}

export default function ProductDetailView({
  product,
  onNavigate,
  onAddToCart,
  onAddToWishlist,
  wishlistIds
}: ProductDetailViewProps) {
  // Option Selectors
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState<ColorSwatch>(product.colors && product.colors.length > 0 ? product.colors[0] : { name: 'Default', value: '#000' });
  const [selectedStorage, setSelectedStorage] = useState<string | undefined>(
    product.storageOptions && product.storageOptions.length > 0 ? product.storageOptions[0] : undefined
  );
  const [quantity, setQuantity] = useState(1);
  const [tabIndex, setTabIndex] = useState<'specs' | 'story' | 'warranty'>('specs');
  const [showStickyBar, setShowStickyBar] = useState(false);

  // Set default states on product changes
  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedColor(product.colors && product.colors.length > 0 ? product.colors[0] : { name: 'Default', value: '#000' });
    setSelectedStorage(product.storageOptions && product.storageOptions.length > 0 ? product.storageOptions[0] : undefined);
    setQuantity(1);
  }, [product]);

  // Window scroll hook for the sticky bottom purchase bar
  useEffect(() => {
    const handleScroll = () => {
      // Show sticky buying bar when user scrolls past the main actions container (~480px on desktop)
      if (window.scrollY > 480) {
        setShowStickyBar(true);
      } else {
        setShowStickyBar(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleDecreaseQty = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const handleIncreaseQty = () => {
    if (quantity < product.stock) setQuantity(quantity + 1);
  };

  // Filter reviews matching the product category or direct name
  const matchedReviews = REVIEWS.filter(r => 
    r.productName.toLowerCase() === product.name.toLowerCase() || 
    product.category.toLowerCase().includes(r.productName.toLowerCase()) ||
    r.productName.toLowerCase().includes(product.category.toLowerCase())
  );

  // Related products
  const relatedProducts = PRODUCTS.filter(p => 
    p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  return (
    <div id="product-detail-view" className="px-4 md:px-4 lg:px-4 max-w-[1920px] mx-auto py-8 space-y-12 text-left relative">
      
      {/* Return Path Link */}
      <button 
        onClick={() => onNavigate('catalog')}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-secondary-text hover:text-brand-luxury transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Shop
      </button>

      {/* Main Structural Detail Segment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* Left Side: Dynamic Gallery Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-[32px] bg-[#FAFAF8] overflow-hidden border border-black/[0.04] aspect-[4/3] flex items-center justify-center shadow-sm">
            <img 
              src={(product.images && product.images.length > 0) ? product.images[activeImageIdx] : 'https://via.placeholder.com/800x600?text=No+Image'} 
              alt={`${product.name} active`} 
              className="w-full h-full object-cover transition-all"
            />
            
            {product.tag && (
              <span className="absolute top-4 left-4 bg-brand-luxury text-white text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                {product.tag}
              </span>
            )}
          </div>

          {/* Sub Row: Thumbnail selectors */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 md:w-24 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    idx === activeImageIdx 
                      ? 'border-brand-primary bg-white shadow-sm' 
                      : 'border-transparent bg-neutral-100 hover:border-neutral-350'
                  }`}
                >
                  <img src={img} alt="Thumbnail view" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Options & Actions Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">{product.brand}</span>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-brand-warning fill-brand-warning" />
                <span className="text-xs font-bold text-brand-primary-text">{product.rating || 0}</span>
                <span className="text-xs text-brand-muted">({product.reviewCount || 0} customer reviews)</span>
              </div>
            </div>

            <h1 className="text-3xl md:text-4.5xl font-extrabold tracking-tight text-brand-primary-text font-display leading-[1.1]">
              {product.name}
            </h1>
            
            <div className="text-2xl font-bold font-mono text-brand-primary-text pt-1">
              ${product.price}
            </div>
          </div>

          <p className="text-sm text-brand-secondary-text leading-relaxed font-sans border-b border-black/5 pb-4">
            {product.description || product.shortDesc}
          </p>

          {/* COLOR SWATCH SELECTOR */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider">
              Color: <span className="font-mono text-brand-secondary-text font-semibold">{selectedColor.name}</span>
            </h4>
            <div className="flex gap-2.5">
              {product.colors && product.colors.length > 0 ? product.colors.map((col) => {
                const selected = selectedColor.name === col.name;
                return (
                  <button
                    key={col.name}
                    onClick={() => setSelectedColor(col)}
                    className="w-10 h-10 rounded-full flex items-center justify-center p-1 transition-transform relative cursor-pointer active:scale-95"
                    style={{ border: selected ? `2px solid #111111` : `1px solid rgba(0,0,0,0.1)` }}
                    title={col.name}
                  >
                    <span 
                      className="w-full h-full rounded-full shadow-inner" 
                      style={{ backgroundColor: col.value || col.hex || '#000' }}
                    />
                    {selected && (
                      <span className="absolute -top-1 -right-1 bg-brand-primary-text text-white w-4 h-4 rounded-full flex items-center justify-center text-[8px]">
                        ✓
                      </span>
                    )}
                  </button>
                );
              }) : (
                <div className="text-[10px] text-brand-muted italic">Standard Edition</div>
              )}
            </div>
          </div>

          {/* STORAGE CONFIG SELECTOR */}
          {product.storageOptions && (
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider">
                Storage:
              </h4>
              <div className="flex flex-wrap gap-2">
                {product.storageOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setSelectedStorage(opt)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                      selectedStorage === opt 
                        ? 'border-brand-primary bg-brand-luxury text-white shadow-sm' 
                        : 'border-black/5 bg-[#FAFAF8] text-brand-secondary-text hover:bg-neutral-50 hover:border-black/10'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* QUANTITY CONTROL & REAL-TIME AVAILABILITY */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider flex justify-between">
              <span>Quantity:</span>
              <span className={`text-[10px] font-mono font-bold ${product.stock < 15 ? 'text-brand-error' : 'text-brand-success'}`}>
                {product.stock} left in stock
              </span>
            </h4>
            
            <div className="flex items-center gap-4">
              <div className="inline-flex items-center bg-[#FAFAF8] border border-black/15 rounded-full p-1 shadow-sm">
                <button
                  type="button"
                  onClick={handleDecreaseQty}
                  className="w-9 h-9 rounded-full hover:bg-neutral-200 text-brand-primary-text flex items-center justify-center font-bold"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-12 text-center text-xs font-bold font-mono text-brand-primary-text">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncreaseQty}
                  className="w-9 h-9 rounded-full hover:bg-neutral-200 text-brand-primary-text flex items-center justify-center font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Add to wishlist icon button */}
              <button
                type="button"
                onClick={() => onAddToWishlist(product)}
                className="w-11 h-11 rounded-full border border-black/15 hover:border-black bg-white flex items-center justify-center text-brand-muted hover:text-[#FF5C5C] active:scale-90 transition-all shadow-sm cursor-pointer"
                title="Save device to wishlist"
              >
                <Heart className={`w-5 h-5 ${wishlistIds.includes(product.id) ? 'fill-[#FF5C5C] text-[#FF5C5C]' : ''}`} />
              </button>
            </div>
          </div>

          {/* BUYING ACTION CTA BAR */}
          <div className="grid grid-cols-2 gap-3 pt-4">
            <button
              onClick={() => {
                onAddToCart(product, quantity, selectedColor, selectedStorage);
                onNavigate('cart');
              }}
              className="px-6 py-4 bg-transparent border-[2px] border-brand-luxury text-brand-primary-text text-xs font-bold rounded-full active:scale-95 transition-all outline-none text-center"
            >
              Buy Now
            </button>
            
            <button
              onClick={() => onAddToCart(product, quantity, selectedColor, selectedStorage)}
              className="px-6 py-4 bg-brand-luxury text-white hover:bg-black/90 text-xs font-bold rounded-full active:scale-95 transition-all shadow-heavy flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Cart
            </button>
          </div>

          {/* Safe standards trust box */}
          <div className="p-4 bg-brand-secondary border border-black/5 rounded-[20px] grid grid-cols-2 gap-3 text-xs leading-tight">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>Full 24-Month Warranty Included</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Free 30-Day Returns</span>
            </div>
          </div>

          {/* QUIET LOCAL WORKSHOP REPAIR LINK */}
          <div className="p-4 border border-dashed border-[#FF5C5C]/20 bg-red-50/20 rounded-[20px] text-xs flex justify-between items-center text-[#111111]">
            <div className="space-y-0.5 max-w-[80%]">
              <div className="font-bold inline-flex items-center gap-1">
                <Wrench className="w-3.5 h-3.5 text-[#FF5C5C]" />
                Need a repair?
              </div>
              <p className="text-brand-secondary-text font-normal leading-normal">
                We can fix screens, batteries, charging ports, and water damage in our store.
              </p>
            </div>
            <button
              onClick={() => onNavigate('repairs')}
              className="px-3.5 py-2 bg-white hover:bg-red-50 border border-black/5 text-[10px] font-bold uppercase rounded-full shadow-sm text-brand-luxury shrink-0"
            >
              Book Repair
            </button>
          </div>

        </div>

      </div>

      {/* Dynamic Spec/Story tab section */}
      <section className="pt-8 border-t border-black/5">
        <div className="flex justify-start gap-4 border-b border-black/5 pb-3">
          {[
            { id: 'specs', label: 'Product Details' },
            { id: 'story', label: 'About This Product' },
            { id: 'warranty', label: 'Warranty & Returns' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTabIndex(t.id as any)}
              className={`text-xs uppercase font-extrabold pb-1 border-b-2 transition-all ${
                tabIndex === t.id 
                  ? 'border-brand-primary text-brand-primary-text' 
                  : 'border-transparent text-brand-muted hover:text-brand-secondary-text'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content 1: Specs */}
        {tabIndex === 'specs' && (
          <div className="py-6 max-w-3xl">
            <div className="rounded-2xl border border-black/5 bg-white divide-y divide-black/5 overflow-hidden">
              {product.specs && Object.keys(product.specs).length > 0 ? Object.entries(product.specs).map(([key, val]) => (
                <div key={key} className="grid grid-cols-3 p-4 text-xs">
                  <span className="font-bold text-brand-secondary-text uppercase tracking-wider">{key}</span>
                  <span className="col-span-2 font-mono text-brand-primary-text font-semibold text-right sm:text-left">{val}</span>
                </div>
              )) : (
                <div className="p-4 text-xs text-brand-muted">Technical specifications for this product are not yet listed.</div>
              )}
            </div>
          </div>
        )}

        {/* Tab Content 2: Story (Alternating block highlights) */}
        {tabIndex === 'story' && (
          <div className="py-6 space-y-8">
            {product.storyBlocks && product.storyBlocks.length > 0 ? (
              product.storyBlocks.map((block, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <div className={idx % 2 === 1 ? 'order-1 md:order-2' : ''}>
                    <img src={block.image} alt={block.title} className="rounded-2xl w-full h-64 object-cover shadow-sm border border-black/5" />
                  </div>
                  <div className={`space-y-3 text-left ${idx % 2 === 1 ? 'order-2 md:order-1' : ''}`}>
                    <h3 className="text-xl font-bold text-brand-primary-text font-display">{block.title}</h3>
                    <p className="text-xs md:text-sm text-brand-secondary-text leading-relaxed font-sans">{block.text}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-xs text-brand-secondary-text py-4 leading-relaxed max-w-md">
                This product is fully tested and ready to use. We check every single item carefully to make sure it works perfectly before we sell it.
              </div>
            )}
          </div>
        )}

        {/* Tab Content 3: Warranty */}
        {tabIndex === 'warranty' && (
          <div className="py-6 max-w-2xl text-left space-y-4">
            <h3 className="text-base font-bold text-brand-primary-text font-display">Easy Repairs and Help</h3>
            <p className="text-xs text-brand-secondary-text leading-released">
              Our 12-month warranty covers all repairs or replacements. If anything goes wrong, you can bring it to our store and we will fix it for you.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-1">
                <div className="text-[10px] uppercase font-bold text-brand-muted">In-Store Repair Time</div>
                <div className="text-xs font-semibold text-brand-primary-text font-mono">Usually under 45 minutes</div>
              </div>
              <div className="space-y-1">
                <div className="text-[10px] uppercase font-bold text-brand-muted">Need help online?</div>
                <div className="text-xs font-semibold text-brand-primary-text font-mono">We are here 24/7</div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* REVIEWS SEGMENT */}
      <section className="pt-8 border-t border-black/5">
        <h3 className="text-xl font-bold text-brand-primary-text font-display mb-6 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-brand-muted" />
          Customer Reviews ({matchedReviews.length})
        </h3>

        {matchedReviews.length === 0 ? (
          <div className="text-xs text-brand-muted italic py-2">
            No reviews for this product yet. Be the first to let us know what you think!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {matchedReviews.map((rev) => (
              <div key={rev.id} className="bg-white border border-neutral-100 rounded-2xl p-5 shadow-sm text-left space-y-3">
                <div className="flex justify-between items-baseline">
                  <div className="flex items-center gap-1 text-brand-warning">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-brand-warning text-sm" />
                    ))}
                  </div>
                  <span className="text-[10px] font-mono text-brand-muted">{rev.date}</span>
                </div>
                <p className="text-xs text-brand-primary-text font-sans font-light leading-relaxed">
                  "{rev.text}"
                </p>
                <div className="flex items-center gap-3 pt-2 border-t border-neutral-50">
                  {rev.avatar && <img src={rev.avatar} alt="User Avatar" className="w-8 h-8 rounded-full border border-black/5 object-cover" />}
                  <div>
                    <h5 className="text-xs font-bold text-brand-primary-text">{rev.userName}</h5>
                    <span className="text-[9px] text-brand-muted font-bold uppercase tracking-wider">Verified Buyer</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* RELATED INVENTORY */}
      {relatedProducts.length > 0 && (
        <section className="pt-12 border-t border-black/5">
          <h3 className="text-xl font-bold text-brand-primary-text font-display mb-6">
            Related Products
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((prod) => (
              <div
                key={prod.id}
                className="bg-brand-card border border-neutral-100 rounded-brand-lg p-3 shadow-sm hover:shadow-premium duration-300 group text-left flex flex-col justify-between cursor-pointer"
                onClick={() => onNavigate('product-detail', prod)}
              >
                <div>
                  <div className="relative h-36 rounded-xl overflow-hidden bg-[#FAFAF8]">
                    <img src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover group-hover:scale-103 transition-transform" />
                  </div>
                  <div className="mt-3.5 space-y-1">
                    <span className="text-[9px] font-bold text-brand-muted uppercase tracking-wider">{prod.brand}</span>
                    <h4 className="text-xs font-semibold text-brand-primary-text line-clamp-1 group-hover:text-brand-electric duration-200">{prod.name}</h4>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-2.5 border-t border-black/5 mt-3 text-xs">
                  <span className="font-bold font-mono">${prod.price}</span>
                  <span className="text-[9px] font-bold text-brand-electric uppercase tracking-wider flex items-center gap-0.5">
                    View Details <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* -------------------- DYNAMIC SCROLLING STICKY BUY BAR -------------------- */}
      {showStickyBar && (
        <div className="fixed bottom-0 left-0 right-0 py-3 px-5 sm:px-8 border-t border-black/10 glass-panel z-40 shadow-heavy">
          <div className="max-w-[1920px] mx-auto flex items-center justify-between gap-4">
            {/* Left side info */}
            <div className="flex items-center gap-3">
              <img src={product.images[0]} alt="Sticky view" className="hidden sm:block w-12 h-10 object-cover rounded-md border border-black/5" />
              <div className="text-left leading-tight">
                <h4 className="text-sm font-bold text-brand-primary-text line-clamp-1 font-display">{product.name}</h4>
                <div className="flex items-center gap-1.5 text-xs text-brand-secondary-text">
                  <span className="font-bold text-brand-primary-text font-mono">${product.price}</span>
                  {selectedColor && <span className="text-[10px] px-1.5 py-0.5 bg-neutral-100 border border-black/5 rounded uppercase font-bold">{selectedColor.name}</span>}
                  {selectedStorage && <span className="text-[10px] px-1.5 py-0.5 bg-neutral-100 border border-black/5 rounded uppercase font-bold">{selectedStorage}</span>}
                </div>
              </div>
            </div>

            {/* Right buy trigger buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => onAddToCart(product, quantity, selectedColor, selectedStorage)}
                className="px-5 py-3 h-11 bg-neutral-100 border border-black/10 text-brand-primary-text rounded-full hover:bg-neutral-200 text-xs font-bold active:scale-95 transition-all text-center flex items-center gap-1 cursor-pointer"
              >
                Add
              </button>
              
              <button
                onClick={() => {
                  onAddToCart(product, quantity, selectedColor, selectedStorage);
                  onNavigate('cart');
                }}
                className="px-6 py-3 h-11 bg-brand-luxury text-white hover:bg-black/90 text-xs font-bold rounded-full active:scale-95 transition-all shadow-md text-center flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Buy Now
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
