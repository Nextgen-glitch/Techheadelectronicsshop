/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowRight, Sparkles, Star, ChevronLeft, ChevronRight, 
  ShieldCheck, Truck, Headset, CheckCircle, HelpCircle, 
  ArrowUpRight, Mail, Phone, MapPin, Clock, Calendar, Laptop, 
  Smartphone, Music, Gamepad, Compass, Heart, ShoppingBag, Terminal, ChevronDown
} from 'lucide-react';
import { Product, TechInsight, Review } from '../types';
import { CATEGORIES, PRODUCTS, TECH_INSIGHTS, REVIEWS, BRANDS } from '../data';

interface HomeViewProps {
  onNavigate: (view: string, targetProduct?: Product) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onAddToWishlist: (product: Product) => void;
  wishlistIds: string[];
}

export default function HomeView({ 
  onNavigate, 
  onAddToCart, 
  onAddToWishlist,
  wishlistIds 
}: HomeViewProps) {
  // Carousel States
  const [newArrivalsIndex, setNewArrivalsIndex] = useState(0);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [emailSubscribed, setEmailSubscribed] = useState(false);
  const [emailInput, setEmailInput] = useState('');

  const newArrivals = PRODUCTS.filter(p => p.newArrival);
  const bestSellers = PRODUCTS.filter(p => p.bestSeller);
  const spotlightProduct = PRODUCTS.find(p => p.id === 'x1-ultra-workstation') || PRODUCTS[0];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setEmailSubscribed(true);
      setEmailInput('');
      setTimeout(() => setEmailSubscribed(false), 4000);
    }
  };

  const handleNextArrivals = () => {
    setNewArrivalsIndex((prev) => (prev + 1) % newArrivals.length);
  };

  const handlePrevArrivals = () => {
    setNewArrivalsIndex((prev) => (prev - 1 + newArrivals.length) % newArrivals.length);
  };

  const handleNextReview = () => {
    setReviewIndex((prev) => (prev + 1) % REVIEWS.length);
  };

  const handlePrevReview = () => {
    setReviewIndex((prev) => (prev - 1 + REVIEWS.length) % REVIEWS.length);
  };

  return (
    <div id="home-view" className="space-y-16 md:space-y-24 xl:space-y-32 pb-24">
      
      {/* 1. PREMIUM HERO SECTION */}
      <section id="hero-section" className="relative pt-12 md:pt-20 px-5 md:px-8 xl:px-16 max-w-7xl mx-auto">
        <div className="relative bento-card bg-white p-8 md:p-12 xl:p-16 overflow-hidden">
          {/* Bento Dot Pattern Background */}
          <div className="absolute inset-0 dot-pattern pointer-events-none" />
          
          {/* Subtle glow behind product */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] md:w-[600px] h-[350px] md:h-[600px] bg-gradient-to-tr from-[#1687C7]/20 to-[#0B5F91]/10 rounded-full blur-[100px] -z-10 pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            {/* Left Content */}
            <div className="space-y-6 md:space-y-8 text-left max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 border border-black/5 text-[11px] font-semibold text-brand-primary-text uppercase tracking-widest shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-brand-accent animate-pulse" />
                Next Generation Storefront
              </div>
              
              <h1 className="text-4xl md:text-5xl xl:text-6xl font-extrabold tracking-tight text-brand-primary-text leading-[1.1] font-display">
                Premium Tech.<br />
                <span className="text-brand-luxury">Built Around You.</span>
              </h1>
              
              <p className="text-base md:text-lg text-brand-secondary-text leading-relaxed font-sans">
                Shop phones, laptops, audio, gaming gear, accessories, and smart devices from a trusted electronics expert. Engineered for continuous power, tactile luxury, and seamless repair support.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  id="hero-shop-btn"
                  onClick={() => onNavigate('catalog')}
                  className="px-8 py-4 bg-brand-luxury text-white text-sm font-semibold rounded-full hover:bg-black/90 cursor-pointer active:scale-95 transition-transform flex items-center justify-center gap-2 shadow-heavy"
                >
                  Shop Products
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  id="hero-deals-btn"
                  onClick={() => onNavigate('catalog')} // Can filter deals or go to catalog
                  className="px-8 py-4 bg-white/85 text-brand-primary-text hover:bg-white text-sm font-semibold rounded-full border border-black/5 active:scale-95 transition-all text-center"
                >
                  Explore Deals
                </button>
              </div>

              {/* Mini specs spotlight on hero */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-black/5">
                <div>
                  <div className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Acoustic Standards</div>
                  <div className="text-sm font-bold text-brand-primary-text font-mono">Beryllium Pure</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Laptop Thermals</div>
                  <div className="text-sm font-bold text-brand-primary-text font-mono">Vapor-Active</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Client Guarantee</div>
                  <div className="text-sm font-bold text-brand-primary-text font-mono">100% Genuine</div>
                </div>
              </div>

              {/* Scroll indicator with Chevron bounce */}
              <div 
                onClick={() => {
                  const el = document.getElementById('category-showcase');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="pt-2 flex items-center gap-1.5 text-[9px] uppercase font-mono font-bold tracking-widest text-[#1687C7] hover:opacity-85 cursor-pointer select-none w-max animate-pulse"
              >
                <span>Scroll to Configure Nodes</span>
                <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
              </div>
            </div>

            {/* Right floating product image */}
            <div className="relative flex justify-center lg:justify-end items-center">
              <motion.div
                initial={{ y: 15 }}
                animate={{ y: -15 }}
                transition={{
                  repeat: Infinity,
                  repeatType: "mirror",
                  duration: 5,
                  ease: "easeInOut"
                }}
                className="relative cursor-pointer"
                onClick={() => {
                  const p = PRODUCTS.find(x => x.id === 'nova-phone-x');
                  if (p) onNavigate('product-detail', p);
                }}
              >
                {/* Floating Shadow */}
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-4/5 h-6 bg-black/[0.08] rounded-full blur-xl filter" />
                
                {/* The Device */}
                <img 
                  src="https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=650&auto=format&fit=crop" 
                  alt="Nova Phone X Floating"
                  className="w-[280px] md:w-[360px] h-auto object-cover rounded-[32px] shadow-heavy border-[4px] border-white/60 relative z-10 hover:scale-105 transition-transform duration-500"
                />
                
                {/* Custom Label badge */}
                <div className="absolute -right-4 top-1/4 z-20 bg-white/90 backdrop-blur-md border border-black/5 px-4 py-2.5 rounded-full shadow-premium flex items-center gap-2 text-xs font-bold text-brand-primary-text">
                  <span className="flex h-2 w-2 rounded-full bg-brand-success"></span>
                  Nova Phone X
                </div>

                <div className="absolute -left-6 bottom-1/4 z-20 glass-panel px-4 py-2.5 rounded-full shadow-premium flex items-center gap-2 text-xs font-bold text-brand-primary-text">
                  <Star className="w-3.5 h-3.5 text-brand-warning fill-brand-warning" />
                  <span>4.9 (450 reviews)</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY SHOWCASE (Editorial Mosaic / Flex layout) */}
      <section id="category-showcase" className="reveal-on-scroll px-5 md:px-8 xl:px-16 max-w-7xl mx-auto">
        <div className="text-center md:text-left max-w-xl mb-8 md:mb-12">
          <div className="text-[11px] font-bold tracking-widest text-[#1687C7] uppercase mb-2">Designed Segments</div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-brand-primary-text font-display">
            Browse Curated Collections
          </h2>
          <p className="text-sm text-brand-secondary-text mt-2 font-sans">
            Minimal aesthetics, ultra-performance. Select a category to explore engineered setups.
          </p>
        </div>

        {/* Editorial Mosaic Grid for Desktop, Responsive Stack on Mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((cat, idx) => {
            // Apply different column spans on desktop to make a luxury mosaic
            const colSpan = idx === 0 ? 'lg:col-span-2' : idx === 3 ? 'lg:col-span-2' : 'lg:col-span-1';
            return (
              <div
                key={cat.id}
                onClick={() => onNavigate('catalog')}
                className={`${colSpan} group relative bento-card p-0 overflow-hidden cursor-pointer h-64 md:h-72 lg:h-80`}
              >
                {/* Image */}
                <img 
                  src={cat.image} 
                  alt={cat.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                {/* Content */}
                <div className="absolute inset-0 p-6 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-mono font-bold text-white/50 bg-white/10 px-2.5 py-1 rounded-full backdrop-blur-sm">
                      {cat.count}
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
      </section>

      {/* 3. FEATURED PRODUCT SPOTLIGHT (Dark Luxury Contrasting) */}
      <section id="product-spotlight" className="reveal-on-scroll px-5 md:px-8 xl:px-16 max-w-7xl mx-auto">
        <div className="relative bento-card bg-[#111112] text-white border-none p-8 md:p-14 overflow-hidden shadow-heavy">
          {/* White Dot Pattern overlay */}
          <div className="absolute inset-0 dot-pattern-white pointer-events-none" />
          
          {/* Subtle radial light in background */}
          <div className="absolute top-1/2 left-1/3 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              
              {/* Spotlight Image side */}
              <div className="relative flex justify-center">
                <div className="absolute -inset-2 bg-gradient-to-tr from-[#1687C7] to-brand-accent rounded-[40px] opacity-10 blur-xl pointer-events-none" />
                <img 
                  src={spotlightProduct.images[0]} 
                  alt={spotlightProduct.name}
                  className="rounded-[32px] w-full max-w-lg h-[300px] md:h-[450px] object-cover border-[4px] border-white/10 shadow-heavy hover:scale-[1.02] transition-transform duration-700 cursor-pointer"
                  onClick={() => onNavigate('product-detail', spotlightProduct)}
                />
                <div className="absolute bottom-6 right-6 bg-brand-luxury/90 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full text-xs font-mono font-bold text-white flex items-center gap-1.5 shadow-heavy">
                  <Terminal className="w-3.5 h-3.5 text-brand-accent" />
                  M4 Nano Powered
                </div>
              </div>

              {/* Spotlight Content */}
              <div className="space-y-6 md:space-y-8 text-left">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[10px] font-bold text-white uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5 text-brand-accent" />
                  Engineering Masterpiece
                </div>

                <div>
                  <h3 className="text-xs uppercase font-bold tracking-widest text-brand-muted">{spotlightProduct.brand}</h3>
                  <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-1 mb-4 font-display text-white">
                    {spotlightProduct.name}
                  </h2>
                  <p className="text-base text-gray-300 leading-relaxed font-sans font-light">
                    {spotlightProduct.description}
                  </p>
                </div>

                {/* Specs Grid */}
                <div className="grid grid-cols-2 gap-6 pt-4 border-t border-white/10">
                  {Object.entries(spotlightProduct.specs || {}).slice(0, 4).map(([key, val]) => (
                    <div key={key} className="space-y-1">
                      <div className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">{key}</div>
                      <div className="text-sm font-semibold font-mono text-white">{val}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-4 pt-6">
                  <button
                    id="spotlight-buy-btn"
                    onClick={() => onNavigate('product-detail', spotlightProduct)}
                    className="px-8 py-4 bg-brand-accent text-[#FAFAF8] hover:bg-[#0B5F91] text-sm font-bold rounded-full active:scale-95 transition-all shadow-heavy flex items-center gap-2 cursor-pointer btn-micro icon-micro"
                  >
                    Configure Hardware
                    <ArrowRight className="w-4 h-4 text-white" />
                  </button>
                  <button
                    id="spotlight-quickadd-btn"
                    onClick={() => onAddToCart(spotlightProduct, 1)}
                    className="px-8 py-4 bg-transparent text-white border border-white/10 hover:bg-white/5 text-sm font-bold rounded-full active:scale-95 transition-all"
                  >
                    Quick Reserve — ${spotlightProduct.price}
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* 4. NEW ARRIVALS (Horizontal Swipe Snap Carousel) */}
      <section id="new-arrivals" className="reveal-on-scroll px-5 md:px-8 xl:px-16 max-w-7xl mx-auto position-relative">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 md:mb-12">
          <div className="max-w-xl text-left">
            <div className="text-[11px] font-bold tracking-widest text-[#1687C7] uppercase mb-2">Just Released</div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-brand-primary-text font-display">
              Latest Lab Innovations
            </h2>
            <p className="text-sm text-brand-secondary-text mt-2">
              The vanguard of industrial electronics. Fresh additions direct from custom acoustic and power testing.
            </p>
          </div>

          {/* Nav buttons for carousel (Desktop only) */}
          <div className="hidden sm:flex gap-2">
            <button
              onClick={handlePrevArrivals}
              className="w-11 h-11 rounded-full border border-black/5 bg-white hover:bg-[#FAFAF8] text-brand-primary-text flex items-center justify-center active:scale-95 transition-all shadow-sm"
              aria-label="Previous arrivals"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNextArrivals}
              className="w-11 h-11 rounded-full border border-black/5 bg-white hover:bg-[#FAFAF8] text-brand-primary-text flex items-center justify-center active:scale-95 transition-all shadow-sm"
              aria-label="Next arrivals"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Swipe Snap Container */}
        <div 
          className="flex overflow-x-auto gap-6 pb-6 no-scrollbar scroll-snap-x scroll-smooth"
          style={{ scrollbarWidth: 'none' }}
        >
          {newArrivals.map((prod, idx) => (
            <div
              key={prod.id}
              className="flex-none w-[280px] sm:w-[320px] md:w-[350px] scroll-snap-align-start bento-card p-4 group"
            >
              <div 
                className="relative h-60 md:h-64 rounded-brand-lg overflow-hidden bg-[#FAFAF8] cursor-pointer"
                onClick={() => onNavigate('product-detail', prod)}
              >
                <img 
                  src={prod.images[0]} 
                  alt={prod.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                
                {prod.tag && (
                  <span className="absolute top-3 left-3 bg-brand-luxury text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm z-10">
                    {prod.tag}
                  </span>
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

              {/* Text details */}
              <div className="pt-4 px-1 space-y-2">
                <div className="flex justify-between items-baseline">
                  <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">{prod.brand}</span>
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-brand-warning fill-brand-warning" />
                    <span className="text-xs font-semibold text-brand-primary-text">{prod.rating}</span>
                  </div>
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
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. BEST SELLERS (Premium Product Grid) */}
      <section id="best-sellers" className="reveal-on-scroll px-5 md:px-8 xl:px-16 max-w-7xl mx-auto">
        <div className="text-center md:text-left max-w-xl mb-10 md:mb-16">
          <div className="text-[11px] font-bold tracking-widest text-[#1687C7] uppercase mb-2">Consumer Favorites</div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-brand-primary-text font-display">
            The Best Sellers
          </h2>
          <p className="text-sm text-brand-secondary-text mt-2">
            Engineered standards tested, proven, and loved by our global creative and developer community.
          </p>
        </div>

        {/* 4-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((prod) => (
            <div
              key={prod.id}
              className="bento-card p-4 group flex flex-col justify-between"
            >
              <div>
                <div 
                  className="relative h-48 md:h-52 rounded-brand-lg overflow-hidden bg-[#FAFAF8] cursor-pointer"
                  onClick={() => onNavigate('product-detail', prod)}
                >
                  <img 
                    src={prod.images[0]} 
                    alt={prod.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  {prod.tag && (
                    <span className="absolute top-2.5 left-2.5 bg-brand-soft border border-black/5 text-brand-primary-text text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full z-10 shadow-sm">
                      {prod.tag}
                    </span>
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

                <div className="pt-4 space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-bold text-brand-muted uppercase tracking-wider">
                    <span>{prod.brand}</span>
                    <div className="flex items-center gap-0.5">
                      <Star className="w-3.5 h-3.5 text-brand-warning fill-brand-warning" />
                      <span className="text-brand-primary-text font-bold text-xs">{prod.rating}</span>
                    </div>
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
                <span className="text-base font-bold font-mono text-brand-primary-text">
                  ${prod.price}
                </span>

                <button
                  onClick={() => onAddToCart(prod, 1)}
                  className="h-9 px-3.5 rounded-full bg-brand-luxury text-white hover:bg-black/90 text-xs font-semibold active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Quick Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. DEAL / TRADE-IN BANNER (High-Contrast Full-Width) */}
      <section id="trade-in-banner" className="px-5 md:px-8 xl:px-16 max-w-7xl mx-auto hover:grayscale-3 pointer-events-auto">
        <div className="relative bento-card border-none bg-brand-luxury text-white p-8 md:p-14 xl:p-16 overflow-hidden shadow-heavy">
          {/* White Dot Pattern overlay */}
          <div className="absolute inset-0 dot-pattern-white pointer-events-none" />
          
          {/* Subtle colored glow circles */}
          <div className="absolute top-0 right-0 w-[400px] h-[300px] bg-brand-accent/15 rounded-full blur-[90px] pointer-events-none" />
          <div className="absolute -bottom-10 left-10 w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-1 bg-white/10 border border-white/10 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-brand-accent">
                Sustainability & Saving
              </div>
              
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight font-display text-white leading-tight">
                Upgrade to the future.<br />
                Save your wallet & the planet.
              </h2>
              
              <p className="text-sm md:text-base text-gray-300 leading-relaxed font-sans font-light max-w-xl">
                Trade in your old smartphone, laptop, or legacy tablet. Get valuation credit immediately toward your and premium brand upgrade. Compliments of TechHead Recycle Program.
              </p>

              <div className="pt-2">
                <button
                  id="trade-in-cta-btn"
                  onClick={() => onNavigate('repairs')} // Leverage form routing or similar view
                  className="px-8 py-4 bg-brand-accent text-brand-primary-text hover:bg-brand-accent/90 text-sm font-bold rounded-full cursor-pointer active:scale-95 transition-all shadow-heavy flex items-center gap-2"
                >
                  Start Trade-In Estimate
                  <ArrowRight className="w-4 h-4 text-brand-primary-text" />
                </button>
              </div>
            </div>

            {/* Right Images */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative h-60 w-full max-w-xs flex items-center justify-center">
                {/* Visual alignment of two overlapping devices in grayscale high contrast */}
                <img 
                  src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=400&auto=format&fit=crop" 
                  alt="Phone Upgrade visual"
                  className="absolute w-44 rounded-brand-lg -rotate-[15deg] translate-x-[-30px] border-[4px] border-white/10 shadow-heavy z-10 filter brightness-90 animate-pulse.slow"
                />
                <img 
                  src="https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=400&auto=format&fit=crop" 
                  alt="Tablet Upgrade visual"
                  className="absolute w-48 rounded-brand-lg rotate-[8deg] translate-x-[40px] translate-y-2 border-[4px] border-white/10 shadow-heavy z-0 filter brightness-75"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PRODUCT STORYTELLING SECTION (Apple-styled, Alternating Grid) */}
      <section id="storytelling-section" className="px-5 md:px-8 xl:px-16 max-w-7xl mx-auto space-y-16 md:space-y-24">
        
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="text-[11px] font-bold tracking-widest text-[#4F46E5] uppercase mb-2">Our Craft Philosophy</div>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-brand-primary-text font-display leading-[1.12]">
            Hardware Designed Without Boundaries
          </h2>
          <p className="text-sm text-brand-secondary-text mt-3 text-center">
            Every millimeter is custom-engineered to optimize performance, ergonomics, and daily pleasure of usage.
          </p>
        </div>

        {/* Story Part 1: Performance for Creators (Image Left, Text Right) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="md:col-span-6 order-1 md:order-1">
            <img 
              src="https://images.unsplash.com/photo-1531297484001-80022131f5a1?q=80&w=600&auto=format&fit=crop" 
              alt="Performance testing" 
              className="rounded-[32px] w-full h-[320px] md:h-[400px] object-cover shadow-premium border border-white"
            />
          </div>
          <div className="md:col-span-6 text-left order-2 md:order-2 space-y-4">
            <span className="text-xs font-bold text-brand-electric bg-brand-soft border border-black/5 px-3 py-1 rounded-full uppercase tracking-wider">Unthrottled Power</span>
            <h3 className="text-2xl md:text-3.5xl font-extrabold tracking-tight font-display text-brand-primary-text">
              Performance for professional creators.
            </h3>
            <p className="text-sm md:text-base text-brand-secondary-text leading-relaxed font-sans">
              Unlike typical laptops that dial down speeds when temperatures rise, TechHead electronics prioritize continuous power. Custom active-cooling loops and large unified memory buffers ensure heavy workloads compile, render, or export silently without stutter.
            </p>
            <ul className="space-y-2.5 pt-2 text-sm text-brand-primary-text font-semibold">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-brand-accent" /> Active copper dual vapor loop controls</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-brand-accent" /> Sustainable unified memory configurations</li>
            </ul>
          </div>
        </div>

        {/* Story Part 2: Acoustic Bliss (Text Left, Image Right) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="md:col-span-6 order-2 md:order-1 text-left space-y-4">
            <span className="text-xs font-bold text-[#8BC34A] bg-brand-soft border border-black/5 px-3 py-1 rounded-full uppercase tracking-wider">Pure Listening</span>
            <h3 className="text-2xl md:text-3.5xl font-extrabold tracking-tight font-display text-brand-primary-text">
              Audio that encircles you.
            </h3>
            <p className="text-sm md:text-base text-brand-secondary-text leading-relaxed font-sans">
              Our acoustic products rely on beryllium transducers built to reproduce high-resolution frequencies with zero structural distortions. Complete with 3D Spatial Audio, sound stays tethered to the environment, wrapping you in rich studio-grade acoustic depth.
            </p>
            <ul className="space-y-2.5 pt-2 text-sm text-brand-primary-text font-semibold">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-brand-accent" /> 40mm beryllium high-speed armatures</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-brand-accent" /> Adaptive hybrid multi-grid cancel isolation</li>
            </ul>
          </div>
          <div className="md:col-span-6 order-1 md:order-2">
            <img 
              src="https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=600&auto=format&fit=crop" 
              alt="Acoustic chambers" 
              className="rounded-[32px] w-full h-[320px] md:h-[400px] object-cover shadow-premium border border-white"
            />
          </div>
        </div>

        {/* Story Part 3: Everyday Smart Living (Image Left, Text Right) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="md:col-span-6 order-1">
            <img 
              src="https://images.unsplash.com/photo-1543512214-318c7553f230?q=80&w=600&auto=format&fit=crop" 
              alt="Smart home dock" 
              className="rounded-[32px] w-full h-[320px] md:h-[400px] object-cover shadow-premium border border-white"
            />
          </div>
          <div className="md:col-span-6 text-left order-2 space-y-4">
            <span className="text-xs font-bold text-[#FFB020] bg-brand-soft border border-black/5 px-3 py-1 rounded-full uppercase tracking-wider">Matter Companion</span>
            <h3 className="text-2xl md:text-3.5xl font-extrabold tracking-tight font-display text-brand-primary-text">
              Smart ecosystems for modern life.
            </h3>
            <p className="text-sm md:text-base text-brand-secondary-text leading-relaxed font-sans">
              Tethered with open standards like Matter and Zigbee, our ambient home controllers unite your temperature grids, smart lighting modules, and custom security sensors under one beautiful walnut smart interface that functions offline.
            </p>
            <ul className="space-y-2.5 pt-2 text-sm text-brand-primary-text font-semibold">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-brand-accent" /> Organic natural wood materials build</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-brand-accent" /> 100% offline local privacy processing</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 8. WHY SHOP WITH TECHHEAD (Glass trust cards) */}
      <section id="why-shop-section" className="px-5 md:px-8 xl:px-16 max-w-7xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-10 md:mb-16">
          <div className="text-[11px] font-bold tracking-widest text-[#8BC34A] uppercase mb-2">Our Guarantees</div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-brand-primary-text font-display">
            The TechHead Promise
          </h2>
          <p className="text-sm text-brand-secondary-text mt-2">
            Why professional creators, developers, and local studios select us for hardware supply and services.
          </p>
        </div>

        {/* 6 glass cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          
          <div className="glass-panel p-8 rounded-[28px] border border-white/60 shadow-premium text-left space-y-4 hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 rounded-2xl bg-brand-accent/10 border border-brand-accent/20 flex items-center justify-center text-brand-primary-text">
              <ShieldCheck className="w-6 h-6 text-brand-luxury" />
            </div>
            <h3 className="text-lg font-bold text-brand-primary-text font-display">100% Genuine Products</h3>
            <p className="text-xs text-brand-secondary-text leading-relaxed font-sans">
              We source directly from leading architectural chip labs and brand manufacturers. Every box is certified 100% authentic with factory cryptographic seals.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-[28px] border border-white/60 shadow-premium text-left space-y-4 hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 rounded-2xl bg-[#4F46E5]/10 border border-[#4F46E5]/20 flex items-center justify-center text-brand-primary-text">
              <Truck className="w-6 h-6 text-[#4F46E5]" />
            </div>
            <h3 className="text-lg font-bold text-brand-primary-text font-display">Fast Dispatch Delivery</h3>
            <p className="text-xs text-brand-secondary-text leading-relaxed font-sans">
              Expedited priority dispatch with carbon-neutral transit services. Your items arrive securely in luxury temperature-stabilized corrugated safety hulls.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-[28px] border border-white/60 shadow-premium text-left space-y-4 hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 rounded-2xl bg-[#3DDC84]/10 border border-[#3DDC84]/20 flex items-center justify-center text-brand-primary-text">
              <Headset className="w-6 h-6 text-[#3DDC84]" />
            </div>
            <h3 className="text-lg font-bold text-brand-primary-text font-display">Premium Expert Advice</h3>
            <p className="text-xs text-brand-secondary-text leading-relaxed font-sans">
              Chat directly with electrical hardware engineers, not text bots. We assist in customizing storage profiles, visual monitors, and memory channels.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-[28px] border border-white/60 shadow-premium text-left space-y-4 hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 rounded-2xl bg-[#FFB020]/10 border border-[#FFB020]/20 flex items-center justify-center text-[#FFB020]">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-brand-primary-text font-display">Local Repair Specialists</h3>
            <p className="text-xs text-brand-secondary-text leading-relaxed font-sans">
              Our engineering workshops operate advanced physical repair stations locally. Fix screens, restore power circuits, or service liquid damage in record time.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-[28px] border border-white/60 shadow-premium text-left space-y-4 hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 rounded-2xl bg-red-100 border border-red-200 flex items-center justify-center text-[#FF5C5C]">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-brand-primary-text font-display">Warranty Coverage</h3>
            <p className="text-xs text-brand-secondary-text leading-relaxed font-sans">
              Every curated hardware asset is pre-packed with our bespoke 24-month TechHead Care protection. We repair or replace faulty memory or screens.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-[28px] border border-white/60 shadow-premium text-left space-y-4 hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 border border-teal-200 flex items-center justify-center text-teal-600">
              <Star className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-brand-primary-text font-display">Secure Transaction Shield</h3>
            <p className="text-xs text-brand-secondary-text leading-relaxed font-sans">
              Encrypted, decentralized payment gateways isolate transaction metadata. We support secure credentials and zero-knowledge card verification.
            </p>
          </div>

        </div>
      </section>

      {/* 9. BRAND SHOWCASE (Clean animated logo wall) */}
      <section id="brand-showcase" className="py-8 bg-brand-soft border-y border-black/[0.04]">
        <div className="max-w-7xl mx-auto px-5 overflow-hidden">
          <div className="flex flex-col md:flex-row items-center gap-6 md:gap-12 justify-center">
            <span className="text-xs font-bold tracking-widest text-brand-muted uppercase shrink-0">
              AUTHORIZED DISTRIBUTOR
            </span>
            <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 grayscale opacity-65 group">
              {BRANDS.map((b) => (
                <span 
                  key={b} 
                  className="font-display font-bold text-lg md:text-xl tracking-tight text-neutral-800 hover:text-brand-electric duration-200"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. CUSTOMER REVIEWS (Testimonial Carousel) */}
      <section id="customer-reviews" className="px-5 md:px-8 xl:px-16 max-w-7xl mx-auto">
        <div className="relative bento-card bg-white p-8 md:p-14 text-left overflow-hidden">
          {/* Bento Dot Pattern Background */}
          <div className="absolute inset-0 dot-pattern pointer-events-none" />
          
          <div className="text-[11px] font-bold tracking-widest text-[#4F46E5] uppercase mb-2 relative z-10">Verified Testimonials</div>
          
          <div className="relative">
            {/* Quote Icon Background */}
            <div className="absolute top-0 right-0 text-[120px] font-serif leading-none text-[#F5F5F2] select-none -z-0 pointer-events-none">
              “
            </div>

            <div className="max-w-3xl space-y-6 relative z-10">
              <div className="flex items-center gap-1">
                {[...Array(REVIEWS[reviewIndex].rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-brand-warning fill-brand-warning text-lg" />
                ))}
              </div>

              <blockquote className="text-lg md:text-2xl text-brand-primary-text leading-relaxed font-sans font-medium">
                "{REVIEWS[reviewIndex].text}"
              </blockquote>

              <div className="flex items-center gap-4 pt-4 border-t border-black/5">
                <img 
                  src={REVIEWS[reviewIndex].avatar} 
                  alt={REVIEWS[reviewIndex].userName} 
                  className="w-12 h-12 rounded-full object-cover border border-black/5"
                />
                <div>
                  <h4 className="text-base font-bold text-brand-primary-text font-display">
                    {REVIEWS[reviewIndex].userName}
                  </h4>
                  <span className="text-xs text-brand-secondary-text">
                    Verified Buyer • Sourced <span className="font-semibold text-brand-primary-text">{REVIEWS[reviewIndex].productName}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Nav Arrows */}
            <div className="flex justify-end gap-3 mt-6 relative z-10 md:-translate-y-4">
              <button 
                onClick={handlePrevReview}
                className="w-10 h-10 rounded-full border border-black/5 bg-[#FAFAF8] hover:bg-white flex items-center justify-center active:scale-90 transition-all text-brand-primary-text"
                aria-label="Previous review"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={handleNextReview}
                className="w-10 h-10 rounded-full border border-black/5 bg-[#FAFAF8] hover:bg-white flex items-center justify-center active:scale-90 transition-all text-brand-primary-text"
                aria-label="Next review"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 11. TECHHEAD SERVICES (Repair secondary focus block) */}
      <section id="techhead-services" className="px-5 md:px-8 xl:px-16 max-w-7xl mx-auto">
        <div className="text-center md:text-left max-w-xl mb-10">
          <div className="text-[11px] font-bold tracking-widest text-[#FF5C5C] uppercase mb-2">Technical Operations</div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-brand-primary-text font-display">
            Support & Specialist Services
          </h2>
          <p className="text-sm text-brand-secondary-text mt-2">
            Beyond elite sales, we preserve and restore. Connect with engineering specialists to maintain setup integrity.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          
          <div className="bg-brand-card hover:bg-brand-secondary border border-black/5 p-6 rounded-brand-lg text-left shadow-sm hover:shadow-premium transition-all duration-300">
            <Smartphone className="w-7 h-7 text-[#FF5C5C] mb-4" />
            <h3 className="text-lg font-bold text-brand-primary-text font-display">Device Repairs</h3>
            <p className="text-xs text-brand-secondary-text leading-relaxed mt-2">
              Surgically replace glass displays, restore oxidized motherboard pathways, active lithium batteries or microswitches.
            </p>
            <button 
              onClick={() => onNavigate('repairs')}
              className="mt-4 text-xs font-bold text-brand-electric hover:underline inline-flex items-center gap-1"
            >
              Book Physical Diagnostic <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-brand-card hover:bg-brand-secondary border border-black/5 p-6 rounded-brand-lg text-left shadow-sm hover:shadow-premium transition-all duration-300">
            <Compass className="w-7 h-7 text-indigo-500 mb-4" />
            <h3 className="text-lg font-bold text-brand-primary-text font-display">Domestic Engineering Visits</h3>
            <p className="text-xs text-brand-secondary-text leading-relaxed mt-2">
              Our direct mobile team travels to your local studio or residence to align acoustic structures, mesh wifi arrays, or configure workstation rigs.
            </p>
            <button 
              onClick={() => onNavigate('tracking')} // Links to track or contact
              className="mt-4 text-xs font-bold text-brand-electric hover:underline inline-flex items-center gap-1"
            >
              Check Local Availability <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-brand-card hover:bg-brand-secondary border border-black/5 p-6 rounded-brand-lg text-left shadow-sm hover:shadow-premium transition-all duration-300">
            <Laptop className="w-7 h-7 text-emerald-500 mb-4" />
            <h3 className="text-lg font-bold text-brand-primary-text font-display">Business IT Deployments</h3>
            <p className="text-xs text-brand-secondary-text leading-relaxed mt-2">
              Scale storage servers, secure client metadata pipelines, and set up multi-user workflows.
            </p>
            <button 
              onClick={() => onNavigate('support')}
              className="mt-4 text-xs font-bold text-brand-electric hover:underline inline-flex items-center gap-1"
            >
              Enterprise Consultation <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </section>

      {/* 12. LATEST TECH INSIGHTS (SEO authority blog layout) */}
      <section id="tech-insights" className="px-5 md:px-8 xl:px-16 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10">
          <div className="max-w-xl text-left">
            <div className="text-[11px] font-bold tracking-widest text-brand-electric uppercase mb-2">Editorial Hub</div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-brand-primary-text font-display">
              Latest Insights from our Laboratories
            </h2>
          </div>
          <button 
            onClick={() => onNavigate('catalog')}
            className="mt-3 sm:mt-0 text-sm font-bold text-brand-primary-text hover:text-brand-electric transition-colors flex items-center gap-1 underline underline-offset-4"
          >
            Explore Tech Catalog <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Blog Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TECH_INSIGHTS.map((article) => (
            <div 
              key={article.id} 
              className="bg-brand-card border border-neutral-100 rounded-[24px] overflow-hidden shadow-sm hover:shadow-premium duration-300 group flex flex-col justify-between"
            >
              <div 
                className="relative h-44 overflow-hidden bg-[#FAFAF8] cursor-pointer"
                onClick={() => onNavigate('support')} // Link blog context to support info/FAQs
              >
                <img 
                  src={article.image} 
                  alt={article.title} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm border border-black/5 text-brand-primary-text font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm">
                  {article.category}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between text-left space-y-2">
                <div>
                  <div className="flex gap-2 text-[10px] text-brand-muted font-bold font-mono">
                    <span>{article.date}</span>
                    <span>•</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3 
                    className="text-sm font-bold text-brand-primary-text mt-1 group-hover:text-brand-electric duration-200 line-clamp-2"
                    onClick={() => onNavigate('support')}
                  >
                    {article.title}
                  </h3>
                  <p className="text-xs text-brand-secondary-text mt-1 line-clamp-3 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>

                <div className="pt-2 border-t border-black/5 mt-3 flex justify-between items-center">
                  <span className="text-[10px] text-brand-muted font-bold uppercase tracking-wider">BY TECHHEAD LABS</span>
                  <ArrowUpRight className="w-4 h-4 text-brand-muted group-hover:text-brand-electric duration-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 13. NEWSLETTER SECTION ("Stay ahead of the curve") */}
      <section id="newsletter-section" className="px-5 md:px-8 xl:px-16 max-w-7xl mx-auto">
        <div className="relative rounded-[32px] bg-[#EEEEEB] border border-white/60 p-8 md:p-12 xl:p-16 shadow-premium overflow-hidden text-center">
          {/* Ambient circles */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-brand-accent/15 rounded-full blur-[100px] pointer-events-none" />
          
          <div className="max-w-xl mx-auto space-y-6 relative z-10">
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mx-auto text-brand-electric shadow-sm">
              <Mail className="w-5 h-5 text-brand-luxury" />
            </div>

            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-brand-primary-text font-display">
              Stay Ahead of the Curve.
            </h2>
            <p className="text-sm text-brand-secondary-text max-w-md mx-auto">
              Get premium early access to dynamic hardware beta lists, direct repair voucher releases, and specialist tech deepdives.
            </p>

            {/* Email Form */}
            {emailSubscribed ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/85 text-brand-primary-text px-4 py-3 rounded-full border border-brand-accent/20 text-xs font-bold font-display"
              >
                🎉 Submission successful. You are registered to receive Laboratory Insights.
              </motion.div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto pt-2">
                <input 
                  type="email" 
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Your professional email" 
                  required
                  className="flex-1 bg-white border border-black/10 px-6 py-4 rounded-full text-xs text-brand-primary-text placeholder-brand-muted focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary shadow-sm"
                />
                <button 
                  type="submit"
                  className="px-6 py-4 bg-brand-luxury text-white hover:bg-black/95 text-xs font-bold rounded-full cursor-pointer active:scale-95 transition-all shadow-md inline-flex items-center justify-center gap-1"
                >
                  Subscribe List
                </button>
              </form>
            )}
            
            <div className="text-[10px] text-brand-muted font-semibold tracking-wider uppercase pt-2">
              ZERO SPAM SECURITY PROTECTION FOR CLIENT METADATA
            </div>
          </div>
        </div>
      </section>

      {/* 14. LUXURY FOOTER (Sitemap + details) */}
      <footer id="visual-footer" className="bg-brand-card rounded-t-[36px] border-t border-black/5 pt-16 pb-12 mt-16 px-5 md:px-8 xl:px-16 max-w-7xl mx-auto text-left">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-black/5">
          
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-3">
              <span className="font-display font-extrabold text-2xl tracking-normal text-brand-luxury">
                TechHead<span className="text-brand-accent">.</span>
              </span>
              <p className="text-xs text-brand-secondary-text leading-relaxed max-w-sm">
                Premium architectural electronics curated for creators, developers, designers, and home studios. Serving clients with absolute hardware integrity since 2018.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-brand-primary-text">
                <MapPin className="w-3.5 h-3.5 text-brand-muted" />
                <span>100 Electronics Ave, Suite 300, TechCity</span>
              </div>
              <div className="flex items-center gap-2 text-brand-primary-text">
                <Phone className="w-3.5 h-3.5 text-brand-muted" />
                <span>+1 (800) 555-TECH (8324)</span>
              </div>
              <div className="flex items-center gap-2 text-brand-primary-text">
                <Mail className="w-3.5 h-3.5 text-brand-muted" />
                <span>care@techheadelectronics.com</span>
              </div>
            </div>

            {/* Badges / payment logos */}
            <div className="flex gap-2">
              <span className="px-2.5 py-1 text-[9px] font-bold tracking-widest text-[#5F6368] border border-black/10 rounded">SECURE</span>
              <span className="px-2.5 py-1 text-[9px] font-bold tracking-widest text-[#5F6368] border border-black/10 rounded">EMV-3DS</span>
              <span className="px-2.5 py-1 text-[9px] font-bold tracking-widest text-[#5F6368] border border-black/10 rounded">APPLE PAY</span>
              <span className="px-2.5 py-1 text-[9px] font-bold tracking-widest text-[#5F6368] border border-black/10 rounded">STRIPE</span>
            </div>
          </div>

          {/* Shop Columns */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-primary-text mb-4">Shop Products</h4>
            <ul className="space-y-2.5 text-xs text-brand-secondary-text">
              <li><button onClick={() => onNavigate('catalog')} className="hover:text-brand-electric">Smartphones</button></li>
              <li><button onClick={() => onNavigate('catalog')} className="hover:text-brand-electric">Premium Notebooks</button></li>
              <li><button onClick={() => onNavigate('catalog')} className="hover:text-brand-electric">Acoustic Audio Max</button></li>
              <li><button onClick={() => onNavigate('catalog')} className="hover:text-brand-electric">Handheld Game Decks</button></li>
              <li><button onClick={() => onNavigate('catalog')} className="hover:text-brand-electric">Chargers & Accessories</button></li>
              <li><button onClick={() => onNavigate('catalog')} className="hover:text-brand-electric">Specials & Trade-Ins</button></li>
            </ul>
          </div>

          {/* Technical Services */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-primary-text mb-4">Technical Services</h4>
            <ul className="space-y-2.5 text-xs text-brand-secondary-text">
              <li><button onClick={() => onNavigate('repairs')} className="hover:text-brand-electric">Display Replacement</button></li>
              <li><button onClick={() => onNavigate('repairs')} className="hover:text-brand-electric">Motherboard Diagnostic</button></li>
              <li><button onClick={() => onNavigate('repairs')} className="hover:text-brand-electric">Lithium Battery Service</button></li>
              <li><button onClick={() => onNavigate('repairs')} className="hover:text-brand-electric">Smart Matter Align</button></li>
              <li><button onClick={() => onNavigate('status')} className="hover:text-brand-electric">Service Pricing Table</button></li>
              <li><button onClick={() => onNavigate('repairs')} className="hover:text-brand-electric">In-Home Consultation</button></li>
            </ul>
          </div>

          {/* Corporate Support */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-primary-text mb-4">Support & Company</h4>
            <ul className="space-y-2.5 text-xs text-brand-secondary-text">
              <li><button onClick={() => onNavigate('support')} className="hover:text-brand-electric">Frequently Asked FAQs</button></li>
              <li><button onClick={() => onNavigate('tracking')} className="hover:text-brand-electric">Track Active Shipment</button></li>
              <li><button onClick={() => onNavigate('support')} className="hover:text-brand-electric">Talk with Lab Engineer</button></li>
              <li><button onClick={() => onNavigate('support')} className="hover:text-brand-electric">Sponsorship & Creator program</button></li>
              <li><button onClick={() => onNavigate('admin')} className="hover:text-brand-electric text-stone-900 font-bold">Admin Management Panel</button></li>
            </ul>
          </div>

        </div>

        {/* Closing details */}
        <div className="flex flex-col sm:flex-row justify-between items-center pt-8 text-[11px] text-brand-muted font-sans gap-4">
          <div>
            © 2026 TechHead Electronics Inc. All engineered rights reserved.
          </div>
          <div className="flex gap-4">
            <a href="#home-view" className="hover:underline">Privacy Statement</a>
            <span>•</span>
            <a href="#home-view" className="hover:underline">Terms of Hardware Contract</a>
            <span>•</span>
            <a href="#home-view" className="hover:underline">Consumer Security Act</a>
          </div>
        </div>

      </footer>

    </div>
  );
}
