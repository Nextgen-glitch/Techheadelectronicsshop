import React, { useEffect, useState, useMemo } from 'react';
import { collection, onSnapshot, query, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { DataTable } from './DataTable';
import { Product } from '../../types';
import { ProductForm } from './ProductForm';
import { Plus, Trash2, Edit2, Upload, Download } from 'lucide-react';

export function ProductsPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();

  useEffect(() => {
    const q = query(collection(db, 'products'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      setProducts(data);
    });
    return unsubscribe;
  }, []);

  const stats = useMemo(() => {
    return {
      total: products.length,
      inventoryUnits: products.reduce((acc, p) => acc + (p.stock || 0), 0),
      inventoryValue: products.reduce((acc, p) => acc + ((p.stock || 0) * (p.cost || 0)), 0),
      lowStock: products.filter(p => (p.stock || 0) <= (p.lowStockThreshold || 0)).length,
      outOfStock: products.filter(p => (p.stock || 0) === 0).length
    };
  }, [products]);

  const handleDelete = async (id: string) => {
    if(confirm('Are you sure you want to delete this product?')) await deleteDoc(doc(db, 'products', id));
  };

  const getStatusBadge = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'active') return <span className="px-3 py-1 rounded-full text-xs font-medium bg-admin-success-bg text-admin-success-text">Active</span>;
    if (s === 'archived') return <span className="px-3 py-1 rounded-full text-xs font-medium bg-admin-danger-bg text-admin-danger">Archived</span>;
    return <span className="px-3 py-1 rounded-full text-xs font-medium bg-admin-warning-bg text-admin-warning-text">{status}</span>; // Draft
  };

  const columns = [
    { header: 'Image', accessor: (p: Product) => p.images && p.images[0] ? <img src={p.images[0]} alt={p.name} className="w-10 h-10 rounded-lg object-cover border border-admin-border" /> : <div className="w-10 h-10 rounded-lg bg-admin-bg border border-admin-border" /> },
    { header: 'Name', accessor: (p: Product) => <span className="font-medium text-admin-text">{p.name}</span> },
    { header: 'SKU', accessor: (p: Product) => <span className="text-admin-muted font-mono">{p.sku}</span> },
    { header: 'Category', accessor: (p: Product) => p.category },
    { header: 'Price', accessor: (p: Product) => `$${(p.price || 0).toFixed(2)}` },
    { header: 'Stock', accessor: (p: Product) => (p.stock || 0) },
    { header: 'Inventory value', accessor: (p: Product) => `$${((p.stock || 0) * (p.cost || 0)).toLocaleString()}` },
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
          <h3 className="text-[21px] font-medium text-admin-text">${stats.inventoryValue.toLocaleString()}</h3>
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

      <div className="flex gap-3">
        <button onClick={() => { setEditingProduct(undefined); setIsFormOpen(true); }} className="px-5 py-2.5 bg-admin-primary text-white rounded-lg text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer">
          <Plus className="w-4 h-4"/> Add product
        </button>
        <button className="px-5 py-2.5 bg-white border border-admin-border text-admin-text rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-admin-bg transition-colors cursor-pointer">
          <Upload className="w-4 h-4"/> Import CSV
        </button>
        <button className="px-5 py-2.5 bg-white border border-admin-border text-admin-text rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-admin-bg transition-colors cursor-pointer">
          <Download className="w-4 h-4"/> Export CSV
        </button>
      </div>

      <DataTable title="All products" data={products} columns={columns} />

      {isFormOpen && <ProductForm product={editingProduct} onClose={() => setIsFormOpen(false)} />}
    </div>
  );
}
