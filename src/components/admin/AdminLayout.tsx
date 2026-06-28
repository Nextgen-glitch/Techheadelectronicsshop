import React, { useState, ReactNode } from 'react';
import { 
  LayoutDashboard, Package, ClipboardList, Users, TrendingUp, 
  Wrench, Settings, LogOut, Search, Bell, Menu, X, Server
} from 'lucide-react';

export interface AdminLayoutProps {
  activeView: string;
  onNavigate: (view: string) => void;
  onLogout?: () => void;
  children: ReactNode;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'collections', label: 'Collections', icon: Package },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  { id: 'repairs', label: 'Repairs', icon: Wrench },
  { id: 'marketing', label: 'Marketing', icon: TrendingUp },
  { id: 'pos', label: 'POS Sync', icon: Server },
  { id: 'staff', label: 'Staff', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminLayout({ activeView, onNavigate, onLogout, children }: AdminLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const pageTitle = menuItems.find(i => i.id === activeView)?.label || activeView;

  return (
    <div className="flex h-screen bg-admin-bg font-sans text-admin-text overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}
      
      {/* Sidebar */}
      <aside className={`fixed md:static inset-y-0 left-0 w-64 bg-admin-sidebar flex flex-col justify-between z-50 transform transition-transform duration-300 ease-in-out ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="space-y-6">
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-admin-primary flex items-center justify-center text-white font-medium">T</div>
              <span className="font-medium text-white tracking-wide">TechHead ERP</span>
            </div>
            <button className="md:hidden text-white p-1" onClick={() => setMobileMenuOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav className="space-y-1 px-3">
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeView === item.id || (activeView === 'products' && item.id === 'inventory') || (activeView === 'inventory' && item.id === 'products');
              // Avoid duplicate render for products/inventory
              if (item.id === 'inventory') return null;
              
              return (
                <button
                  key={item.id}
                  onClick={() => { onNavigate(item.id); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                    isActive 
                      ? 'bg-admin-sidebar-hover text-white border-l-[3px] border-admin-active rounded-r-lg' 
                      : 'text-admin-nav hover:bg-admin-sidebar-hover hover:text-white rounded-lg border-l-[3px] border-transparent'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>
        <div className="p-3">
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-admin-danger hover:bg-admin-danger-bg cursor-pointer transition-colors">
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-admin-border h-16 flex items-center justify-between px-4 sm:px-8 shrink-0 z-30">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-admin-text" onClick={() => setMobileMenuOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-medium text-admin-text hidden sm:block">{pageTitle}</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-admin-muted" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="pl-10 pr-4 py-2 bg-admin-bg border border-admin-border rounded-full text-sm focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary w-64"
              />
            </div>
            <button className="relative text-admin-text hover:text-admin-primary transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-admin-danger rounded-full ring-2 ring-white"></span>
            </button>
            <div className="w-9 h-9 rounded-full bg-admin-primary flex items-center justify-center text-white font-medium text-sm shadow-sm">
              A
            </div>
          </div>
        </header>
        
        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-[1920px] mx-auto space-y-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
