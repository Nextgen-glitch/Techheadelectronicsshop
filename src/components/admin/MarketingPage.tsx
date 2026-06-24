import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, setDoc, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';

export function MarketingPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'coupons'), (snap) => {
      setCoupons(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => {
      toast.error('Failed to load coupons: ' + error.message);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleCreateCampaign = async () => {
    const code = prompt('Enter a new coupon code (e.g. SUMMER2026):');
    if (!code) return;
    
    try {
      await addDoc(collection(db, 'coupons'), {
        code: code.toUpperCase(),
        discountType: 'percentage',
        discountValue: 10,
        endDate: '2026-12-31',
        currentUses: 0,
        usageLimit: 100,
        isActive: true,
        createdAt: new Date().toISOString()
      });
      toast.success('Campaign created successfully');
    } catch (error: any) {
      toast.error('Failed to create campaign: ' + error.message);
    }
  };

  const toggleCouponStatus = async (id: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'coupons', id), { isActive: !currentStatus });
      toast.success(`Coupon marked as ${!currentStatus ? 'Active' : 'Inactive'}`);
    } catch (error: any) {
      toast.error('Failed to update status: ' + error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-medium text-admin-text hidden md:block">Marketing & promotions</h1>
        <div className="flex gap-4 ml-auto">
          <button onClick={handleCreateCampaign} className="flex items-center gap-2 px-5 py-2.5 bg-admin-primary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer">
            <Plus className="w-4 h-4" />
            Create campaign
          </button>
        </div>
      </div>

      <div className="bg-admin-card rounded-xl border border-admin-border overflow-hidden p-6 space-y-4">
        <h2 className="text-lg font-medium text-admin-text">Active coupons</h2>
        <div className="overflow-x-auto -mx-6 px-6">
          <table className="w-full text-left text-sm text-admin-text">
            <thead className="bg-admin-bg text-admin-muted font-medium border-y border-admin-border">
              <tr>
                <th className="px-6 py-4 font-medium">Code</th>
                <th className="px-6 py-4 font-medium">Discount</th>
                <th className="px-6 py-4 font-medium">Expires</th>
                <th className="px-6 py-4 font-medium">Usage</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-admin-muted">Loading coupons...</td></tr>
              ) : coupons.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-admin-muted">No active promotions.</td></tr>
              ) : coupons.map(coupon => (
                <tr key={coupon.id} className="hover:bg-admin-bg transition-colors">
                  <td className="px-6 py-4 font-medium text-admin-text font-mono">{coupon.code}</td>
                  <td className="px-6 py-4 font-medium">${coupon.discountValue} {coupon.discountType === 'percentage' ? '%' : 'off'}</td>
                  <td className="px-6 py-4">{coupon.endDate}</td>
                  <td className="px-6 py-4">{coupon.currentUses} / {coupon.usageLimit || '∞'}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleCouponStatus(coupon.id, coupon.isActive)}
                      className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                      coupon.isActive ? 'bg-admin-success-bg text-admin-success-text hover:bg-admin-success-bg/80' : 'bg-admin-danger-bg text-admin-danger hover:bg-admin-danger-bg/80'
                    }`}>{coupon.isActive ? 'Active' : 'Inactive'}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
