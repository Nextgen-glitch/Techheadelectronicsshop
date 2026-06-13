/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, Truck, ShieldCheck, Mail, MapPin, Box, Check, HelpCircle, 
  ArrowRight, Clock, Sparkles, AlertCircle
} from 'lucide-react';
import { Order } from '../types';

interface OrderTrackingViewProps {
  orders: Order[];
  prefilledOrderId?: string | null;
}

export default function OrderTrackingView({ 
  orders,
  prefilledOrderId = null
}: OrderTrackingViewProps) {
  const [searchVal, setSearchVal] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Prefill when redirected from Checkout confirmation screen!
  useEffect(() => {
    if (prefilledOrderId) {
      setSearchVal(prefilledOrderId);
      const match = orders.find(o => o.id.toLowerCase() === prefilledOrderId.toLowerCase());
      if (match) {
        setSearchedOrder(match);
        setErrorMessage('');
      }
    }
  }, [prefilledOrderId, orders]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchVal.trim().toUpperCase();
    if (!query) return;

    const match = orders.find(o => o.id.toUpperCase() === query || o.id.toUpperCase().includes(query));
    if (match) {
      setSearchedOrder(match);
      setErrorMessage('');
    } else {
      setSearchedOrder(null);
      setErrorMessage(`No shipment or order receipt matched "${query}". Verify code format (e.g. TH-2026-XXXX).`);
    }
  };

  // Simulated live tracking milestones
  const milestones = [
    { label: 'Order Placed & Secured', desc: 'Secure receipt registered under verified crypto shield.', completed: true },
    { label: 'Thermodynamic Diagnostics Approved', desc: 'Hardware components compiled and checked under active load blocks.', completed: true },
    { label: 'Priority Carrier Dispatched', desc: 'Parcel packaged in high-end corrugated safety hull.', completed: searchedOrder ? searchedOrder.status !== 'Order Placed' && searchedOrder.status !== 'Processing' : false },
    { label: 'Out for Local Delivery', desc: 'Parcel resides inside delivery carrier transit corridor.', completed: searchedOrder ? searchedOrder.status === 'Out for Delivery' || searchedOrder.status === 'Delivered' : false },
    { label: 'Delivered Sourced', desc: 'Hand-delivered to client receiver.', completed: searchedOrder ? searchedOrder.status === 'Delivered' : false }
  ];

  return (
    <div id="order-tracking-view" className="max-w-3xl mx-auto px-5 py-10 space-y-8 text-left">
      
      {/* Title */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-luxury text-white text-[10px] font-bold uppercase tracking-wider">
          <Truck className="w-3.5 h-3.5 text-brand-accent animate-pulse" />
          Real-time Logistic Radar
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-brand-primary-text font-display">
          Track Active Shipments
        </h1>
        <p className="text-xs sm:text-sm text-brand-secondary-text leading-relaxed">
          Input your unique delivery receipt or triage invoice code below to monitor live transit maps and dispatch timestamps.
        </p>
      </div>

      {/* Search Input block */}
      <form onSubmit={handleSearch} className="relative bento-card bg-white p-4 flex flex-col sm:flex-row gap-3 overflow-hidden">
        {/* Bento Dot Pattern Background */}
        <div className="absolute inset-0 dot-pattern pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row gap-3 w-full">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-brand-muted" />
            <input 
              type="text" 
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Enter Order Code (e.g. TH-2026-X84A or TH-2026-1142)"
              required
              className="w-full bg-[#FAFAF8] border border-black/10 py-3.5 pl-12 pr-4 rounded-xl text-xs font-mono uppercase text-brand-primary-text placeholder-brand-muted focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3.5 bg-brand-primary-text hover:bg-black/90 text-white text-xs font-bold rounded-xl active:scale-95 transition-all text-center flex items-center justify-center gap-1 cursor-pointer"
          >
            Track Shipment
          </button>
        </div>
      </form>

      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-brand-error font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-brand-error" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* PRE-DRAFTED EXPLANATION OR ACTIVE SHIPMENT TIMELINE DETAIL */}
      {searchedOrder ? (
        <div className="space-y-6">
          {/* Active order info bar */}
          <div className="relative bento-card bg-white p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs overflow-hidden">
            {/* Bento Dot Pattern Background */}
            <div className="absolute inset-0 dot-pattern pointer-events-none" />
            
            <div className="space-y-1 text-left relative z-10">
              <span className="text-brand-muted font-bold uppercase text-[9px]">Parcel Transit Code</span>
              <div className="font-mono text-sm font-bold text-stone-900">{searchedOrder.id}</div>
              <span className="text-brand-electric font-semibold">Carrier: TechHead FastTransit</span>
            </div>

            <div className="space-y-1 text-left">
              <span className="text-brand-muted font-bold uppercase text-[9px]">Sitemaped Destination</span>
              <div className="font-bold text-stone-900 leading-tight">{searchedOrder.shippingAddress.name}</div>
              <span className="text-brand-secondary-text truncate block">{searchedOrder.shippingAddress.address}, {searchedOrder.shippingAddress.city}</span>
            </div>

            <div className="space-y-1 text-left">
              <span className="text-brand-muted font-bold uppercase text-[9px]">Delivery Estimates</span>
              <div className="font-mono text-base font-extrabold text-[#111111]">{searchedOrder.estimatedDelivery}</div>
              <span className="text-brand-success font-semibold flex items-center gap-1 text-[11px]">
                <Clock className="w-3.5 h-3.5" />
                In Transit Route
              </span>
            </div>
          </div>

          {/* CHRONOLOGICAL VISUAL STEP TIMELINE */}
          <div className="relative bento-card bg-white p-6 space-y-6 text-left overflow-hidden">
            {/* Bento Dot Pattern Background */}
            <div className="absolute inset-0 dot-pattern pointer-events-none" />
            
            <h3 className="text-sm font-bold text-brand-primary-text uppercase tracking-wider flex items-center gap-1.5 border-b border-black/[0.04] pb-3 relative z-10">
              <Box className="w-4.5 h-4.5 text-brand-muted animate-pulse" />
              Detailed Shipment Logs
            </h3>

            <div className="space-y-6 relative pl-5 border-l border-neutral-100">
              {milestones.map((st, idx) => (
                <div key={idx} className="relative space-y-1 text-xs">
                  {/* Circle locator bullet */}
                  <div className={`absolute -left-8.5 top-0 w-[26px] h-[26px] rounded-full flex items-center justify-center border-2 ${
                    st.completed 
                      ? 'bg-brand-luxury border-brand-primary text-white' 
                      : 'bg-white border-neutral-200 text-brand-muted'
                  }`}>
                    {st.completed ? <Check className="w-3.5 h-3.5 text-brand-accent" /> : <div className="w-1.5 h-1.5 bg-neutral-350 rounded-full" />}
                  </div>

                  <h4 className={`font-semibold ${st.completed ? 'text-brand-primary-text' : 'text-brand-muted font-normal'}`}>
                    {st.label}
                  </h4>
                  <p className="text-brand-secondary-text leading-released italic">
                    {st.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Quiet support block */}
          <div className="p-4 bg-[#EEEEEB] rounded-2xl flex justify-between items-center text-xs">
            <div className="space-y-0.5">
              <span className="font-bold text-brand-primary-text">Questions regarding shipment parameters?</span>
              <p className="text-brand-secondary-text">Talk directly with our local transport dispatchers to reschedule timing details.</p>
            </div>
            <button className="px-4 py-2 bg-white text-xs font-bold rounded-full shadow-sm text-brand-primary-text hover:bg-neutral-50 active:scale-95">
              Contact Carrier
            </button>
          </div>
        </div>
      ) : (
        /* PREFILL INSTRUCTIONS / EMPTY STATE PROMPT */
        <div className="relative bento-card bg-white p-8 text-center space-y-5 overflow-hidden">
          {/* Bento Dot Pattern Background */}
          <div className="absolute inset-0 dot-pattern pointer-events-none" />
          
          <div className="w-12 h-12 rounded-full bg-stone-50 border border-black/5 flex items-center justify-center text-brand-muted mx-auto shadow-sm relative z-10">
            <MapPin className="w-5 h-5 text-brand-muted" />
          </div>
          <div className="space-y-1.5 text-center">
            <h3 className="text-base font-bold text-brand-primary-text font-display">No Shipment track selected</h3>
            <p className="text-xs text-brand-secondary-text max-w-sm mx-auto leading-relaxed">
              We need a valid unique delivery receipt key to track components. Try registering a buy transaction using our secure distraction-free checkout, or paste a typical code like:
            </p>
          </div>
          <div className="flex gap-2 justify-center max-w-xs mx-auto">
            {orders.length > 0 ? (
              orders.slice(0, 2).map(ord => (
                <button
                  key={ord.id}
                  onClick={() => {
                    setSearchVal(ord.id);
                    setSearchedOrder(ord);
                    setErrorMessage('');
                  }}
                  className="px-3 py-1.5 bg-white hover:bg-neutral-50 text-[10px] font-mono font-bold text-brand-electric border rounded-lg shadow-sm"
                >
                  {ord.id}
                </button>
              ))
            ) : (
              <span className="text-xs font-semibold text-brand-muted italic">Create a test checkout order to track!</span>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
