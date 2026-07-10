/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, FormEvent } from 'react';
import { 
  Search, Truck, ShieldCheck, Mail, MapPin, Box, Check, HelpCircle, 
  ArrowRight, Clock, Sparkles, AlertCircle, Wrench, Calendar, 
  DollarSign, RefreshCw, AlertTriangle
} from 'lucide-react';
import { supabase } from '../supabaseClient';

// Parse notes from repair booking helper
const parseNotes = (notesText: string) => {
  const details = {
    name: '',
    email: '',
    phone: '',
    serviceMode: '',
    scheduled: '',
    deliveryDate: ''
  };
  if (!notesText) return details;
  
  const nameMatch = notesText.match(/Name:\s*(.*)/i);
  const emailMatch = notesText.match(/Email:\s*(.*)/i);
  const phoneMatch = notesText.match(/Phone:\s*(.*)/i);
  const serviceMatch = notesText.match(/Service Mode:\s*(.*)/i);
  const scheduledMatch = notesText.match(/Scheduled:\s*(.*)/i);
  const deliveryMatch = notesText.match(/Delivery Date:\s*(.*)/i);

  if (nameMatch) details.name = nameMatch[1].trim();
  if (emailMatch) details.email = emailMatch[1].trim();
  if (phoneMatch) details.phone = phoneMatch[1].trim();
  if (serviceMatch) details.serviceMode = serviceMatch[1].trim();
  if (scheduledMatch) details.scheduled = scheduledMatch[1].trim();
  if (deliveryMatch) details.deliveryDate = deliveryMatch[1].trim();

  return details;
};

interface OrderTrackingViewProps {
  prefilledOrderId?: string | null;
  prefilledEmail?: string | null;
}

