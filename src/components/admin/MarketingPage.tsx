import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';

export function MarketingPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCoupons = async () => {
    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setCoupons(data || []);
    } catch (error: any) {
      toast.error('Failed to load coupons: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();

    const channel = supabase
      .channel('coupons_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'coupons' }, fetchCoupons)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleCreateCampaign = async () => {
    const code = prompt('Enter a new coupon code (e.g. SUMMER2026):');
    if (!code) return;
    
    try {
      const { error } = await supabase
        .from('coupons')
        .insert([{
          code: code.toUpperCase(),
          discount_type: 'percentage',
          discount_value: 10,
          end_date: '2026-12-31',
          current_uses: 0,
          usage_limit: 100,
          is_active: true,
          created_at: new Date().toISOString()
        }]);

      if (error) throw error;
      toast.success('Campaign created successfully');
    } catch (error: any) {
      toast.error('Failed to create campaign: ' + error.message);
    }
  };

  const toggleCouponStatus = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('coupons')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) throw error;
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
                  <td className="px-6 py-4 font-medium">${coupon.discount_value} {coupon.discount_type === 'percentage' ? '%' : 'off'}</td>
                  <td className="px-6 py-4">{coupon.end_date}</td>
                  <td className="px-6 py-4">{coupon.current_uses} / {coupon.usage_limit || '∞'}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleCouponStatus(coupon.id, coupon.is_active)}
                      className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                      coupon.is_active ? 'bg-admin-success-bg text-admin-success-text hover:bg-admin-success-bg/80' : 'bg-admin-danger-bg text-admin-danger hover:bg-admin-danger-bg/80'
                    }`}>{coupon.is_active ? 'Active' : 'Inactive'}</button>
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
