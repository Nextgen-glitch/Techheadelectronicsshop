/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Building, LayoutDashboard, ClipboardList, Wrench, ShieldAlert,
  ArrowRight, DollarSign, Package, AlertTriangle, Users, TrendingUp, Check,
  RefreshCw, Search, Sparkles, Filter, SlidersHorizontal, Edit2
} from 'lucide-react';
import { Order, RepairBooking, Product } from '../types';

interface AdminDashboardProps {
  orders: Order[];
  bookings: RepairBooking[];
  products: Product[];
  onUpdateOrderStatus: (orderId: string, status: string) => void;
  onUpdateRepairStatus: (bookingId: string, status: string) => void;
  onUpdateStock: (productId: string, stockCount: number) => void;
  onNavigate: (view: string) => void;
}

export default function AdminDashboard({
  orders,
  bookings,
  products,
  onUpdateOrderStatus,
  onUpdateRepairStatus,
  onUpdateStock,
  onNavigate
}: AdminDashboardProps) {
  // Navigation internal tabs: 'metrics' | 'orders' | 'repairs' | 'inventory'
  const [adminTab, setAdminTab] = useState<'metrics' | 'orders' | 'repairs' | 'inventory'>('metrics');

  // Search and filter states
  const [orderQuery, setOrderQuery] = useState('');
  const [repairQuery, setRepairQuery] = useState('');
  const [invQuery, setInvQuery] = useState('');

  // Editing stock temporary state
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [editingStockVal, setEditingStockVal] = useState<number>(0);

  // Math KPI metrics calculation
  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
    const completedOrders = orders.filter(o => o.status === 'Delivered').length;
    const pendingRepairs = bookings.filter(b => b.status === 'Pending').length;
    
    // Low stock count (limit at 10)
    const lowStockCount = products.filter(p => p.stock < 10 || p.rating < 4.4).length; // simple low stock simulation rule

    return { totalRevenue, completedOrders, pendingRepairs, lowStockCount };
  }, [orders, bookings, products]);

  // Order status selectors list
  const orderStatuses = ['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
  
  // Repair status selectors list
  const repairStatuses = ['Pending', 'Diagnosing', 'In Progress', 'Pickup Ready', 'Picked Up'];

  const handleSaveStock = (prodId: string) => {
    onUpdateStock(prodId, editingStockVal);
    setEditingProdId(null);
  };

  return (
    <div id="admin-workstation" className="px-5 md:px-8 xl:px-16 max-w-7xl mx-auto py-10 space-y-8 text-left">
      
      {/* Admin cockpit header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-black/10">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#111111] text-[#1687C7] text-[9px] font-bold uppercase tracking-wider">
            <Building className="w-3.5 h-3.5" />
            Control Center Secure Login
          </div>
          <h1 className="text-3xl font-extrabold text-stone-950 font-display mt-2 leading-none">
            TechHead Administration Cockpit
          </h1>
          <p className="text-xs text-brand-secondary-text">
            Monitor real-time product transactional curves, triage physical laboratory repair queues, and configure hardware catalogs.
          </p>
        </div>

        <button
          onClick={() => onNavigate('home')}
          className="px-5 py-3 hover:bg-neutral-100 border border-black/10 text-brand-primary-text rounded-full text-xs font-bold shrink-0 self-start cursor-pointer"
        >
          View Client Storefront
        </button>
      </div>

      {/* Admin Tab select layout */}
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'metrics', label: 'Laboratory Performance KPIs', icon: LayoutDashboard },
          { id: 'orders', label: `Client Order Records (${orders.length})`, icon: ClipboardList },
          { id: 'repairs', label: `Diagnostics Queue (${bookings.length})`, icon: Wrench },
          { id: 'inventory', label: 'Inventory Vault', icon: Package },
        ].map((tab) => {
          const tabActive = adminTab === tab.id;
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setAdminTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                tabActive 
                  ? 'bg-stone-900 text-[#1687C7] shadow' 
                  : 'bg-white border border-black/5 text-[#555] hover:bg-neutral-50'
              }`}
            >
              <TabIcon className="w-4 h-4 shrink-0" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: METRICS KPI OVERVIEW */}
      {adminTab === 'metrics' && (
        <div className="space-y-8">
          {/* KPI Dashboard cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-premium hover:shadow-heavy duration-250 relative overflow-hidden">
              <div className="absolute right-4 top-4 w-9 h-9 bg-neutral-50 rounded-lg flex items-center justify-center border text-[#4AC873]">
                <DollarSign className="w-5 h-5" />
              </div>
              <div className="space-y-1 text-left">
                <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Gross revenue</span>
                <h3 className="text-3xl font-extrabold text-stone-950 font-mono">${stats.totalRevenue}</h3>
                <p className="text-[10px] text-brand-success font-semibold flex items-center gap-1 mt-2">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +12.4% from calendar base (2026)
                </p>
              </div>
            </div>

            <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-premium hover:shadow-heavy duration-250 relative overflow-hidden">
              <div className="absolute right-4 top-4 w-9 h-9 bg-neutral-50 rounded-lg flex items-center justify-center border text-[#4D8CFA]">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div className="space-y-1 text-left">
                <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider font-sans">Active Shipments</span>
                <h3 className="text-3xl font-extrabold text-stone-950 font-mono">{orders.length}</h3>
                <p className="text-[10px] text-brand-secondary-text font-normal mt-2">
                  Completed logistics: {stats.completedOrders} orders delivered
                </p>
              </div>
            </div>

            <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-premium hover:shadow-heavy duration-250 relative overflow-hidden">
              <div className="absolute right-4 top-4 w-9 h-9 bg-neutral-50 rounded-lg flex items-center justify-center border text-rose-500">
                <Wrench className="w-5 h-5" />
              </div>
              <div className="space-y-1 text-left">
                <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Triage repair bookings</span>
                <h3 className="text-3xl font-extrabold text-stone-950 font-mono">{bookings.length}</h3>
                <p className="text-[10px] text-rose-500 font-semibold mt-2">
                  ● pending triage: {stats.pendingRepairs} tickets
                </p>
              </div>
            </div>

            <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-premium hover:shadow-heavy duration-250 relative overflow-hidden">
              <div className="absolute right-4 top-4 w-9 h-9 bg-neutral-50 rounded-lg flex items-center justify-center border text-amber-500">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1 text-left">
                <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Low Stock Notifications</span>
                <h3 className="text-3xl font-extrabold text-stone-950 font-mono">{stats.lowStockCount}</h3>
                <p className="text-[10px] text-[#A5925A] mt-2">
                  ⚠️ Swatch threshold alert activated
                </p>
              </div>
            </div>

          </div>

          {/* Simple Visual Sales Bar Chart Layout to bypass heavy raw-d3 constraints while maintaining premium looks */}
          <div className="bg-white p-6 border border-stone-100 rounded-[28px] shadow-premium space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-black/[0.04]">
              <div className="space-y-0.5 text-left">
                <h3 className="text-sm font-extrabold text-[#111111] uppercase tracking-wider">Laboratory Revenue Curves (Daily Metrics)</h3>
                <p className="text-[11px] text-brand-muted">Consolidated transaction timelines with diagnostic charges included.</p>
              </div>
              <span className="px-3.5 py-1.5 bg-neutral-100 text-[10px] font-mono font-bold text-brand-muted rounded uppercase">
                Active Year: 2026
              </span>
            </div>

            {/* Visual simulated columns */}
            <div className="h-44 flex items-end justify-between gap-3 px-4 pt-4">
              {[
                { label: 'Mon', val: 400, percent: '35%' },
                { label: 'Tue', val: 780, percent: '58%' },
                { label: 'Wed', val: 1200, percent: '90%' },
                { label: 'Thu', val: 950, percent: '75%' },
                { label: 'Fri', val: 1450, percent: '100%' },
                { label: 'Sat', val: 320, percent: '25%' },
                { label: 'Sun', val: 100, percent: '8%' },
              ].map((column, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="text-[9px] font-bold font-mono text-stone-900">${column.val}</div>
                  <div className="w-full bg-neutral-100 rounded-lg overflow-hidden h-32 flex items-end">
                    <div className="bg-stone-900/90 w-full rounded-t-md hover:bg-stone-950 transition-colors" style={{ height: column.percent }} />
                  </div>
                  <span className="text-[10px] font-bold text-brand-muted uppercase font-mono">{column.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Operations log queue */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
            
            {/* Low stock indicators block */}
            <div className="bg-white p-6 border border-black/5 rounded-[24px] shadow-sm space-y-4">
              <h4 className="font-bold uppercase tracking-wider text-stone-950 flex items-center gap-1.5">
                <ShieldAlert className="w-4.5 h-4.5 text-amber-500" />
                Inventory stock Alerts & Re-order indicators
              </h4>

              <div className="divide-y divide-black/[0.04] space-y-2.5">
                {products.slice(0, 4).map((prod) => (
                  <div key={prod.id} className="flex justify-between items-center pt-2.5">
                    <div className="flex gap-3 items-center text-left">
                      <img src={prod.images[0]} alt="" className="w-9 h-9 object-cover rounded bg-neutral-50 border shrink-0" />
                      <div>
                        <h5 className="font-bold text-brand-primary-text line-clamp-1">{prod.name}</h5>
                        <p className="text-[10px] text-brand-muted">Active Stock: <span className="font-mono text-stone-900 font-bold">12 units</span></p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        setAdminTab('inventory');
                        setInvQuery(prod.name);
                      }}
                      className="text-brand-electric hover:underline font-bold text-[10px] uppercase font-mono tracking-wider shrink-0"
                    >
                      Update
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Diagnostic statistics */}
            <div className="bg-[#FAFAF8] p-6 border border-black/5 rounded-[24px] space-y-4">
              <h4 className="font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                <Wrench className="w-4.5 h-4.5 text-[#FF5C5C]" />
                Laboratory Diagnostic Statistics
              </h4>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-3.5 bg-white border rounded-xl">
                  <span className="text-[9px] font-bold text-brand-muted uppercase block">Awaiting Parts</span>
                  <span className="font-mono text-xl font-bold text-brand-primary-text">14</span>
                </div>
                <div className="p-3.5 bg-white border rounded-xl">
                  <span className="text-[9px] font-bold text-brand-muted uppercase block">Completed Calibration</span>
                  <span className="font-mono text-xl font-bold text-brand-primary-text">89 instances</span>
                </div>
              </div>

              <div className="text-[10px] text-brand-secondary-text leading-released italic">
                💡 <b>Diagnostics Tip:</b> All repair diagnostic bookings transition directly to "diagnosing" upon engineer workstation scan.
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB CONTENT: CLIENT ORDER REAL-TIME MODIFIERS */}
      {adminTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
              <input 
                type="text" 
                value={orderQuery}
                onChange={(e) => setOrderQuery(e.target.value)}
                placeholder="Search Client ID or receiver name..."
                className="w-full bg-white border border-black/10 py-2.5 pl-9 pr-4 rounded-xl text-xs text-brand-primary-text placeholder-brand-muted focus:outline-none"
              />
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="text-center p-12 bg-[#FAFAF8] border border-dashed rounded-3xl text-xs text-brand-secondary-text">
              No orders registered at cockpit yet. Initiate test checkouts.
            </div>
          ) : (
            <div className="overflow-x-auto border border-black/5 rounded-2xl bg-white shadow-sm">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#FAFAF8] border-b border-black/[0.04] text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                  <tr>
                    <th className="px-5 py-4">Receipt ID</th>
                    <th className="px-5 py-4">Client Receiver</th>
                    <th className="px-5 py-4">Placed Date</th>
                    <th className="px-5 py-4">Billing Charge</th>
                    <th className="px-5 py-4">Logistics Status</th>
                    <th className="px-5 py-4 text-right">Modify Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.04]">
                  {orders.filter(o => o.id.toLowerCase().includes(orderQuery.toLowerCase()) || o.shippingAddress.name.toLowerCase().includes(orderQuery.toLowerCase())).map((ord) => (
                    <tr key={ord.id} className="hover:bg-neutral-50/50">
                      <td className="px-5 py-4 font-mono font-bold text-stone-900">{ord.id}</td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-brand-primary-text">{ord.shippingAddress.name}</div>
                        <div className="text-[10px] text-brand-muted truncate max-w-44">{ord.shippingAddress.email}</div>
                      </td>
                      <td className="px-5 py-4 text-brand-secondary-text">{ord.date}</td>
                      <td className="px-5 py-4 font-mono font-bold text-stone-900">${ord.total}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                          ord.status === 'Delivered' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                        }`}>
                          {ord.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <select
                          value={ord.status}
                          onChange={(e) => onUpdateOrderStatus(ord.id, e.target.value)}
                          className="bg-[#FAFAF8] border border-black/10 text-[11px] font-bold rounded-lg p-1.5 focus:outline-none"
                        >
                          {orderStatuses.map(st => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: LABORATORY REPAIR QUEUE STATUS CHANNELS */}
      {adminTab === 'repairs' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
              <input 
                type="text" 
                value={repairQuery}
                onChange={(e) => setRepairQuery(e.target.value)}
                placeholder="Search ticket code, brand, or client..."
                className="w-full bg-white border border-black/10 py-2.5 pl-9 pr-4 rounded-xl text-xs text-brand-primary-text placeholder-brand-muted focus:outline-none"
              />
            </div>
          </div>

          {bookings.length === 0 ? (
            <div className="text-center p-12 bg-[#FAFAF8] border border-dashed rounded-3xl text-sm text-brand-secondary-text leading-relaxed">
              Diagnostic queues currently blank. Trigger repair bookings inside storefront.
            </div>
          ) : (
            <div className="overflow-x-auto border border-black/5 rounded-2xl bg-white shadow-sm text-xs">
              <table className="w-full text-left">
                <thead className="bg-[#FAFAF8] border-b border-black/[0.04] text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                  <tr>
                    <th className="px-5 py-4">Triage ticket</th>
                    <th className="px-5 py-4">Device Brand</th>
                    <th className="px-5 py-4">Symptoms</th>
                    <th className="px-5 py-4">Logistics</th>
                    <th className="px-5 py-4">Estimate quote</th>
                    <th className="px-5 py-4 text-right">Triage Modifier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.04]">
                  {bookings.filter(b => b.id.toLowerCase().includes(repairQuery.toLowerCase()) || b.brandModel.toLowerCase().includes(repairQuery.toLowerCase())).map((rep) => (
                    <tr key={rep.id} className="hover:bg-neutral-50/50">
                      <td className="px-5 py-4 font-mono font-bold text-stone-900">{rep.id}</td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-brand-primary-text">{rep.brandModel}</div>
                        <div className="text-[10px] text-brand-muted uppercase font-bold">{rep.deviceType}</div>
                      </td>
                      <td className="px-5 py-4 max-w-xs truncate">{rep.issue}</td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-stone-900">{rep.date}</div>
                        <div className="text-[10px] text-brand-muted font-semibold">{rep.serviceMode}</div>
                      </td>
                      <td className="px-5 py-4 font-mono font-bold text-stone-900">${rep.priceQuote}</td>
                      <td className="px-5 py-4 text-right">
                        <select
                          value={rep.status}
                          onChange={(e) => onUpdateRepairStatus(rep.id, e.target.value)}
                          className="bg-[#FAFAF8] border border-black/10 text-[11px] font-bold rounded-lg p-1.5 focus:outline-none"
                        >
                          {repairStatuses.map(rs => (
                            <option key={rs} value={rs}>{rs}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: INVENTORY CATALOG STOCK VAULT */}
      {adminTab === 'inventory' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
              <input 
                type="text" 
                value={invQuery}
                onChange={(e) => setInvQuery(e.target.value)}
                placeholder="Search Active Catalog devices..."
                className="w-full bg-white border border-black/10 py-2.5 pl-9 pr-4 rounded-xl text-xs text-brand-primary-text placeholder-brand-muted focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto border border-black/5 rounded-2xl bg-white shadow-sm text-xs">
            <table className="w-full text-left">
              <thead className="bg-[#FAFAF8] border-b border-black/[0.04] text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-4">Product details</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Price tag</th>
                  <th className="px-5 py-4">In Stock Status</th>
                  <th className="px-5 py-4 text-right">Edit Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.04]">
                {products.filter(p => p.name.toLowerCase().includes(invQuery.toLowerCase())).map((prod) => (
                  <tr key={prod.id} className="hover:bg-neutral-50/50">
                    <td className="px-5 py-4 flex gap-3 items-center">
                      <img src={prod.images[0]} alt="" className="w-10 h-10 object-cover rounded bg-neutral-50 border shrink-0" />
                      <div>
                        <div className="font-bold text-brand-primary-text line-clamp-1">{prod.name}</div>
                        <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">{prod.brand}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-brand-secondary-text">{prod.category}</td>
                    <td className="px-5 py-4 font-mono font-bold text-stone-900">${prod.price}</td>
                    <td className="px-5 py-4">
                      {prod.stock > 0 ? (
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded text-[9px] font-bold uppercase">
                          In Stock ({prod.stock} units)
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-red-50 text-red-700 border border-red-100 rounded text-[9px] font-bold uppercase">
                          Sold Out
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {editingProdId === prod.id ? (
                        <div className="flex gap-2.5 justify-end items-center">
                          <input 
                            type="number" 
                            value={editingStockVal}
                            onChange={(e) => setEditingStockVal(parseInt(e.target.value) || 0)}
                            className="w-16 bg-[#FAFAF8] border border-black/10 p-1.5 rounded text-xs text-center font-bold"
                          />
                          <button
                            onClick={() => handleSaveStock(prod.id)}
                            className="px-2.5 py-1.5 bg-brand-success text-[#111111] rounded text-[10px] font-extrabold flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Save
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingProdId(prod.id);
                            setEditingStockVal(prod.stock);
                          }}
                          className="px-3.5 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-stone-850 rounded text-[10px] font-bold flex items-center gap-1.5 cursor-pointer ml-auto"
                        >
                          <Edit2 className="w-3 h-3 text-brand-muted" />
                          Update stock
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
