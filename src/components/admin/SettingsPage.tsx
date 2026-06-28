import React, { useState, useEffect, FormEvent } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { toast } from 'sonner';

export function SettingsPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [settings, setSettings] = useState<any>({
    storeName: '', contactEmail: '', contactPhone: '', currency: 'USD',
    taxRate: 0, freeShippingThreshold: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'store'), (snap) => {
      if (snap.exists()) {
        setSettings(snap.data());
      }
      setLoading(false);
    }, (error) => {
      toast.error('Failed to load settings: ' + error.message);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'store'), settings, { merge: true });
      toast.success('Settings saved successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  if (loading) return <div className="text-admin-muted">Loading settings...</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-medium text-admin-text hidden md:block">Store Settings</h1>
      </div>

      <form onSubmit={handleSave} className="bg-admin-card rounded-xl border border-admin-border p-8 space-y-8">
        <div className="space-y-4">
          <h2 className="text-lg font-medium text-admin-text border-b border-admin-border pb-2">General Profile</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-admin-text mb-1">Store name</label>
              <input 
                type="text" 
                value={settings.storeName}
                onChange={e => setSettings({...settings, storeName: e.target.value})}
                className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-admin-text mb-1">Currency</label>
              <input 
                type="text" 
                value={settings.currency}
                onChange={e => setSettings({...settings, currency: e.target.value})}
                className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-admin-text mb-1">Contact email</label>
              <input 
                type="email" 
                value={settings.contactEmail}
                onChange={e => setSettings({...settings, contactEmail: e.target.value})}
                className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-admin-text mb-1">Contact phone</label>
              <input 
                type="text" 
                value={settings.contactPhone}
                onChange={e => setSettings({...settings, contactPhone: e.target.value})}
                className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-medium text-admin-text border-b border-admin-border pb-2">Financial</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-admin-text mb-1">Tax rate (%)</label>
              <input 
                type="number" 
                step="0.01"
                value={settings.taxRate}
                onChange={e => setSettings({...settings, taxRate: Number(e.target.value)})}
                className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-admin-text mb-1">Free shipping threshold ($)</label>
              <input 
                type="number" 
                value={settings.freeShippingThreshold}
                onChange={e => setSettings({...settings, freeShippingThreshold: Number(e.target.value)})}
                className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
              />
            </div>
          </div>
        </div>

        <div className="pt-6 flex justify-end">
          <button type="submit" className="px-6 py-2.5 rounded-lg bg-admin-primary text-white font-medium hover:opacity-90 transition-opacity cursor-pointer">
            Save settings
          </button>
        </div>
      </form>
    </div>
  );
}
