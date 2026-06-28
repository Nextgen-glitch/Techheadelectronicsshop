/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { supabase } from '../supabaseClient';
import { AdminLayout } from './admin/AdminLayout';
import { AdminLogin } from './admin/AdminLogin';
import { DashboardPage } from './admin/DashboardPage';
import { ProductsPage } from './admin/ProductsPage';
import { CollectionsPage } from './admin/CollectionsPage';
import { OrdersPage } from './admin/OrdersPage';
import { RepairsPage } from './admin/RepairsPage';
import { CustomersPage } from './admin/CustomersPage';
import { MarketingPage } from './admin/MarketingPage';
import { StaffPage } from './admin/StaffPage';
import { SettingsPage } from './admin/SettingsPage';
import { PosIntegrationPage } from './admin/PosIntegrationPage';
import { toast } from 'sonner';

export default function AdminDashboard({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [activeView, setActiveView] = useState('dashboard');
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        try {
          const { data: userProfile } = await supabase
            .from('users')
            .select('role')
            .eq('id', session.user.id)
            .single();

          if (userProfile && (userProfile.role === 'admin' || userProfile.role === 'staff')) {
            setUser(session.user);
            setRole(userProfile.role);
          } else {
            await supabase.auth.signOut();
            setUser(null);
            setRole(null);
          }
        } catch (error) {
          console.error("Error fetching user role:", error);
          setUser(null);
          setRole(null);
        }
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    };

    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const { data: userProfile } = await supabase
          .from('users')
          .select('role')
          .eq('id', session.user.id)
          .single();
        
        if (userProfile) {
          setUser(session.user);
          setRole(userProfile.role);
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setRole(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      toast.success('Logged out successfully');
      onNavigate('home');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-100 flex items-center justify-center">
        <div className="text-stone-500 font-medium">Checking access...</div>
      </div>
    );
  }

  if (!user || !role) {
    return <AdminLogin onLogin={(u, r) => { setUser(u); setRole(r); }} />;
  }

  return (
    <AdminLayout activeView={activeView} onNavigate={setActiveView} onLogout={handleLogout}>
      {activeView === 'dashboard' && <DashboardPage />}
      {(activeView === 'products' || activeView === 'inventory') && <ProductsPage onNavigate={setActiveView} />}
      {activeView === 'collections' && <CollectionsPage onNavigate={setActiveView} />}
      {activeView === 'orders' && <OrdersPage onNavigate={setActiveView} />}
      {activeView === 'repairs' && <RepairsPage onNavigate={setActiveView} />}
      {activeView === 'customers' && <CustomersPage onNavigate={setActiveView} />}
      {activeView === 'marketing' && <MarketingPage onNavigate={setActiveView} />}
      {activeView === 'staff' && <StaffPage onNavigate={setActiveView} />}
      {activeView === 'settings' && <SettingsPage onNavigate={setActiveView} />}
      {activeView === 'pos' && <PosIntegrationPage onNavigate={setActiveView} />}
      
      {activeView !== 'dashboard' && activeView !== 'products' && activeView !== 'collections' && activeView !== 'orders' && activeView !== 'repairs' && activeView !== 'customers' && activeView !== 'marketing' && activeView !== 'staff' && activeView !== 'settings' && activeView !== 'pos' && (
        <div className="bg-white p-8 rounded-3xl border border-black/5 shadow-sm text-center text-stone-500">
          <h1 className="text-2xl font-extrabold text-stone-950 capitalize">{activeView}</h1>
          {activeView} module under construction.
        </div>
      )}
    </AdminLayout>
  );
}

