/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, FormEvent, useEffect } from 'react';
import { 
  ShoppingBag, Trash2, ArrowRight, Minus, Plus, ShieldCheck, 
  Tag, Heart, Check, HelpCircle, Sparkles, RefreshCw
} from 'lucide-react';
import { CartItem, Product, ColorSwatch } from '../types';
import { PRODUCTS } from '../data';
import ProductImage from './ProductImage';
import { supabase } from '../supabaseClient';

interface CartViewProps {
  cartItems: CartItem[];
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onNavigate: (view: string, targetProduct?: Product) => void;
  onAddToCart: (product: Product, quantity?: number, color?: ColorSwatch, storage?: string) => void;
}

export default function CartView({
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate,
  onAddToCart
}: CartViewProps) {
  // Coupon State
  const [promoCode, setPromoCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [promoMessage, setPromoMessage] = useState('');

  // Shipping state simulation
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');

  // "Save for Later" shelf simulation
  const [savedForLater, setSavedForLater] = useState<Product[]>([]);

  const [storeSettings, setStoreSettings] = useState<any>({
    taxRate: 0,
    freeShippingThreshold: 0
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const { data, error } = await supabase
          .from('website_settings')
          .select('settings')
          .eq('id', 'general')
          .single();
        if (data && data.settings) {
          setStoreSettings(data.settings);
        }
      } catch (err) {
        console.error('Error loading store settings in CartView:', err);
      }
    }
    loadSettings();
  }, []);

  // Apply Coupon Logic
  const handleApplyPromo = (e: FormEvent) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (code === 'TECHHEAD10' || code === 'CREATOR10') {
      setAppliedDiscount(10); // 10% coupon
      setPromoMessage('Promo code applied! 10% discount subtracted.');
    } else if (code === 'LABS25' || code === 'UPGRADE25') {
      setAppliedDiscount(25); // 25% coupon
      setPromoMessage('Promo code applied! 25% discount subtracted.');
    } else {
      setAppliedDiscount(0);
      setPromoMessage('Invalid promo code.');
    }
  };

  // Cart math
  const metrics = useMemo(() => {
    const subtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const discountPercent = appliedDiscount;
    const discountVal = Math.round(subtotal * (discountPercent / 100));
    
    // shipping cost rules
    const threshold = Number(storeSettings.freeShippingThreshold) || 0;
    const taxRatePercent = Number(storeSettings.taxRate) || 0;

    const shipping = threshold > 0 
      ? (subtotal >= threshold ? 0 : (shippingMethod === 'express' ? 25 : 12)) 
      : 0;
    
    // estimated sales tax
    const tax = taxRatePercent > 0 ? Math.round((subtotal - discountVal) * (taxRatePercent / 100)) : 0;
    const total = subtotal - discountVal + shipping + tax;

    return { subtotal, discountVal, shipping, tax, total };
  }, [cartItems, appliedDiscount, shippingMethod, storeSettings]);

  // Handle Save for Later
  const handleSaveForLater = (item: CartItem, idx: number) => {
    setSavedForLater((prev) => [...prev, item.product]);
    onRemoveItem(idx);
  };

  const handleReturnToCart = (prod: Product, idx: number) => {
    onAddToCart(prod, 1, prod.colors[0], prod.storageOptions ? prod.storageOptions[0] : undefined);
    setSavedForLater((prev) => prev.filter((_, i) => i !== idx));
  };

  // Select 2 neat accessory upsells
  const upsellProducts = PRODUCTS.filter(p => p.category === 'Accessories' && !cartItems.some(item => item.product.id === p.id)).slice(0, 3);

  return (
    <div id="cart-view" className="px-4 md:px-4 lg:px-4 max-w-[1920px] mx-auto py-10 space-y-8 text-left">
      
      {/* Page Title */}
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-brand-primary-text font-display">
          Your Cart ({cartItems.length} items)
        </h1>
        <p className="text-sm text-brand-secondary-text mt-1">
          Review your items before you check out.
        </p>
      </div>

      {cartItems.length === 0 ? (
        /* EMPTY CART STATE */
        <div className="relative bento-card bg-white p-12 text-center max-w-xl mx-auto my-12 space-y-5 overflow-hidden">
          {/* Bento Dot Pattern Background */}
          <div className="absolute inset-0 dot-pattern pointer-events-none" />
          
          <div className="w-16 h-16 rounded-full bg-brand-soft flex items-center justify-center text-brand-muted mx-auto relative z-10">
            <ShoppingBag className="w-7 h-7 text-brand-primary-text" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-brand-primary-text font-display">Your cart is empty</h2>
            <p className="text-xs text-brand-secondary-text max-w-sm mx-auto leading-relaxed">
              You haven't added any items to your cart yet.
            </p>
          </div>
          <button
            onClick={() => onNavigate('catalog')}
            className="px-8 py-4 bg-brand-luxury text-white text-xs font-bold rounded-full hover:bg-black/95 active:scale-95 transition-all inline-flex items-center gap-2 cursor-pointer shadow-md"
          >
            Shop Products
            <ArrowRight className="w-4 h-4 text-white" />
          </button>
        </div>
      ) : (
        /* CART CONTENT LAYOUT */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Cart Items Table (8 Columns) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="relative bento-card bg-white p-0 overflow-hidden">
              {/* Bento Dot Pattern Background */}
              <div className="absolute inset-0 dot-pattern pointer-events-none" />
              <div className="relative z-10 divide-y divide-black/5">
                {cartItems.map((item, idx) => (
                <div key={`${item.product.id}-${idx}`} className="p-5 md:p-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-5 text-left">
                  
                  {/* Left segment info */}
                  <div className="flex gap-4 items-center">
                    <div className="w-20 h-20 md:w-24 md:h-24 overflow-hidden rounded-xl bg-neutral-50 border border-black/5 shrink-0">
                      <ProductImage product={item.product} />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-brand-muted uppercase tracking-wider">{item.product.brand}</span>
                      <h3 
                        onClick={() => onNavigate('product-detail', item.product)}
                        className="text-base font-bold text-brand-primary-text font-display hover:text-brand-electric cursor-pointer duration-200"
                      >
                        {item.product.name}
                      </h3>
                      
                      {/* Configuration values */}
                      <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                        <span className="px-2 py-0.5 bg-neutral-100 border border-black/5 rounded uppercase">
                          {item.selectedColor.name}
                        </span>
                        {item.selectedStorage && (
                          <span className="px-2 py-0.5 bg-neutral-100 border border-black/5 rounded uppercase">
                            {item.selectedStorage}
                          </span>
                        )}
                        <span className="text-brand-success font-normal">In Stock</span>
                      </div>
                    </div>
                  </div>

                  {/* Right modifiers */}
                  <div className="flex md:flex-col justify-between items-end md:gap-4.5 border-t md:border-t-0 border-dashed border-black/5 pt-3 md:pt-0">
                    
                    {/* Stepper */}
                    <div className="flex items-center bg-[#FAFAF8] border border-black/10 rounded-full p-0.5 shadow-sm">
                      <button 
                        onClick={() => onUpdateQuantity(idx, item.quantity - 1)}
                        className="w-8 h-8 rounded-full hover:bg-neutral-200 text-brand-primary-text flex items-center justify-center font-bold"
                        title="Reduce item count"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-mono font-bold text-brand-primary-text">
                        {item.quantity}
                      </span>
                      <button 
                        onClick={() => onUpdateQuantity(idx, item.quantity + 1)}
                        className="w-8 h-8 rounded-full hover:bg-neutral-200 text-brand-primary-text flex items-center justify-center font-bold"
                        title="Add item count"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Cost, delete & save actions */}
                    <div className="flex items-center gap-4">
                      
                      <div className="text-right">
                        <div className="text-sm font-bold text-brand-primary-text font-mono">
                          ${item.product.price * item.quantity}
                        </div>
                        {item.quantity > 1 && (
                          <div className="text-[10px] text-brand-muted font-mono font-medium">
                            (${item.product.price} each)
                          </div>
                        )}
                      </div>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleSaveForLater(item, idx)}
                          className="w-8.5 h-8.5 rounded-full border border-black/5 bg-white text-brand-muted hover:text-black/80 flex items-center justify-center active:scale-90"
                          title="Save for later"
                        >
                          <Heart className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => onRemoveItem(idx)}
                          className="w-8.5 h-8.5 rounded-full border border-black/5 bg-white text-brand-muted hover:text-brand-error flex items-center justify-center active:scale-90"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>

                  </div>

                </div>
              ))}
              </div>
            </div>

            {/* UPSELL ACCESSORIES DRAWER */}
            {upsellProducts.length > 0 && (
              <div className="relative bento-card bg-white p-6 space-y-4 overflow-hidden">
                {/* Bento Dot Pattern Background */}
                <div className="absolute inset-0 dot-pattern pointer-events-none" />
                
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-primary-text flex items-center gap-1.5 leading-none relative z-10">
                  <Sparkles className="w-4.5 h-4.5 text-brand-accent animate-pulse" />
                  Add accessories
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {upsellProducts.map((prod) => (
                    <div key={prod.id} className="p-3 bg-neutral-50/50 hover:bg-neutral-50 border border-neutral-100 rounded-[20px] flex gap-3 items-center justify-between text-left">
                      <div className="w-12 h-12 overflow-hidden rounded-lg border border-black/5 bg-white shrink-0">
                        <ProductImage product={prod} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-brand-primary-text truncate">{prod.name}</h4>
                        <span className="text-xs font-mono font-bold text-brand-primary-text">${prod.price}</span>
                      </div>
                      <button
                        onClick={() => onAddToCart(prod, 1, prod.colors[0])}
                        className="p-1.5 bg-brand-luxury text-white text-xs rounded-full hover:bg-black/90 active:scale-90 shrink-0"
                        title="Add to cart"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Cart Order Summary (4 Columns) */}
          <div className="lg:col-span-4 space-y-4">
            
            <div className="relative bento-card bg-[#EEEEEB] p-6 space-y-6 overflow-hidden">
              {/* Bento Dot Pattern Background */}
              <div className="absolute inset-0 dot-pattern pointer-events-none" />
              
              <h3 className="text-sm font-bold uppercase tracking-wider text-brand-primary-text border-b border-black/10 pb-3 leading-none relative z-10">
                Order Summary
              </h3>

              {/* Subtotal mathematics lines */}
              <div className="space-y-3.5 text-xs text-brand-secondary-text font-medium font-sans">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-brand-primary-text font-bold">${metrics.subtotal}</span>
                </div>

                {metrics.discountVal > 0 && (
                  <div className="flex justify-between text-brand-electric">
                    <span>Promo Code</span>
                    <span className="font-mono font-bold">-${metrics.discountVal}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="inline-flex items-center gap-1">
                    Shipping
                    <HelpCircle className="w-3.5 h-3.5 text-brand-muted" title={Number(storeSettings.freeShippingThreshold) > 0 ? `Free shipping on orders over $${storeSettings.freeShippingThreshold}.` : "Shipping cost calculations."} />
                  </span>
                  <span className="font-mono text-brand-primary-text font-bold">
                    {metrics.shipping === 0 ? (Number(storeSettings.freeShippingThreshold) > 0 ? 'FREE' : '$0.00') : `$${metrics.shipping}`}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Estimated Tax ({storeSettings.taxRate || 0}%)</span>
                  <span className="font-mono text-brand-primary-text font-bold">${metrics.tax.toFixed(2)}</span>
                </div>

                {/* Shipping priority picker */}
                <div className="p-3 bg-white/60 rounded-xl space-y-1.5 border border-white/40">
                  <div className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Shipping Method</div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShippingMethod('standard')}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold ${
                        shippingMethod === 'standard' 
                          ? 'bg-brand-luxury text-white' 
                          : 'bg-white/80 text-brand-primary-text border border-black/5 hover:bg-white'
                      }`}
                    >
                      Standard Ground (3-5 days)
                    </button>
                    <button
                      onClick={() => setShippingMethod('express')}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold ${
                        shippingMethod === 'express' 
                          ? 'bg-brand-luxury text-white' 
                          : 'bg-white/80 text-brand-primary-text border border-black/5 hover:bg-white'
                      }`}
                    >
                      Express Shipping (Overnight)
                    </button>
                  </div>
                </div>

                <div className="flex justify-between text-base font-extrabold text-brand-primary-text border-t border-black/10 pt-4 leading-none">
                  <span>Total</span>
                  <span className="font-mono">${metrics.total}</span>
                </div>
              </div>

              {/* Secure Checkout Proceed Button */}
              <button
                id="cart-checkout-proceed-btn"
                onClick={() => onNavigate('order-information')}
                className="w-full py-4 bg-brand-luxury text-white hover:bg-black/90 text-xs font-extrabold rounded-full active:scale-95 transition-all text-center flex items-center justify-center gap-2 shadow-heavy cursor-pointer"
              >
                Checkout
                <ArrowRight className="w-4 h-4 text-white" />
              </button>

              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-brand-muted uppercase tracking-widest text-center">
                <ShieldCheck className="w-4 h-4 text-brand-success" />
                Your checkout is secure
              </div>
            </div>

            {/* Coupon Code Entry */}
            <div className="bg-white border border-black/5 rounded-[24px] p-5 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-brand-muted" />
                Have a Promo Code?
              </h4>
              
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input 
                  type="text" 
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="e.g., TECHHEAD10" 
                  className="flex-1 bg-neutral-50 border border-black/10 px-4 py-3 rounded-xl text-xs font-mono uppercase text-brand-primary-text placeholder-brand-muted focus:outline-none"
                />
                <button 
                  type="submit"
                  className="px-4 py-3 bg-brand-soft hover:bg-neutral-200 text-brand-primary-text border border-black/5 text-xs font-bold rounded-xl active:scale-95 transition-transform"
                >
                  Apply
                </button>
              </form>
              {promoMessage && (
                <div className={`text-[10px] font-bold ${appliedDiscount > 0 ? 'text-brand-electric' : 'text-brand-error'}`}>
                  {promoMessage}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* SAVED FOR LATER DRAWER */}
      {savedForLater.length > 0 && (
        <section className="pt-12 border-t border-black/5 text-left">
          <h3 className="text-xl font-bold text-brand-primary-text font-display mb-6">
            Saved for Later ({savedForLater.length})
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {savedForLater.map((prod, idx) => (
              <div key={prod.id} className="bg-white border border-black/5 p-4 rounded-brand-lg shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-full h-32 overflow-hidden rounded-lg bg-neutral-50">
                    <ProductImage product={prod} />
                  </div>
                  <h4 className="text-sm font-bold text-brand-primary-text mt-3 font-display line-clamp-1">{prod.name}</h4>
                  <span className="text-xs font-mono font-bold text-brand-primary-text">${prod.price}</span>
                </div>
                <div className="flex gap-2 mt-4.5 pt-3 border-t border-black/5">
                  <button
                    onClick={() => handleReturnToCart(prod, idx)}
                    className="flex-1 py-1 px-2.5 rounded-full bg-brand-luxury text-white text-[10px] font-bold active:scale-95 transition-transform"
                  >
                    Add back to cart
                  </button>
                  <button
                    onClick={() => setSavedForLater((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1 text-brand-muted hover:text-brand-error active:scale-90"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