export default function OrderTrackingView({ 
  prefilledOrderId = null,
  prefilledEmail = null
}: OrderTrackingViewProps) {
  const [emailVal, setEmailVal] = useState('');
  const [referenceVal, setReferenceVal] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [searchedOrder, setSearchedOrder] = useState<any | null>(null);
  const [searchedRepair, setSearchedRepair] = useState<any | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const parsedNotesObj = searchedRepair ? parseNotes(searchedRepair.notes || '') : null;
  const deliveryDateVal = searchedRepair ? (searchedRepair.delivery_date || parsedNotesObj?.deliveryDate || '') : '';

  // Auto search when redirected with prefilled values
  useEffect(() => {
    if (prefilledOrderId && prefilledEmail) {
      setReferenceVal(prefilledOrderId);
      setEmailVal(prefilledEmail);
      triggerAutoSearch(prefilledOrderId, prefilledEmail);
    }
  }, [prefilledOrderId, prefilledEmail]);

  // Poll for status updates while a result is displayed and not actively querying
  useEffect(() => {
    if (!referenceVal || !emailVal || (!searchedOrder && !searchedRepair) || loading) return;

    const interval = setInterval(() => {
      silentReFetch(referenceVal, emailVal);
    }, 6000);

    return () => clearInterval(interval);
  }, [referenceVal, emailVal, searchedOrder !== null, searchedRepair !== null, loading]);

  const silentReFetch = async (refNum: string, emailStr: string) => {
    if (loading) return;
    try {
      const refInput = refNum.trim().toUpperCase();
      const emailInput = emailStr.trim().toLowerCase();

      if (refInput.startsWith('THE') || refInput.startsWith('ORD')) {
        const { data: orders } = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .eq('order_number', refInput);

        const matched = (orders || []).find(o => {
          const orderEmail = o.shipping_address?.email || '';
          return orderEmail.trim().toLowerCase() === emailInput;
        });

        if (matched) {
          setSearchedOrder(matched);
        }
      } else if (refInput.startsWith('REP')) {
        const { data: repairs } = await supabase
          .from('repair_bookings')
          .select('*')
          .eq('booking_number', refInput);

        const matched = (repairs || []).find(r => {
          const notesText = r.notes || '';
          const emailMatch = notesText.match(/Email:\s*([^\s\n]+)/i);
          const emailFromNotes = emailMatch ? emailMatch[1].trim().toLowerCase() : '';
          return emailFromNotes === emailInput || r.contact_email?.toLowerCase() === emailInput;
        });

        if (matched) {
          setSearchedRepair(matched);
        }
      }
    } catch (err) {
      console.error('Silent background status refresh failed:', err);
    }
  };

  const triggerAutoSearch = async (refNum: string, emailStr: string) => {
    setLoading(true);
    setErrorMessage('');
    setSearchedOrder(null);
    setSearchedRepair(null);

    try {
      const refInput = refNum.trim().toUpperCase();
      const emailInput = emailStr.trim().toLowerCase();

      let orderFound = null;
      let repairFound = null;

      if (refInput.startsWith('THE') || refInput.startsWith('ORD')) {
        // Query orders and nested items
        const { data: orders, error } = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .eq('order_number', refInput);

        if (error) throw error;

        const matched = (orders || []).find(o => {
          const orderEmail = o.shipping_address?.email || '';
          return orderEmail.trim().toLowerCase() === emailInput;
        });

        if (matched) orderFound = matched;
      } else if (refInput.startsWith('REP')) {
        // Query repair bookings
        const { data: repairs, error } = await supabase
          .from('repair_bookings')
          .select('*')
          .eq('booking_number', refInput);

        if (error) throw error;

        const matched = (repairs || []).find(r => {
          const notesText = r.notes || '';
          const emailMatch = notesText.match(/Email:\s*([^\s\n]+)/i);
          const emailFromNotes = emailMatch ? emailMatch[1].trim().toLowerCase() : '';
          return emailFromNotes === emailInput || r.contact_email?.toLowerCase() === emailInput;
        });

        if (matched) repairFound = matched;
      } else {
        // Search both as fallback
        const { data: orders } = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .eq('order_number', refInput);

        const matchedOrder = (orders || []).find(o => {
          const orderEmail = o.shipping_address?.email || '';
          return orderEmail.trim().toLowerCase() === emailInput;
        });

        if (matchedOrder) {
          orderFound = matchedOrder;
        } else {
          const { data: repairs } = await supabase
            .from('repair_bookings')
            .select('*')
            .eq('booking_number', refInput);

          const matchedRepair = (repairs || []).find(r => {
            const notesText = r.notes || '';
            const emailMatch = notesText.match(/Email:\s*([^\s\n]+)/i);
            const emailFromNotes = emailMatch ? emailMatch[1].trim().toLowerCase() : '';
            return emailFromNotes === emailInput || r.contact_email?.toLowerCase() === emailInput;
          });

          if (matchedRepair) repairFound = matchedRepair;
        }
      }

      if (orderFound) {
        setSearchedOrder(orderFound);
        setSearchedRepair(null);
        setErrorMessage('');
      } else if (repairFound) {
        setSearchedRepair(repairFound);
        setSearchedOrder(null);
        setErrorMessage('');
      } else {
        setSearchedOrder(null);
        setSearchedRepair(null);
        setErrorMessage('No order or repair found with that email and number — please check and try again.');
      }
    } catch (err: any) {
      console.error('Error in auto search:', err);
      setSearchedOrder(null);
      setSearchedRepair(null);
      setErrorMessage('An error occurred while tracking. Please check connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const cleanRef = referenceVal.trim();
    const cleanEmail = emailVal.trim();
    if (!cleanEmail || !cleanRef) return;
    triggerAutoSearch(cleanRef, cleanEmail);
  };

  // Milestones for orders
  const getOrderMilestones = (order: any) => {
    const status = (order.fulfillment_status || order.status || 'pending').toLowerCase();
    
    const isPlaced = true;
    const isProcessing = ['processing', 'packed', 'shipped', 'delivered', 'completed'].includes(status);
    const isShipped = ['shipped', 'delivered', 'completed'].includes(status);
    const isDelivered = ['delivered', 'completed'].includes(status);

    return [
      { label: 'Order Placed', desc: 'Your payment was approved and we have logged your order.', completed: isPlaced },
      { label: 'Processing & Packed', desc: 'We verified the item stock and secure-boxed your package.', completed: isProcessing },
      { label: 'Shipped', desc: 'The package was handed to the dispatcher and is in transit.', completed: isShipped },
      { label: 'Delivered', desc: 'The parcel has safely reached your registered physical address.', completed: isDelivered }
    ];
  };

  // Milestones for repairs
  const getRepairMilestones = (repair: any) => {
    const status = (repair.status || 'Pending').toLowerCase();

    const isPending = true;
    const isAccepted = ['accepted', 'in progress', 'done', 'completed'].includes(status);
    const isInProgress = ['in progress', 'done', 'completed'].includes(status);
    const isDone = ['done', 'completed'].includes(status);

    return [
      { label: 'Request Received', desc: 'Your repair request was registered on our service portal.', completed: isPending },
      { label: 'Approved & Scheduled', desc: 'Our technicians approved the booking and scheduled your service.', completed: isAccepted },
      { label: 'In Progress', desc: 'Our repair experts are actively diagnosing or replacing parts on your device.', completed: isInProgress },
      { label: 'Ready for Pickup / Done', desc: 'Repair work is complete! Your device passed QC and is ready.', completed: isDone }
    ];
  };

  return (
    <div id="order-tracking-view" className="max-w-3xl mx-auto px-5 py-10 space-y-8 text-left">
      
      {/* Branded Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-primary text-white text-[10px] font-bold uppercase tracking-wider">
          <Truck className="w-3.5 h-3.5 text-brand-accent animate-pulse" />
          Secure Order Tracking Portal
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-brand-primary-text font-display">
          Track Your Order & Repair
        </h1>
        <p className="text-xs sm:text-sm text-brand-secondary-text leading-relaxed">
          Provide your register email address and unique reference code (ORD-XXXXXX or REP-XXXXXX) below to view live tracking milestones.
        </p>
      </div>

      {/* Two-Field Input Form */}
      <form onSubmit={handleSearch} className="relative bento-card bg-white p-6 rounded-2xl border border-black/5 flex flex-col gap-4 overflow-hidden shadow-sm">
        <div className="absolute inset-0 dot-pattern pointer-events-none" />
        
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-brand-muted" />
              <input 
                type="email" 
                value={emailVal}
                onChange={(e) => setEmailVal(e.target.value)}
                placeholder="e.g. customer@example.com"
                required
                className="w-full bg-[#FAFAF8] border border-black/10 py-3.5 pl-12 pr-4 rounded-xl text-xs text-brand-primary-text placeholder-brand-muted focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Reference Number</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-brand-muted" />
              <input 
                type="text" 
                value={referenceVal}
                onChange={(e) => setReferenceVal(e.target.value)}
                placeholder="e.g. ORD-123456 or REP-123456"
                required
                className="w-full bg-[#FAFAF8] border border-black/10 py-3.5 pl-12 pr-4 rounded-xl text-xs font-mono uppercase text-brand-primary-text placeholder-brand-muted focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
          </div>
        </div>

        <div className="relative z-10 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-8 py-3.5 bg-brand-luxury hover:bg-black text-white text-xs font-bold rounded-full transition-all text-center flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                Querying Server...
              </>
            ) : (
              <>
                <Truck className="w-4 h-4 text-brand-accent" />
                Track Status
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error / No Found message */}
      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-xs text-brand-error font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-brand-error" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* RENDER ORDER DETAILS IF FOUND */}
      {searchedOrder && (
        <div className="space-y-6">
          {/* Summary Banner */}
          <div className="relative bento-card bg-white p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs overflow-hidden rounded-2xl border border-black/5 shadow-sm">
            <div className="absolute inset-0 dot-pattern pointer-events-none" />
            
            <div className="space-y-1 text-left relative z-10">
              <span className="text-brand-muted font-bold uppercase text-[9px]">Order Reference</span>
              <div className="font-mono text-base font-extrabold text-stone-900">{searchedOrder.order_number}</div>
              <span className="text-brand-electric font-bold text-[10px] uppercase">Fulfillment: Courier</span>
            </div>

            <div className="space-y-1 text-left">
              <span className="text-brand-muted font-bold uppercase text-[9px]">Delivery Address</span>
              <div className="font-bold text-stone-900 leading-tight">
                {searchedOrder.shipping_address?.name || 'Customer'}
              </div>
              <span className="text-brand-secondary-text truncate block text-[11px]">
                {searchedOrder.shipping_address?.address}, {searchedOrder.shipping_address?.city}
              </span>
            </div>

            <div className="space-y-1 text-left">
              <span className="text-brand-muted font-bold uppercase text-[9px]">Status</span>
              <div className="font-mono text-base font-extrabold capitalize text-brand-primary">
                {searchedOrder.fulfillment_status || searchedOrder.status || 'Pending'}
              </div>
              <span className="text-brand-success font-semibold flex items-center gap-1 text-[10px] uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5 text-brand-primary" />
                Live update
              </span>
            </div>
          </div>

          {/* Visual Step Timeline */}
          <div className="relative bento-card bg-white p-6 space-y-6 text-left overflow-hidden rounded-2xl border border-black/5 shadow-sm">
            <div className="absolute inset-0 dot-pattern pointer-events-none" />
            
            <h3 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider flex items-center gap-2 border-b border-black/[0.04] pb-3 relative z-10">
              <Box className="w-4 h-4 text-brand-primary animate-pulse" />
              Shipping Updates & Timeline
            </h3>

            {searchedOrder.fulfillment_status === 'cancelled' ? (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-xs text-brand-error flex items-center gap-2 font-bold">
                <AlertTriangle className="w-4 h-4 text-brand-error" />
                This order has been cancelled by administration. Please reach out to customer support.
              </div>
            ) : (
              <div className="space-y-6 relative pl-6 border-l border-neutral-100">
                {getOrderMilestones(searchedOrder).map((st, idx) => (
                  <div key={idx} className="relative space-y-1 text-xs">
                    {/* Circle locator bullet */}
                    <div className={`absolute -left-[37px] top-0 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${
                      st.completed 
                        ? 'bg-brand-primary border-brand-primary text-white' 
                        : 'bg-white border-neutral-200 text-brand-muted'
                    }`}>
                      {st.completed ? <Check className="w-3 h-3 text-white" /> : <div className="w-1.5 h-1.5 bg-neutral-300 rounded-full" />}
                    </div>

                    <h4 className={`font-bold uppercase tracking-wide text-[11px] ${st.completed ? 'text-brand-primary-text font-black' : 'text-brand-muted font-normal'}`}>
                      {st.label}
                    </h4>
                    <p className="text-brand-secondary-text leading-relaxed text-[11px] italic">
                      {st.desc}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Items & Price break down */}
          <div className="relative bento-card bg-white p-6 space-y-4 text-left overflow-hidden rounded-2xl border border-black/5 shadow-sm">
            <div className="absolute inset-0 dot-pattern pointer-events-none" />
            
            <h3 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider border-b border-black/[0.04] pb-3 relative z-10">
              Order Items Summary
            </h3>

            <div className="space-y-2 relative z-10">
              {searchedOrder.order_items && searchedOrder.order_items.length > 0 ? (
                searchedOrder.order_items.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center text-xs py-2 border-b border-neutral-50 last:border-b-0">
                    <div>
                      <span className="font-bold text-stone-900">{item.name}</span>
                      {item.color && <span className="ml-2 text-brand-muted">({item.color})</span>}
                      {item.storage && <span className="ml-1 text-brand-muted">/ {item.storage}</span>}
                    </div>
                    <span className="font-mono text-brand-secondary-text">
                      ${item.price} × {item.quantity} = <b className="text-stone-900 font-bold">${item.price * item.quantity}</b>
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-xs text-brand-secondary-text italic py-2">
                  No line items loaded.
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-black/[0.04] text-xs space-y-1.5 text-right font-mono max-w-xs ml-auto">
              <div className="flex justify-between"><span>Subtotal:</span> <span>${searchedOrder.subtotal?.toFixed(2) || '0.00'}</span></div>
              <div className="flex justify-between"><span>Tax:</span> <span>${searchedOrder.tax?.toFixed(2) || '0.00'}</span></div>
              <div className="flex justify-between border-t border-neutral-100 pt-1.5 font-bold text-stone-950">
                <span>Total Charge:</span> <span>${searchedOrder.total?.toFixed(2) || '0.00'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RENDER REPAIR BOOKING DETAILS IF FOUND */}
      {searchedRepair && (
        <div className="space-y-6">
          {/* Summary Banner */}
          <div className="relative bento-card bg-white p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs overflow-hidden rounded-2xl border border-black/5 shadow-sm">
            <div className="absolute inset-0 dot-pattern pointer-events-none" />
            
            <div className="space-y-1 text-left relative z-10">
              <span className="text-brand-muted font-bold uppercase text-[9px]">Repair Case Reference</span>
              <div className="font-mono text-base font-extrabold text-stone-900">{searchedRepair.booking_number}</div>
              <span className="text-brand-electric font-bold text-[10px] uppercase">Type: {searchedRepair.device_type}</span>
            </div>

            <div className="space-y-1 text-left">
              <span className="text-brand-muted font-bold uppercase text-[9px]">Customer & Device</span>
              <div className="font-bold text-stone-900 leading-tight">
                {searchedRepair.contact_name || parseNotes(searchedRepair.notes).name || 'Guest Customer'}
              </div>
              <span className="text-brand-secondary-text truncate block text-[11px]">
                Brand/Model: {searchedRepair.brand} {searchedRepair.model}
              </span>
            </div>

            <div className="space-y-1 text-left">
              <span className="text-brand-muted font-bold uppercase text-[9px]">Repair Status</span>
              <div className="font-mono text-sm md:text-base font-extrabold capitalize text-brand-primary leading-tight">
                {['Accepted', 'In Progress', 'Done', 'Completed'].includes(searchedRepair.status) && deliveryDateVal 
                  ? `${searchedRepair.status === 'Accepted' ? 'Approved' : (searchedRepair.status === 'Done' ? 'Ready for Pickup' : searchedRepair.status)} — ready for pickup/delivery on ${deliveryDateVal}`
                  : (searchedRepair.status === 'Accepted' ? 'Approved' : (searchedRepair.status || 'Pending'))
                }
              </div>
              <span className="text-brand-success font-semibold flex items-center gap-1 text-[10px] uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5 text-brand-primary" />
                Live update
              </span>
            </div>
          </div>

          {/* Estimated Pickup / Delivery Date notice card if available */}
          {deliveryDateVal && ['Accepted', 'In Progress', 'Done', 'Completed'].includes(searchedRepair.status) && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-brand-primary-text flex items-center gap-3 relative z-10 shadow-sm text-left">
              <div className="w-8 h-8 bg-brand-primary/10 rounded-full flex items-center justify-center text-brand-primary shrink-0">
                <Calendar className="w-4 h-4 text-brand-primary" />
              </div>
              <div>
                <div className="font-bold text-stone-900">Delivery Scheduled</div>
                <div className="text-brand-secondary-text mt-0.5">Your repair is approved and estimated to be ready for pickup or delivery on <b className="text-stone-950 font-sans">{deliveryDateVal}</b>.</div>
              </div>
            </div>
          )}

          {/* Visual Step Timeline */}
          <div className="relative bento-card bg-white p-6 space-y-6 text-left overflow-hidden rounded-2xl border border-black/5 shadow-sm">
            <div className="absolute inset-0 dot-pattern pointer-events-none" />
            
            <h3 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider flex items-center gap-2 border-b border-black/[0.04] pb-3 relative z-10">
              <Wrench className="w-4 h-4 text-brand-primary animate-pulse" />
              Repair Milestones & Status
            </h3>

            {searchedRepair.status === 'Declined' ? (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-xs text-brand-error flex items-center gap-2 font-bold">
                <AlertTriangle className="w-4 h-4 text-brand-error" />
                This repair request was declined. Please reach out to customer service or resubmit the inquiry form.
              </div>
            ) : (
              <div className="space-y-6 relative pl-6 border-l border-neutral-100">
                {getRepairMilestones(searchedRepair).map((st, idx) => (
                  <div key={idx} className="relative space-y-1 text-xs">
                    {/* Circle locator bullet */}
                    <div className={`absolute -left-[37px] top-0 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${
                      st.completed 
                        ? 'bg-brand-primary border-brand-primary text-white' 
                        : 'bg-white border-neutral-200 text-brand-muted'
                    }`}>
                      {st.completed ? <Check className="w-3 h-3 text-white" /> : <div className="w-1.5 h-1.5 bg-neutral-300 rounded-full" />}
                    </div>

                    <h4 className={`font-bold uppercase tracking-wide text-[11px] ${st.completed ? 'text-brand-primary-text' : 'text-brand-muted font-normal'}`}>
                      {st.label}
                    </h4>
                    <p className="text-brand-secondary-text leading-relaxed text-[11px] italic">
                      {st.desc}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Repair Details card */}
          <div className="relative bento-card bg-white p-6 space-y-4 text-left overflow-hidden rounded-2xl border border-black/5 shadow-sm">
            <div className="absolute inset-0 dot-pattern pointer-events-none" />
            
            <h3 className="text-xs font-bold text-brand-primary-text uppercase tracking-wider border-b border-black/[0.04] pb-3 relative z-10">
              Technical Booking Parameters
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs relative z-10">
              <div className="space-y-2">
                <div>
                  <span className="text-brand-muted font-bold block text-[9px] uppercase">Reported Issue</span>
                  <div className="font-bold text-stone-900 mt-0.5 whitespace-pre-wrap">
                    {searchedRepair.problem_description || searchedRepair.issue || 'No problem description logged'}
                  </div>
                </div>
                <div>
                  <span className="text-brand-muted font-bold block text-[9px] uppercase">Service Mode</span>
                  <div className="font-bold text-stone-900 mt-0.5">
                    {parseNotes(searchedRepair.notes).serviceMode || searchedRepair.service_mode || 'Carry-In'}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <span className="text-brand-muted font-bold block text-[9px] uppercase">Scheduled Window</span>
                  <div className="font-bold text-stone-900 mt-0.5">
                    {parseNotes(searchedRepair.notes).scheduled || 'Standard Work Hours'}
                  </div>
                </div>
                <div>
                  <span className="text-brand-muted font-bold block text-[9px] uppercase">Estimated Quote</span>
                  <div className="font-mono font-bold text-stone-950 mt-0.5 text-sm">
                    {searchedRepair.estimated_cost > 0 ? `$${searchedRepair.estimated_cost.toFixed(2)}` : 'TBD (Diagnosing)'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Helper Empty view */}
      {!searchedOrder && !searchedRepair && (
        <div className="relative bento-card bg-white p-8 text-center space-y-5 overflow-hidden rounded-2xl border border-black/5 shadow-sm">
          <div className="absolute inset-0 dot-pattern pointer-events-none" />
          
          <div className="w-12 h-12 rounded-full bg-stone-50 border border-black/5 flex items-center justify-center text-brand-muted mx-auto shadow-sm relative z-10">
            <MapPin className="w-5 h-5 text-brand-muted" />
          </div>
          <div className="space-y-1.5 text-center">
            <h3 className="text-base font-bold text-brand-primary-text font-display">Looking for your order status?</h3>
            <p className="text-xs text-brand-secondary-text max-w-sm mx-auto leading-relaxed">
              When you submit a checkout order (ORD-XXXXXX) or book a techhead repair (REP-XXXXXX), you receive a reference number to track live milestones.
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
