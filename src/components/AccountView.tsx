/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  User, Box, Wrench, Heart, MapPin, KeyRound, ArrowRight, ShieldCheck, 
  Trash2, ShoppingBag, Eye, Calendar, Clock, Sparkles, AlertCircle, HelpCircle
} from 'lucide-react';
import { Order, RepairBooking, Product } from '../types';

interface AccountViewProps {
  orders: Order[];
  bookings: RepairBooking[];
  wishlist: Product[];
  onRemoveFromWishlist: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onNavigate: (view: string, targetProduct?: Product) => void;
}

export default function AccountView({
  orders,
  bookings,
  wishlist,
  onRemoveFromWishlist,
  onAddToCart,
  onNavigate
}: AccountViewProps) {
  // Tabs: 'orders' | 'repairs' | 'wishlist' | 'addresses' | 'profile'
  const [activeTab, setActiveTab] = useState<'orders' | 'repairs' | 'wishlist' | 'addresses' | 'profile'>('orders');

  // simulated saved addresses list
  const savedAddresses = [
    { id: 'addr-1', name: 'Main Creative Studio', address: '100 Silicon Boulevard, Apt 3A', city: 'San Francisco, CA 94105', phone: '+1 (555) 904-8392', default: true },
    { id: 'addr-2', name: 'Domestic Residence', address: '482 Redwood Pines Parkway', city: 'Sausalito, CA 94965', phone: '+1 (555) 302-1144', default: false },
  ];

  return (
    <div id="account-dashboard-view" className="px-5 md:px-8 xl:px-16 max-w-7xl mx-auto py-10 space-y-8 text-left">
      
      {/* Dashboard Greetings Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-black/10">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#FAFAF8] border border-black/5 flex items-center justify-center text-brand-primary-text shadow-sm overflow-hidden">
            {/* User profile initial avatar or placeholder */}
            <User className="w-7 h-7 text-stone-700" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-brand-electric uppercase tracking-widest leading-none block">Verified member profile</span>
            <h1 className="text-2.5xl font-extrabold text-brand-primary-text font-display mt-1 leading-none">
              Welcome back, techheadelectronics15
            </h1>
            <p className="text-xs text-brand-secondary-text mt-1.5">
              Email: techheadelectronics15@gmail.com • Sourced client since 2026
            </p>
          </div>
        </div>

        {/* Short metrics banner */}
        <div className="flex gap-4">
          <div className="px-5 py-3.5 bg-white border border-black/5 rounded-brand-md text-xs space-y-0.5 shadow-sm text-center">
            <span className="text-[10px] font-bold text-brand-muted uppercase">Orders Placed</span>
            <div className="text-lg font-bold text-brand-primary-text font-mono">{orders.length}</div>
          </div>
          <div className="px-5 py-3.5 bg-white border border-black/5 rounded-brand-md text-xs space-y-0.5 shadow-sm text-center">
            <span className="text-[10px] font-bold text-brand-muted uppercase">Repair Tickets</span>
            <div className="text-lg font-bold text-[#FF5C5C] font-mono">{bookings.length}</div>
          </div>
        </div>
      </div>

      {/* Tab select bar */}
      <div className="flex overflow-x-auto gap-2 border-b border-black/[0.04] pb-2 no-scrollbar">
        {[
          { id: 'orders', label: 'Order History', icon: Box },
          { id: 'repairs', label: 'Specialist Repairs', icon: Wrench },
          { id: 'wishlist', label: 'My Saved Wishlist', icon: Heart },
          { id: 'addresses', label: 'Sitemap Addresses', icon: MapPin },
          { id: 'profile', label: 'Security & Access', icon: KeyRound },
        ].map((tab) => {
          const TabIcon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4.5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                active 
                  ? 'bg-brand-luxury text-white shadow-sm' 
                  : 'bg-[#FAFAF8] text-brand-secondary-text border border-black/5 hover:bg-neutral-100'
              }`}
            >
              <TabIcon className="w-4 h-4 shrink-0" />
              {tab.label}
              {tab.id === 'wishlist' && wishlist.length > 0 && (
                <span className="bg-brand-accent text-brand-primary-text text-[9px] font-mono font-extrabold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: ORDER HISTORY */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {orders.length === 0 ? (
            <div className="bg-[#FAFAF8] border border-dashed border-black/10 rounded-[28px] p-10 text-center max-w-md mx-auto space-y-4">
              <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center text-brand-muted mx-auto">
                <Box className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-brand-primary-text font-display">No registered order transactions</h3>
              <p className="text-xs text-brand-secondary-text leading-relaxed">
                You haven't completed any device checkouts or shipping requests. Explore our premium inventory to test transactions.
              </p>
              <button
                onClick={() => onNavigate('catalog')}
                className="px-5 py-2.5 bg-brand-luxury text-white text-xs font-bold rounded-full cursor-pointer"
              >
                Launch Catalog Directory
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((ord) => (
                <div key={ord.id} className="bg-white border border-black/5 rounded-[24px] p-6 shadow-premium space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-black/[0.04]">
                    <div className="text-xs space-y-1">
                      <span className="text-[10px] uppercase font-bold text-brand-muted">Unique Invoice Code</span>
                      <div className="font-mono font-bold text-[#111111] text-sm flex items-center gap-1.5">
                        {ord.id}
                        <span className="px-2 py-0.5 bg-brand-soft border text-[8px] font-bold rounded uppercase tracking-wider text-brand-muted">
                          {ord.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-xs sm:text-right space-y-1">
                      <span className="text-[10px] uppercase font-bold text-brand-muted">Placed Date</span>
                      <div className="font-semibold text-brand-primary-text">{ord.date}</div>
                    </div>

                    <button
                      onClick={() => onNavigate('tracking')} // Automatically passes context or goes to search
                      className="px-4 py-2 bg-[#FAFAF8] hover:bg-neutral-100 border border-black/10 text-brand-primary-text rounded-full text-xs font-bold flex items-center gap-1 shrink-0 self-start"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Track Route
                    </button>
                  </div>

                  {/* Order Products mini list */}
                  <div className="divide-y divide-black/[0.02] space-y-2.5">
                    {ord.items.map((it, idx) => (
                      <div key={idx} className="flex gap-4 pt-2.5 items-center justify-between text-xs">
                        <img src={it.image} alt={it.name} className="w-10 h-10 object-cover rounded-lg bg-[#FAFAF8] border border-black/5 shrink-0" />
                        <div className="flex-1 min-w-0 text-left">
                          <h4 className="font-bold text-brand-primary-text truncate">{it.name}</h4>
                          <span className="text-[10px] text-brand-muted">Capacity: {it.storage || 'Standard'} • Color: {it.color} • Qty: {it.quantity}</span>
                        </div>
                        <span className="font-mono text-brand-primary-text font-bold">${it.price * it.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-black/[0.04] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs font-semibold">
                    <div className="text-brand-secondary-text font-medium leading-relaxed max-w-sm">
                      Billing Charged: <span className="font-mono font-bold text-stone-900">{ord.paymentMethod}</span><br />
                      Dispatch address: <span className="text-stone-900">{ord.shippingAddress.address}, {ord.shippingAddress.city}</span>
                    </div>

                    <div className="sm:text-right font-sans font-medium text-brand-secondary-text">
                      Subtotal: <span className="font-mono text-stone-900 font-bold">${ord.subtotal}</span> • Tax (8%): <span className="font-mono text-stone-900 font-bold">${ord.tax}</span><br />
                      Total Sourced: <b className="font-mono text-base font-extrabold text-stone-900 block pt-0.5">${ord.total}</b>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: WORKSHOP REPAIRS */}
      {activeTab === 'repairs' && (
        <div className="space-y-6">
          {bookings.length === 0 ? (
            <div className="bg-[#FAFAF8] border border-dashed border-black/10 rounded-[28px] p-10 text-center max-w-md mx-auto space-y-4">
              <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center text-brand-muted mx-auto">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-brand-primary-text font-display">No Active Triage Repair cases</h3>
              <p className="text-xs text-brand-secondary-text leading-relaxed">
                You haven't booked any display alignments or screen replacements with our engineers. If your personal devices are experiencing faults, create an estimate now.
              </p>
              <button
                onClick={() => onNavigate('repairs')}
                className="px-5 py-2.5 bg-[#FF5C5C] text-white text-xs font-bold rounded-full cursor-pointer"
              >
                Configure Diagnostics Estimate
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {bookings.map((rep) => (
                <div key={rep.id} className="bg-white border border-black/5 rounded-[24px] p-6 shadow-premium space-y-4 text-xs">
                  
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-black/[0.04]">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-brand-muted">Engineering Repair case code</span>
                      <div className="font-mono font-bold text-brand-primary-text text-sm flex items-center gap-1.5">
                        {rep.id}
                        <span className="px-2 py-0.5 bg-red-50 border border-red-200 text-red-600 text-[8px] font-bold rounded uppercase tracking-wider">
                          {rep.status}
                        </span>
                      </div>
                    </div>

                    <div className="sm:text-right space-y-1">
                      <span className="text-[10px] uppercase font-bold text-brand-muted">Appointment Details</span>
                      <div className="font-semibold text-brand-primary-text">{rep.date} @ <span className="font-mono">{rep.time}</span></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                    <div className="space-y-1">
                      <div className="text-[10px] uppercase text-brand-muted font-bold font-sans">Faulty Device & Model</div>
                      <div className="font-bold text-brand-primary-text text-sm leading-tight font-display">{rep.brandModel}</div>
                      <span className="inline-block text-[9px] bg-brand-soft border border-black/10 px-1.5 py-0.2 rounded uppercase font-bold text-brand-secondary-text">{rep.deviceType}</span>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[10px] uppercase text-brand-muted font-bold font-sans">Identified symptoms triage</div>
                      <div className="font-bold text-brand-primary-text text-sm leading-tight font-display">{rep.issue}</div>
                      <p className="text-[10px] text-brand-secondary-text truncate italic">Notes: "{rep.notes || 'No extra symptoms.'}"</p>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[10px] uppercase text-brand-muted font-bold font-sans">Simulated Price Estimate</div>
                      <div className="font-mono font-extrabold text-[#111111] text-base">${rep.priceQuote}</div>
                      <span className="inline-block text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.2 rounded uppercase font-bold leading-none">{rep.serviceMode}</span>
                    </div>
                  </div>

                  {/* repair progress visual timeline */}
                  <div className="pt-4 border-t border-black/[0.04]">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-brand-muted mb-2">
                      <span>Triaged diagnostic</span>
                      <span>Motherboard Alignment</span>
                      <span>Quality check verify</span>
                      <span>Ready for Pickup</span>
                    </div>
                    {/* Visual bar */}
                    <div className="w-full bg-neutral-100 rounded-full h-2 overflow-hidden flex">
                      <div className="bg-[#FF5C5C] h-full" style={{ width: '25%' }} /> {/* Only initial triaged step complete */}
                      <div className="bg-neutral-200 h-full flex-1" />
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: SAVED WISHLIST */}
      {activeTab === 'wishlist' && (
        <div className="space-y-6">
          {wishlist.length === 0 ? (
            <div className="bg-[#FAFAF8] border border-dashed border-black/10 rounded-[28px] p-10 text-center max-w-md mx-auto space-y-4">
              <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center text-brand-muted mx-auto">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-brand-primary-text font-display">Your saved wishlist shelf is clean</h3>
              <p className="text-xs text-brand-secondary-text leading-relaxed">
                Keep track of elite creative workstations or acoustic headsets. Save them direct from dynamic listings to audit pricing shifts.
              </p>
              <button
                onClick={() => onNavigate('catalog')}
                className="px-5 py-2.5 bg-brand-luxury text-white text-xs font-bold rounded-full cursor-pointer"
              >
                Go browse catalog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
              {wishlist.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-white border border-[#EBEBE8] rounded-[24px] p-4 shadow-sm flex flex-col justify-between group h-full"
                >
                  <div>
                    <div className="relative h-44 rounded-xl overflow-hidden bg-[#FAFAF8]">
                      <img src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover group-hover:scale-103 duration-300" />
                      <button
                        onClick={() => onRemoveFromWishlist(prod)}
                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm border border-black/5 flex items-center justify-center text-red-400 hover:bg-white active:scale-90"
                        title="Remove from wishlist"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    </div>

                    <div className="pt-4 space-y-1.5">
                      <span className="text-[9px] font-bold text-brand-muted uppercase tracking-wider">{prod.brand}</span>
                      <h3 
                        onClick={() => onNavigate('product-detail', prod)}
                        className="text-sm font-bold text-brand-primary-text font-display hover:text-brand-electric cursor-pointer duration-200 line-clamp-1"
                      >
                        {prod.name}
                      </h3>
                      <p className="text-[11px] text-brand-secondary-text line-clamp-2 leading-relaxed h-[32px]">
                        {prod.shortDesc}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-black/5 mt-4 text-xs">
                    <span className="font-bold font-mono text-brand-primary-text">${prod.price}</span>
                    <button
                      onClick={() => onAddToCart(prod)}
                      className="px-3.5 py-2 bg-brand-luxury hover:bg-black/90 text-white rounded-full text-[10px] font-semibold active:scale-90 flex items-center gap-1 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Add to basket
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: SITEMAP ADDRESSES */}
      {activeTab === 'addresses' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center pb-2 border-b border-black/[0.04]">
            <h3 className="text-sm font-bold text-brand-primary-text uppercase tracking-wider">Saved Dispatch Logistics hubs</h3>
            <button className="px-4.5 py-2 bg-[#FAFAF8] hover:bg-neutral-100 border border-black/10 text-brand-primary-text rounded-full text-xs font-bold leading-none">
              Add new Hub address
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {savedAddresses.map((addr) => (
              <div key={addr.id} className="bg-white border border-black/5 p-5 rounded-[20px] shadow-sm text-left space-y-3 relative overflow-hidden">
                {addr.default && (
                  <span className="absolute top-4 right-4 bg-brand-luxury text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                    DEFAULT SHIPPING
                  </span>
                )}
                
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-brand-primary-text font-display">{addr.name}</h4>
                  <p className="font-medium text-brand-secondary-text">{addr.address}</p>
                  <p className="font-medium text-brand-secondary-text">{addr.city}</p>
                </div>

                <div className="pt-2 border-t border-neutral-50 flex justify-between items-center text-[10px] font-bold text-brand-muted uppercase tracking-wider font-mono">
                  <span>Phone link: {addr.phone}</span>
                  <div className="flex gap-2.5">
                    <button className="text-brand-electric hover:underline">Modify</button>
                    <span>•</span>
                    <button className="text-brand-error hover:underline">Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: PROFILE SECURITY */}
      {activeTab === 'profile' && (
        <div className="bg-white p-6 md:p-8 rounded-[28px] border border-black/5 shadow-premium max-w-xl text-left space-y-6 text-xs">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-brand-primary-text uppercase tracking-wider font-display">Client security Profile & Access</h3>
            <p className="text-brand-secondary-text">Instructed configurations of credentials, API locks, and private dynamic keys.</p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-brand-muted uppercase">Authorized Identity Node</span>
                <div className="font-mono font-bold text-[#111111] leading-none">TH-CLIENT-NODE-904X</div>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-brand-muted uppercase">Account Shield code</span>
                <div className="font-mono font-bold text-brand-success leading-none">● MULTI-FACTOR ACTIVE</div>
              </div>
            </div>

            <div className="space-y-1.5 border-t border-neutral-100 pt-4 text-brand-secondary-text leading-relaxed">
              <span className="font-bold text-[#111111]">Simulated OAuth Key Isolation:</span> All tokens, checkout parameters, and local physical variables reside entirely within sandboxed client storage elements, conforming to global private client security protocols.
            </div>

            <button className="px-5 py-3 border border-black/10 hover:border-black text-brand-primary-text rounded-full text-xs font-bold w-full text-center active:scale-95 transition-all">
              Rotate Cryptographic Access Keys
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
