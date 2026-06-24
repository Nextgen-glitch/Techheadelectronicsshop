import React, { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../../firebase';
import { Order, RepairBooking, Product } from '../../types';
import { DollarSign, ShoppingBag, Wrench, AlertTriangle, Package, Users, TrendingUp, Activity } from 'lucide-react';

export function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<RepairBooking[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);

  useEffect(() => {
    const unsubOrders = onSnapshot(collection(db, 'orders'), (snap) => {
      setOrders(snap.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) } as Order)));
    });
    const unsubRepairs = onSnapshot(collection(db, 'repairs'), (snap) => {
      setBookings(snap.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) } as RepairBooking)));
    });
    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      setProducts(snap.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) } as Product)));
    });
    const unsubCustomers = onSnapshot(collection(db, 'customers'), (snap) => {
      setCustomers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubOrders();
      unsubRepairs();
      unsubProducts();
      unsubCustomers();
    };
  }, []);

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((acc, o) => acc + (o.total || 0), 0);
    const completedOrders = orders.filter(o => o.status === 'completed' || o.fulfillmentStatus === 'delivered').length;
    const pendingRepairs = bookings.filter(b => b.status === 'Pending' || b.status === 'Received').length;
    const lowStockCount = products.filter(p => (p.stock || p.quantity || 0) <= (p.lowStockThreshold || 10)).length;
    
    const repairRevenue = bookings.reduce((acc, b) => acc + (b.finalCost || b.estimatedCost || b.priceQuote || 0), 0);
    const completedRepairs = bookings.filter(b => b.status === 'Completed' || b.status === 'Ready for Pickup').length;
    
    const inventoryValue = products.reduce((acc, p) => acc + ((p.price || 0) * (p.stock || p.quantity || 0)), 0);

    return { 
      totalRevenue, 
      completedOrders, 
      pendingRepairs, 
      lowStockCount, 
      totalOrders: orders.length,
      repairRevenue,
      completedRepairs,
      inventoryValue,
      totalProducts: products.length,
      totalCustomers: customers.length
    };
  }, [orders, bookings, products, customers]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-admin-card border border-admin-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-admin-teal-bg text-admin-primary flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <span className="text-sm text-admin-muted font-normal">Total Revenue</span>
          </div>
          <h3 className="text-[21px] font-medium text-admin-text">${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
        </div>
        <div className="bg-admin-card border border-admin-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-admin-teal-bg text-admin-primary flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <span className="text-sm text-admin-muted font-normal">Total Sales</span>
          </div>
          <h3 className="text-[21px] font-medium text-admin-text">{stats.totalOrders}</h3>
        </div>
        <div className="bg-admin-card border border-admin-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Wrench className="w-5 h-5" />
            </div>
            <span className="text-sm text-admin-muted font-normal">Repair Revenue</span>
          </div>
          <h3 className="text-[21px] font-medium text-admin-text">${stats.repairRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
        </div>
        <div className="bg-admin-card border border-admin-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <span className="text-sm text-admin-muted font-normal">Inventory Value</span>
          </div>
          <h3 className="text-[21px] font-medium text-admin-text">${stats.inventoryValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
        </div>
        <div className="bg-admin-card border border-admin-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-sm text-admin-muted font-normal">Customers</span>
          </div>
          <h3 className="text-[21px] font-medium text-admin-text">{stats.totalCustomers}</h3>
        </div>
        <div className="bg-admin-card border border-admin-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <span className="text-sm text-admin-muted font-normal">Completed Repairs</span>
          </div>
          <h3 className="text-[21px] font-medium text-admin-text">{stats.completedRepairs}</h3>
        </div>
        <div className="bg-admin-card border border-admin-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-sm text-admin-muted font-normal">Total Products</span>
          </div>
          <h3 className="text-[21px] font-medium text-admin-text">{stats.totalProducts}</h3>
        </div>
        <div className="bg-admin-card border border-admin-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-admin-danger-bg text-admin-danger flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <span className="text-sm text-admin-muted font-normal">Low Stock Alerts</span>
          </div>
          <h3 className="text-[21px] font-medium text-admin-text">{stats.lowStockCount}</h3>
        </div>
      </div>
      
      {/* Recent Activity placeholder section */}
      <div className="bg-admin-card border border-admin-border rounded-xl p-6">
        <h2 className="text-lg font-medium text-admin-text mb-4">Recent Activity</h2>
        <div className="text-sm text-admin-muted">
          Real-time activity and best sellers tracking.
        </div>
      </div>
    </div>
  );
}
