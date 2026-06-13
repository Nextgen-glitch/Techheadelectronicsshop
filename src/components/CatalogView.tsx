/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, SlidersHorizontal, Heart, ShoppingBag, X, Check, 
  ArrowUpDown, Star, Grid3X3, Layers, Sparkles, Filter
} from 'lucide-react';
import { Product, ColorSwatch } from '../types';
import { PRODUCTS } from '../data';

interface CatalogViewProps {
  onNavigate: (view: string, targetProduct?: Product) => void;
  onAddToCart: (product: Product) => void;
  onAddToWishlist: (product: Product) => void;
  wishlistIds: string[];
  initialCategory?: string | null;
}

export default function CatalogView({ 
  onNavigate, 
  onAddToCart, 
  onAddToWishlist,
  wishlistIds,
  initialCategory = null
}: CatalogViewProps) {
  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'All');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('All');
  const [selectedRating, setSelectedRating] = useState<string>('All');
  const [selectedCondition, setSelectedCondition] = useState<string>('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Available brands and options
  const brands = useMemo(() => {
    const bSet = new Set(PRODUCTS.map(p => p.brand));
    return ['All', ...Array.from(bSet)];
  }, []);

  const categories = ['All', 'Phones', 'Laptops', 'Gaming', 'Audio', 'Accessories', 'Smart Devices'];

  const conditions = ['All', 'Brand New', 'Factory Refurbished'];

  // Handle clearing all filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedBrand('All');
    setSelectedPriceRange('All');
    setSelectedRating('All');
    setSelectedCondition('All');
    setInStockOnly(false);
    setSortBy('featured');
  };

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    let result = [...PRODUCTS];

    // Search query matching
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.brand.toLowerCase().includes(query) || 
        p.shortDesc.toLowerCase().includes(query)
      );
    }

    // Category Filter
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Brand Filter
    if (selectedBrand !== 'All') {
      result = result.filter(p => p.brand === selectedBrand);
    }

    // Price Filter
    if (selectedPriceRange !== 'All') {
      if (selectedPriceRange === 'under-200') {
        result = result.filter(p => p.price < 200);
      } else if (selectedPriceRange === '200-500') {
        result = result.filter(p => p.price >= 200 && p.price <= 500);
      } else if (selectedPriceRange === '500-1000') {
        result = result.filter(p => p.price >= 500 && p.price <= 1000);
      } else if (selectedPriceRange === 'over-1000') {
        result = result.filter(p => p.price > 1000);
      }
    }

    // Rating Filter
    if (selectedRating !== 'All') {
      const minRating = parseFloat(selectedRating);
      result = result.filter(p => p.rating >= minRating);
    }

    // Condition mock filter (simulate stock tag rules)
    if (selectedCondition !== 'All') {
      if (selectedCondition === 'Brand New') {
        result = result.filter(p => !p.tag?.toLowerCase().includes('refurbished'));
      } else {
        result = result.filter(p => p.price < 300); // Mocking lower tier representing refurbished
      }
    }

    // In Stock Only Filter
    if (inStockOnly) {
      result = result.filter(p => p.stock > 0);
    }

    // Sorting block
    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'newest') {
      result.sort((a, b) => (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0));
    } else {
      // default: featured first
      result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return result;
  }, [
    searchQuery, selectedCategory, selectedBrand, selectedPriceRange, 
    selectedRating, selectedCondition, inStockOnly, sortBy
  ]);

  // Is any filter active?
  const hasActiveFilters = useMemo(() => {
    return selectedCategory !== 'All' || 
           selectedBrand !== 'All' || 
           selectedPriceRange !== 'All' || 
           selectedRating !== 'All' || 
           selectedCondition !== 'All' || 
           inStockOnly || 
           searchQuery !== '';
  }, [selectedCategory, selectedBrand, selectedPriceRange, selectedRating, selectedCondition, inStockOnly, searchQuery]);

  return (
    <div id="catalog-view" className="px-5 md:px-8 xl:px-16 max-w-7xl mx-auto py-10 space-y-8 text-left">
      
      {/* Category Header with Glass Background */}
      <div className="relative bento-card bg-white p-8 md:p-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 overflow-hidden">
        {/* Bento Dot Pattern Background */}
        <div className="absolute inset-0 dot-pattern pointer-events-none" />
        
        <div className="absolute top-0 right-0 w-[300px] h-full bg-brand-accent/5 rounded-full blur-[85px] -z-10" />
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-luxury text-white text-[10px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-brand-accent" />
            Lab Engineered Stock
          </div>
          <h1 className="text-3xl md:text-4.5xl font-extrabold tracking-tight text-brand-primary-text font-display">
            {selectedCategory === 'All' ? 'Complete Tech Directory' : selectedCategory}
          </h1>
          <p className="text-sm text-brand-secondary-text max-w-lg">
            A specialized collection of {filteredProducts.length} certified high-end electrical devices calibrated for precision work, domestic acoustics, and unthrottled compiling speeds.
          </p>
        </div>

        {/* Short stats counter */}
        <div className="bg-white/80 border border-black/5 px-6 py-4 rounded-brand-lg text-xs space-y-1 shadow-sm">
          <div className="text-brand-muted font-bold tracking-wider uppercase">Active Inventory</div>
          <div className="text-2xl font-bold font-mono text-brand-primary-text">{filteredProducts.length} <span className="text-xs font-sans text-brand-muted font-normal">Devices Matching</span></div>
        </div>
      </div>

      {/* Primary Toolbar: Search Bar + Sorting + Mobile Filter trigger */}
      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="relative w-full lg:max-w-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-brand-muted" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products, brands, specific chipsets or audio standards..."
            className="w-full bg-[#FAFAF8] border border-black/10 py-3.5 pl-12 pr-10 rounded-full text-xs text-brand-primary-text placeholder-brand-muted focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary shadow-sm"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-primary-text"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex w-full lg:w-auto justify-between lg:justify-end gap-3">
          {/* Mobile filter button */}
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden flex-1 h-12 rounded-full border border-black/10 bg-white/90 text-brand-primary-text flex items-center justify-center gap-2 text-xs font-bold' font-medium cursor-pointer shadow-sm active:scale-95 transition-all"
          >
            <SlidersHorizontal className="w-4 h-4 text-brand-primary-text" />
            Filters {hasActiveFilters && '(Active)'}
          </button>

          {/* Sort selection dropdown */}
          <div className="relative flex-1 lg:flex-initial">
            <ArrowUpDown className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full lg:w-56 appearance-none bg-white border border-black/10 py-3.5 pl-11 pr-10 rounded-full text-xs font-bold text-brand-primary-text focus:outline-none focus:border-brand-primary shadow-sm cursor-pointer"
            >
              <option value="featured">Sort: Featured Spotlight</option>
              <option value="newest">Sort: Newly Released</option>
              <option value="price-asc">Sort: Price (Low → High)</option>
              <option value="price-desc">Sort: Price (High → Low)</option>
              <option value="rating">Sort: High Customer Rating</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Chips Bar */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 py-1">
          <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">FILTER CRITERIA:</span>
          {selectedCategory !== 'All' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-black/5 text-xs text-brand-primary-text rounded-full shadow-sm">
              Category: {selectedCategory}
              <button onClick={() => setSelectedCategory('All')} className="text-brand-muted hover:text-brand-primary-text"><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedBrand !== 'All' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-black/5 text-xs text-brand-primary-text rounded-full shadow-sm">
              Brand: {selectedBrand}
              <button onClick={() => setSelectedBrand('All')} className="text-brand-muted hover:text-brand-primary-text"><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedPriceRange !== 'All' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-black/5 text-xs text-brand-primary-text rounded-full shadow-sm">
              Price: {selectedPriceRange.replace('-', ' to ')}
              <button onClick={() => setSelectedPriceRange('All')} className="text-brand-muted hover:text-brand-primary-text"><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedRating !== 'All' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-black/5 text-xs text-brand-primary-text rounded-full shadow-sm">
              Rating: {selectedRating}+ Stars
              <button onClick={() => setSelectedRating('All')} className="text-brand-muted hover:text-brand-primary-text"><X className="w-3 h-3" /></button>
            </span>
          )}
          {selectedCondition !== 'All' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-black/5 text-xs text-brand-primary-text rounded-full shadow-sm">
              Condition: {selectedCondition}
              <button onClick={() => setSelectedCondition('All')} className="text-brand-muted hover:text-brand-primary-text"><X className="w-3 h-3" /></button>
            </span>
          )}
          {inStockOnly && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-black/5 text-xs text-brand-primary-text rounded-full shadow-sm">
              In Stock Only
              <button onClick={() => setInStockOnly(false)} className="text-brand-muted hover:text-brand-primary-text"><X className="w-3 h-3" /></button>
            </span>
          )}
          {searchQuery !== '' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-black/5 text-xs text-brand-primary-text rounded-full shadow-sm">
              Term: "{searchQuery}"
              <button onClick={() => setSearchQuery('')} className="text-brand-muted hover:text-brand-primary-text"><X className="w-3 h-3" /></button>
            </span>
          )}
          <button 
            onClick={handleResetFilters}
            className="text-xs font-bold text-brand-electric hover:underline underline-offset-2 ml-1"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Main Layout Grid: Desktop Sidebar Filter (left) + Product Directory Grid (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* Desktop Sidebar Filter (Hidden on tablet/mobile is handled) */}
        <aside className="hidden lg:block lg:col-span-1 bento-card bg-white p-6 space-y-6 sticky top-24 overflow-hidden">
          {/* Bento Dot Pattern Background */}
          <div className="absolute inset-0 dot-pattern pointer-events-none" />
          
          <div className="flex justify-between items-center pb-4 border-b border-black/5 relative z-10">
            <h3 className="text-sm font-bold text-brand-primary-text uppercase tracking-wider flex items-center gap-2">
              <Filter className="w-4 h-4 text-brand-muted" />
              Store Filters
            </h3>
            {hasActiveFilters && (
              <button 
                onClick={handleResetFilters}
                className="text-xs font-bold text-brand-electric hover:underline"
              >
                Reset
              </button>
            )}
          </div>

          {/* Categories */}
          <div className="space-y-2.5 text-left">
            <h4 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider">Device categories</h4>
            <div className="space-y-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`w-full text-left px-3 py-2 text-xs rounded-lg transition-colors flex items-center justify-between ${
                    selectedCategory === cat 
                      ? 'bg-brand-luxury text-white font-bold' 
                      : 'text-brand-secondary-text hover:bg-neutral-50 font-medium'
                  }`}
                >
                  <span>{cat}</span>
                  {selectedCategory === cat && <Check className="w-3 h-3 text-brand-accent" />}
                </button>
              ))}
            </div>
          </div>

          {/* Brands */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider">Authorized Brand</h4>
            <div className="relative">
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full bg-neutral-50 border border-black/10 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-brand-primary-text focus:outline-none"
              >
                <option value="All">All Brands</option>
                {brands.filter(b => b !== 'All').map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider">Price Bounds</h4>
            <div className="space-y-1.5 flex flex-col">
              {[
                { label: 'All prices', value: 'All' },
                { label: 'Under $200', value: 'under-200' },
                { label: '$200 to $500', value: '200-500' },
                { label: '$500 to $1000', value: '500-1000' },
                { label: 'Over $1000', value: 'over-1000' },
              ].map((opt) => (
                <label key={opt.value} className="flex items-center gap-2 cursor-pointer text-xs font-medium text-brand-secondary-text hover:text-brand-primary-text select-none">
                  <input
                    type="radio"
                    name="price-range"
                    checked={selectedPriceRange === opt.value}
                    onChange={() => setSelectedPriceRange(opt.value)}
                    className="accent-brand-primary h-4 w-4 bg-transparent border-gray-300"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Rating */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider">Acoustic & Build Rating</h4>
            <div className="space-y-1.5 flex flex-col">
              {[
                { label: 'All Reviews', value: 'All' },
                { label: '4.8+ Stars Excellent', value: '4.8' },
                { label: '4.5+ Stars Solid', value: '4.5' },
              ].map((opt) => (
                <label key={opt.value} className="flex items-center gap-2 cursor-pointer text-xs font-medium text-brand-secondary-text hover:text-brand-primary-text select-none">
                  <input
                    type="radio"
                    name="rating-select"
                    checked={selectedRating === opt.value}
                    onChange={() => setSelectedRating(opt.value)}
                    className="accent-brand-primary h-4 w-4 bg-transparent border-gray-300"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Condition type */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider">Hardware Condition</h4>
            <div className="space-y-1.5 flex flex-col">
              {conditions.map((cond) => (
                <label key={cond} className="flex items-center gap-2 cursor-pointer text-xs font-medium text-brand-secondary-text hover:text-brand-primary-text select-none">
                  <input
                    type="radio"
                    name="condition"
                    checked={selectedCondition === cond}
                    onChange={() => setSelectedCondition(cond)}
                    className="accent-brand-primary h-4 w-4"
                  />
                  <span>{cond === 'All' ? 'All conditions' : cond}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Stock toggle */}
          <div className="pt-4 border-t border-black/5">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-brand-primary-text select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-brand-primary h-4.5 w-4.5 rounded border-gray-300"
              />
              <span>In-Stock Only</span>
            </label>
          </div>
        </aside>

        {/* Product Grid Area */}
        <section className="col-span-1 lg:col-span-3">
          
          {filteredProducts.length === 0 ? (
            /* EMPTY STATE */
            <div className="bg-white border border-dashed border-black/10 rounded-[32px] p-12 text-center max-w-lg mx-auto my-12 space-y-4">
              <div className="w-14 h-14 bg-brand-soft rounded-full flex items-center justify-center text-brand-muted mx-auto">
                <Search className="w-6 h-6 text-brand-muted" />
              </div>
              <h3 className="text-lg font-bold text-brand-primary-text font-display">No hardware matched filters</h3>
              <p className="text-xs text-brand-secondary-text leading-relaxed">
                We couldn't find any physical electronic devices matching your selected filter parameters. Adjust your price boundaries or clear active queries.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-6 py-3 bg-brand-luxury text-white text-xs font-bold rounded-full hover:bg-black/95 active:scale-95 transition-all inline-block"
              >
                Reset Store Directory
              </button>
            </div>
          ) : (
            /* PRODUCT GRID */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {filteredProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="bento-card p-4 group flex flex-col justify-between"
                >
                  <div>
                    <div 
                      className="relative h-48 rounded-brand-lg overflow-hidden bg-[#FAFAF8] cursor-pointer"
                      onClick={() => onNavigate('product-detail', prod)}
                    >
                      <img 
                        src={prod.images[0]} 
                        alt={prod.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      {prod.tag && (
                        <span className="absolute top-2.5 left-2.5 bg-brand-luxury text-white text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full z-10">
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

                    <div className="pt-4 space-y-1.5 text-left">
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
                      onClick={() => onAddToCart(prod)}
                      className="h-9 px-3.5 rounded-full bg-brand-luxury text-white hover:bg-black/90 text-xs font-semibold active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Add to Card
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Bottom Pagination Info */}
          {filteredProducts.length > 0 && (
            <div className="mt-12 pt-6 border-t border-black/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-brand-muted">
              <span>SHOWING 1 - {filteredProducts.length} OF {filteredProducts.length} CERTIFIED CURATIONS</span>
              <div className="flex gap-1">
                <button disabled className="px-3 py-1.5 rounded-md border border-black/5 bg-gray-100 cursor-not-allowed">First</button>
                <button disabled className="px-3 py-1.5 rounded-md border border-black/5 bg-gray-100 cursor-not-allowed">Previous</button>
                <button className="px-3.5 py-1.5 rounded-md border border-black/5 bg-brand-luxury text-white">1</button>
                <button disabled className="px-3 py-1.5 rounded-md border border-black/5 bg-gray-100 cursor-not-allowed">Next</button>
              </div>
            </div>
          )}

        </section>

      </div>

      {/* -------------------- MOBILE FILTER BOTTOM SHEET -------------------- */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end lg:hidden">
          <div className="w-full bg-white rounded-t-[32px] p-6 max-h-[85vh] overflow-y-auto space-y-6 shadow-heavy text-left">
            <div className="flex justify-between items-center pb-3 border-b border-black/5">
              <h3 className="text-sm font-bold text-brand-primary-text uppercase tracking-wider flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-brand-muted" />
                Configure Directory Filters
              </h3>
              <button 
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-brand-muted active:scale-90 transition-transform"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider">Device categories</h4>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                      selectedCategory === cat 
                        ? 'bg-brand-luxury text-white' 
                        : 'bg-neutral-100 text-brand-secondary-text hover:bg-neutral-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Brands */}
            <div className="space-y-2 text-left">
              <h4 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider font-display">Authorized Brand Selection</h4>
              <div className="flex flex-wrap gap-1.5">
                {brands.map((b) => (
                  <button
                    key={b}
                    onClick={() => setSelectedBrand(b)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                      selectedBrand === b 
                        ? 'bg-brand-luxury text-white' 
                        : 'bg-neutral-100 text-brand-secondary-text'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Ranges */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider">Price Limits</h4>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'All prices', value: 'All' },
                  { label: 'Under $200', value: 'under-200' },
                  { label: '$200 to $500', value: '200-500' },
                  { label: '$500 to $1000', value: '500-1000' },
                  { label: 'Over $1000', value: 'over-1000' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSelectedPriceRange(opt.value)}
                    className={`px-3.5 py-2.5 rounded-xl text-center text-xs font-semibold border ${
                      selectedPriceRange === opt.value 
                        ? 'border-brand-primary bg-brand-luxury text-white' 
                        : 'border-black/5 bg-neutral-50 text-brand-secondary-text'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Stock switch */}
            <div className="flex justify-between items-center py-2.5 border-y border-black/5">
              <span className="text-xs font-bold text-brand-primary-text">Show Only Available Devices (In-Stock)</span>
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-brand-primary h-5 w-5 rounded"
              />
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 pt-2">
              {hasActiveFilters && (
                <button
                  onClick={handleResetFilters}
                  className="flex-1 py-3.5 rounded-full border border-black/10 text-brand-primary-text text-xs font-bold active:scale-95 transition-all text-center"
                >
                  Clear Filters
                </button>
              )}
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-[2] py-3.5 bg-brand-luxury text-white text-xs font-bold rounded-full active:scale-95 transition-all text-center shadow-md"
              >
                Apply Directory Matching
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
