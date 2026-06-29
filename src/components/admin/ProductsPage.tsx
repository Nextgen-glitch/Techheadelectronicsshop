import React, { useEffect, useState, useMemo, ChangeEvent } from 'react';
import { supabase } from '../../supabaseClient';
import { DataTable } from './DataTable';
import { Product } from '../../types';
import { ProductForm } from './ProductForm';
import { Plus, Trash2, Edit2, Upload, Download, RefreshCw, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { fetchProducts } from '../../lib/dataService';
import ProductImage from '../ProductImage';

export function ProductsPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();
  const [isImporting, setIsImporting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<{ time: string; status: string; count: number } | null>(null);
  const [syncLogsCount, setSyncLogsCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const loadData = async (force = false) => {
      console.log('Fetching products (Admin)...');
      try {
        const data = await fetchProducts(force);
        setProducts(data);
        setIsConnected(true);
      } catch (error: any) {
        console.error('Failed to load products:', error);
        setIsConnected(false);
        toast.error('Failed to load products: ' + error.message);
      }

      // Fetch last sync status from Supabase sync_logs
      try {
        const { data: syncLogs, error: syncError } = await supabase
          .from('sync_logs')
          .select('*')
          .order('started_at', { ascending: false });
        
        if (syncError) throw syncError;

        setSyncLogsCount(syncLogs?.length || 0);
        if (syncLogs && syncLogs.length > 0) {
          const log = syncLogs[0];
          const date = log.started_at ? new Date(log.started_at) : new Date();
          setLastSync({
            time: date.toLocaleString(),
            status: log.status === 'success' ? 'Success' : 'Error',
            count: log.records_synced || 0
          });
        }
      } catch (err) {
        console.error('Failed to fetch sync logs from Supabase', err);
      }
    };

    loadData();
  }, []);

  const handleRefresh = async () => {
    setIsSyncing(true);
    try {
      const data = await fetchProducts(true);
      setProducts(data);
      toast.success('Cache cleared and products reloaded');
    } catch (err: any) {
      toast.error('Refresh failed: ' + err.message);
    } finally {
      setIsSyncing(false);
    }
  };

  const runDiagnostics = async () => {
    try {
      const response = await fetch('/api/admin/diagnostics');
      const data = await response.json();
      if (data.firestore && data.firestore.status === 'Connected') {
        setDiagnostics({
          connected: true,
          collectionExists: data.collections.includes('products'),
          productsCount: data.productsCount,
          syncLogsCount: data.syncLogsCount
        });
      } else {
        setDiagnostics(null);
      }
    } catch (err) {
      console.error('Diagnostics failed:', err);
      setDiagnostics(null);
    }
  };

  const handleImportFromPos = async () => {
    setIsSyncing(true);
    const toastId = toast.loading('Synchronizing products from PHP POS...');
    const syncSecret = import.meta.env.VITE_SYNC_SECRET || '';
    try {
      const response = await fetch('/api/sync-pos', { 
        method: 'POST',
        headers: { 'x-sync-secret': syncSecret }
      });
      const data = await response.json();
      if (data.status === 'success') {
        toast.success(`Imported ${data.count || data.itemsFetched} products successfully`, { id: toastId });
      } else {
        throw new Error(data.message || data.error || 'Sync failed');
      }
    } catch (err: any) {
      toast.error('Sync failed: ' + err.message, { id: toastId });
    } finally {
      setIsSyncing(false);
    }
  };

  const stats = useMemo(() => {
    return {
      total: products.length,
      inventoryUnits: products.reduce((acc, p) => acc + (p.stock || p.quantity || 0), 0),
      inventoryValue: products.reduce((acc, p) => acc + ((p.stock || p.quantity || 0) * (p.cost || p.price || 0)), 0),
      lowStock: products.filter(p => (p.stock || p.quantity || 0) <= (p.lowStockThreshold || 10)).length,
      outOfStock: products.filter(p => (p.stock || p.quantity || 0) === 0).length
    };
  }, [products]);

  const handleDelete = async (id: string) => {
    if(confirm('Are you sure you want to delete this product?')) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) {
        toast.error('Failed to delete: ' + error.message);
        return;
      }
      // Invalidate cache
      await fetchProducts(true);
      toast.success('Product deleted');
    }
  };
  
  const handleExportCSV = () => {
    if (products.length === 0) return toast.error('No products to export');
    
    const headers = ['id', 'name', 'sku', 'barcode', 'category', 'price', 'cost', 'stock', 'status'];
    const rows = products.map(p => [
      p.id,
      `"${(p.name || '').replace(/"/g, '""')}"`,
      p.sku || '',
      p.barcode || '',
      `"${(p.category || '').replace(/"/g, '""')}"`,
      p.price || 0,
      p.cost || 0,
      p.stock || p.quantity || 0,
      p.status || 'Active'
    ].join(','));
    
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `products_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Products exported successfully');
  };

  const handleImportCSV = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const rows = text.split('\n').filter(row => row.trim());
        if (rows.length <= 1) {
          toast.error('CSV file is empty or invalid');
          setIsImporting(false);
          return;
        }
        
        const productsToImport = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i].split(',');
          if (row.length >= 2) {
            productsToImport.push({
              name: row[1]?.replace(/"/g, '') || 'Imported Product',
              sku: row[2] || '',
              price: parseFloat(row[5]) || 0,
              stock: parseInt(row[7]) || 0,
              status: 'draft',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            });
          }
        }
        
        if (productsToImport.length > 0) {
          const { error } = await supabase.from('products').insert(productsToImport);
          if (error) throw error;
          toast.success(`Imported ${productsToImport.length} products successfully`);
        }
      } catch (err: any) {
        toast.error('Failed to parse or save CSV: ' + err.message);
      } finally {
        setIsImporting(false);
        if (e.target) e.target.value = '';
        await fetchProducts(true);
      }
    };
    reader.readAsText(file);
  };

  const getStatusBadge = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'active') return <span className="px-3 py-1 rounded-full text-xs font-medium bg-admin-success-bg text-admin-success-text">Active</span>;
    if (s === 'archived') return <span className="px-3 py-1 rounded-full text-xs font-medium bg-admin-danger-bg text-admin-danger">Archived</span>;
    return <span className="px-3 py-1 rounded-full text-xs font-medium bg-admin-warning-bg text-admin-warning-text">{status}</span>; // Draft
  };

  const columns = [
    { header: 'Image', accessor: (p: Product) => (
        <div className="w-10 h-10 shrink-0">
          <ProductImage product={p} className="w-full h-full rounded-lg object-cover border border-admin-border" />
        </div>
      ) 
    },
    { header: 'Name', accessor: (p: Product) => <span className="font-medium text-admin-text">{p.name}</span> },
    { header: 'SKU', accessor: (p: Product) => <span className="text-admin-muted font-mono">{p.sku}</span> },
    { header: 'Category', accessor: (p: Product) => p.category },
    { header: 'Price', accessor: (p: Product) => `$${(p.price || 0).toFixed(2)}` },
    { header: 'Stock', accessor: (p: Product) => (p.stock || p.quantity || 0) },
    { header: 'Inventory value', accessor: (p: Product) => `$${(((p.stock || p.quantity || 0) * (p.cost || p.price || 0)) || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}` },
    { header: 'Status', accessor: (p: Product) => getStatusBadge(p.status) },
    { header: 'Actions', accessor: (p: Product) => (
      <div className="flex gap-3 items-center">
        <button onClick={() => { setEditingProduct(p); setIsFormOpen(true); }} className="text-admin-muted hover:text-admin-primary transition-colors cursor-pointer"><Edit2 className="w-4 h-4"/></button>
        <button onClick={() => handleDelete(p.id)} className="text-admin-muted hover:text-admin-danger transition-colors cursor-pointer"><Trash2 className="w-4 h-4"/></button>
      </div>
    ) },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-admin-card p-6 rounded-xl border border-admin-border flex flex-col gap-2">
          <span className="text-sm text-admin-muted">Total products</span>
          <h3 className="text-[21px] font-medium text-admin-text">{stats.total}</h3>
        </div>
        <div className="bg-admin-card p-6 rounded-xl border border-admin-border flex flex-col gap-2">
          <span className="text-sm text-admin-muted">Total inventory</span>
          <h3 className="text-[21px] font-medium text-admin-text">{stats.inventoryUnits}</h3>
        </div>
        <div className="bg-admin-card p-6 rounded-xl border border-admin-border flex flex-col gap-2">
          <span className="text-sm text-admin-muted">Inventory value</span>
          <h3 className="text-[21px] font-medium text-admin-text">${stats.inventoryValue.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
        </div>
        <div className="bg-admin-card p-6 rounded-xl border border-admin-border flex flex-col gap-2">
          <span className="text-sm text-admin-muted">Low stock</span>
          <h3 className="text-[21px] font-medium text-admin-danger">{stats.lowStock}</h3>
        </div>
        <div className="bg-admin-card p-6 rounded-xl border border-admin-border flex flex-col gap-2">
          <span className="text-sm text-admin-muted">Out of stock</span>
          <h3 className="text-[21px] font-medium text-admin-danger">{stats.outOfStock}</h3>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button onClick={() => { setEditingProduct(undefined); setIsFormOpen(true); }} className="px-5 py-2.5 bg-admin-primary text-white rounded-lg text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer">
          <Plus className="w-4 h-4"/> Add product
        </button>
        <button 
          onClick={handleRefresh} 
          disabled={isSyncing}
          className="px-5 py-2.5 bg-admin-teal-bg text-admin-primary border border-admin-primary/20 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-admin-primary hover:text-white transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`}/> 
          {isSyncing ? 'Refreshing...' : 'Refresh Cache'}
        </button>
        <button 
          onClick={handleImportFromPos} 
          disabled={isSyncing}
          className="px-5 py-2.5 bg-admin-teal-bg text-admin-primary border border-admin-primary/20 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-admin-primary hover:text-white transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`}/> 
          {isSyncing ? 'Syncing...' : 'Import from PHP POS'}
        </button>
        <label className="px-5 py-2.5 bg-white border border-admin-border text-admin-text rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-admin-bg transition-colors cursor-pointer">
          <Upload className="w-4 h-4"/> {isImporting ? 'Importing...' : 'Import CSV'}
          <input type="file" accept=".csv" className="hidden" onChange={handleImportCSV} disabled={isImporting} />
        </label>
        <button onClick={handleExportCSV} className="px-5 py-2.5 bg-white border border-admin-border text-admin-text rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-admin-bg transition-colors cursor-pointer">
          <Download className="w-4 h-4"/> Export CSV
        </button>
      </div>

      {/* Diagnostics Panel */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-admin-bg p-3 rounded-lg border border-admin-border flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wider text-admin-muted font-semibold">Supabase</span>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-admin-success-text' : 'bg-admin-danger'}`} />
            <span className="text-sm font-medium text-admin-text">{isConnected ? 'Connected' : 'Offline'}</span>
          </div>
        </div>
        <div className="bg-admin-bg p-3 rounded-lg border border-admin-border flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wider text-admin-muted font-semibold">Table</span>
          <span className="text-sm font-medium text-admin-text">products</span>
          <span className="text-[10px] text-admin-muted">{products.length > 0 ? 'Data loaded' : 'Checking...'}</span>
        </div>
        <div className="bg-admin-bg p-3 rounded-lg border border-admin-border flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wider text-admin-muted font-semibold">Total Products</span>
          <span className="text-sm font-medium text-admin-text">{products.length}</span>
          <span className="text-[10px] text-admin-muted">In Supabase</span>
        </div>
        <div className="bg-admin-bg p-3 rounded-lg border border-admin-border flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wider text-admin-muted font-semibold">Sync Logs</span>
          <span className="text-sm font-medium text-admin-text">{syncLogsCount}</span>
          <span className="text-[10px] text-admin-muted">Logs Available</span>
        </div>
        <div className="bg-admin-bg p-3 rounded-lg border border-admin-border flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wider text-admin-muted font-semibold">Last Sync</span>
          <span className="text-sm font-medium text-admin-text truncate" title={lastSync?.time || 'Never'}>
            {lastSync ? lastSync.status : 'Never'}
          </span>
          <span className="text-[10px] text-admin-muted">{lastSync ? `${lastSync.count} items` : 'N/A'}</span>
        </div>
      </div>

      {products.length === 0 && !isSyncing && (
        <div className="bg-amber-50 border border-amber-200 p-6 rounded-xl flex flex-col items-center gap-4 text-center mb-8">
          <AlertCircle className="w-12 h-12 text-amber-500" />
          <div>
            <h3 className="text-lg font-semibold text-amber-900">No products found in Supabase</h3>
            <p className="text-amber-700 mt-1 max-w-md mx-auto">
              Your product catalog is currently empty. Run the PHP POS Import to synchronize your store inventory and details.
            </p>
          </div>
          <button 
            onClick={handleImportFromPos}
            className="px-6 py-2.5 bg-amber-600 text-white rounded-lg font-medium hover:bg-amber-700 transition-colors shadow-sm"
          >
            Run PHP POS Import
          </button>
        </div>
      )}

      <DataTable title="All products" data={products} columns={columns} />

      {isFormOpen && <ProductForm product={editingProduct} onClose={() => setIsFormOpen(false)} />}
    </div>
  );
}
