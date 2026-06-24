import React, { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '../../firebase';
import { Order, RepairBooking, Product } from '../../types';
import { DollarSign, ShoppingBag, Wrench, AlertTriangle } from 'lucide-react';

export function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<RepairBooking[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const unsubOrders = onSnapshot(collection(db, 'orders'), (snap) => {
      setOrders(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
    });
    const unsubRepairs = onSnapshot(collection(db, 'repairs'), (snap) => {
      setBookings(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as RepairBooking)));
    });
    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      setProducts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    });

    return () => {
      unsubOrders();
      unsubRepairs();
      unsubProducts();
    };
  }, []);

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
    const completedOrders = orders.filter(o => o.fulfillmentStatus === 'delivered').length;
    const pendingRepairs = bookings.filter(b => b.status === 'Pending').length;
    const lowStockCount = products.filter(p => p.stock <= p.lowStockThreshold).length;

    return { totalRevenue, completedOrders, pendingRepairs, lowStockCount, totalOrders: orders.length };
  }, [orders, bookings, products]);

  return (
    <>
      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-admin-card border border-admin-border rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-admin-teal-bg text-admin-primary flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
              <span className="text-sm text-admin-muted font-normal">Total revenue</span>
            </div>
            <h3 className="text-[21px] font-medium text-admin-text">${stats.totalRevenue.toLocaleString()}</h3>
          </div>
          <div className="bg-admin-card border border-admin-border rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-admin-teal-bg text-admin-primary flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="text-sm text-admin-muted font-normal">Total orders</span>
            </div>
            <h3 className="text-[21px] font-medium text-admin-text">{stats.totalOrders}</h3>
          </div>
          <div className="bg-admin-card border border-admin-border rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-admin-teal-bg text-admin-primary flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
              <span className="text-sm text-admin-muted font-normal">Pending repairs</span>
            </div>
            <h3 className="text-[21px] font-medium text-admin-text">{stats.pendingRepairs}</h3>
          </div>
          <div className="bg-admin-card border border-admin-border rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-admin-danger-bg text-admin-danger flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <span className="text-sm text-admin-muted font-normal">Low stock items</span>
            </div>
            <h3 className="text-[21px] font-medium text-admin-text">{stats.lowStockCount}</h3>
          </div>
        </div>
      </div>
    </>
  );
}
