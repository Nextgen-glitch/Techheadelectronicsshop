import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { supabase } from '../../supabaseClient';
import { Product, Collection } from '../../types';
import { toast } from 'sonner';

import { fetchProducts } from '../../lib/dataService';

export function ProductForm({ product, onClose }: { product?: Product, onClose: () => void }) {
  const [formData, setFormData] = useState<any>(product || {
    name: '', shortDesc: '', description: '', type: 'Phone', brand: '', model: '', series: '', manufacturer: '', condition: 'New', category: '', tags: [], keywords: [],
    sku: '', barcode: '', mpn: '', serialNumber: '', cost: 0, price: 0, salePrice: 0, currency: 'USD', stock: 0, lowStockThreshold: 10,
    images: [], videoUrls: [], collections: [],
    status: 'Draft', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), inventoryValue: 0, salesCount: 0
  });
  const [activeTab, setActiveTab] = useState('general');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [manualCollections, setManualCollections] = useState<Collection[]>([]);

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        // Assuming collections are handled via categories or a separate table in Supabase
        // For now, if we don't have a collections table, we'll just use a mock or empty
        const { data, error } = await supabase.from('categories').select('*');
        if (data) {
          setManualCollections(data.map(d => ({ name: d.name, slug: d.slug, type: 'manual' } as Collection)));
        }
      } catch (err) {
        console.error("Error fetching collections", err);
      }
    };
    fetchCollections();
  }, []);

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setIsUploading(true);
    setUploadProgress(0);
    
    const newImages = [...(formData.images || [])];
    const files = Array.from(e.target.files);
    
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileName = `${Date.now()}_${file.name}`;
        const filePath = `product-images/${fileName}`;

        const { data, error } = await supabase.storage
          .from('products')
          .upload(filePath, file);

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('products')
          .getPublicUrl(filePath);

        newImages.push(publicUrl);
        setUploadProgress(Math.round(((i + 1) / files.length) * 100));
      }
      setFormData({ ...formData, images: newImages });
      toast.success('Images uploaded successfully');
    } catch (error: any) {
      toast.error('Upload failed: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...(formData.images || [])];
    newImages.splice(index, 1);
    setFormData({ ...formData, images: newImages });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.sku || formData.price === undefined) {
      toast.error('Name, SKU, and Price are required.');
      return;
    }
    
    const data = {
      name: formData.name,
      description: formData.description,
      short_desc: formData.shortDesc,
      brand: formData.brand,
      sku: formData.sku,
      barcode: formData.barcode,
      price: Number(formData.price),
      cost_price: Number(formData.cost),
      stock: Number(formData.stock),
      low_stock_threshold: Number(formData.lowStockThreshold),
      status: formData.status?.toLowerCase() || 'draft',
      category: formData.category,
      images: formData.images || [],
      updated_at: new Date().toISOString()
    };
    
    try {
      if (product) {
        const { error } = await supabase
          .from('products')
          .update(data)
          .eq('id', product.id);
        if (error) throw error;
        toast.success('Product updated');
      } else {
        const { error } = await supabase
          .from('products')
          .insert([{ ...data, created_at: new Date().toISOString() }]);
        if (error) throw error;
        toast.success('Product created');
      }
      
      // Invalidate cache
      await fetchProducts(true);
      
      onClose();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const tabs = ['general', 'identifiers', 'pricing', 'inventory', 'media'];

  return (
    <div className="fixed inset-0 bg-admin-sidebar/40 backdrop-blur-sm flex items-center justify-center p-6 z-50">
      <form onSubmit={handleSubmit} className="bg-admin-card rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl border border-admin-border">
        <div className="p-6 border-b border-admin-border flex justify-between items-center">
          <h2 className="text-xl font-medium text-admin-text">{product ? 'Edit' : 'Add'} Product</h2>
          <button type="button" onClick={onClose} className="p-2 text-admin-muted hover:bg-admin-bg hover:text-admin-text rounded-lg transition-colors cursor-pointer font-bold">X</button>
        </div>
        
        <div className="flex gap-2 px-6 border-b border-admin-border overflow-x-auto bg-admin-bg">
          {tabs.map(tab => (
            <button 
              key={tab} 
              type="button" 
              onClick={() => setActiveTab(tab)} 
              className={`capitalize px-4 py-4 text-sm font-medium tracking-wide ${activeTab === tab ? 'border-b-2 border-admin-primary text-admin-primary' : 'text-admin-muted hover:text-admin-text'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-admin-text mb-1">Product Name</label>
                <input className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-admin-text mb-1">Type</label>
                  <select className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                    <option value="Phone">Phone</option>
                    <option value="Laptop">Laptop</option>
                    <option value="Tablet">Tablet</option>
                    <option value="Smart Watch">Smart Watch</option>
                    <option value="TV">TV</option>
                    <option value="Accessory">Accessory</option>
                    <option value="Repair Part">Repair Part</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-admin-text mb-1">Condition</label>
                  <select className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.condition} onChange={e => setFormData({...formData, condition: e.target.value})}>
                    <option value="New">New</option>
                    <option value="Used">Used</option>
                    <option value="Refurbished">Refurbished</option>
                    <option value="Open Box">Open Box</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-admin-text mb-1">Brand</label>
                  <input className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-admin-text mb-1">Category</label>
                  <input className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-admin-text mb-1">Short Description</label>
                <input className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.shortDesc} onChange={e => setFormData({...formData, shortDesc: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-admin-text mb-1">Full Description</label>
                <textarea className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-admin-text mb-1">Status</label>
                  <select className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option value="Draft">Draft</option>
                    <option value="Active">Active</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-admin-text mb-1">Collections</label>
                  <select 
                    multiple 
                    className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary min-h-[100px]" 
                    value={formData.collections || []} 
                    onChange={e => {
                      const values = Array.from(e.target.selectedOptions, option => (option as any).value);
                      setFormData({...formData, collections: values});
                    }}
                  >
                    {manualCollections.map(c => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                  <p className="text-xs text-admin-muted mt-1">Hold Cmd/Ctrl to select multiple</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'identifiers' && (
            <div className="grid grid-cols-2 gap-6">
              <div><label className="block text-sm font-medium text-admin-text mb-1">SKU</label><input className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} required /></div>
              <div><label className="block text-sm font-medium text-admin-text mb-1">Barcode</label><input className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.barcode} onChange={e => setFormData({...formData, barcode: e.target.value})} /></div>
              <div><label className="block text-sm font-medium text-admin-text mb-1">MPN</label><input className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.mpn} onChange={e => setFormData({...formData, mpn: e.target.value})} /></div>
              <div><label className="block text-sm font-medium text-admin-text mb-1">Serial Number</label><input className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.serialNumber} onChange={e => setFormData({...formData, serialNumber: e.target.value})} /></div>
            </div>
          )}
          
          {activeTab === 'pricing' && (
            <div className="grid grid-cols-2 gap-6">
              <div><label className="block text-sm font-medium text-admin-text mb-1">Cost Price</label><input type="number" className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.cost} onChange={e => setFormData({...formData, cost: Number(e.target.value)})} /></div>
              <div><label className="block text-sm font-medium text-admin-text mb-1">Selling Price</label><input type="number" className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} required /></div>
              <div><label className="block text-sm font-medium text-admin-text mb-1">Sale Price</label><input type="number" className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.salePrice} onChange={e => setFormData({...formData, salePrice: Number(e.target.value)})} /></div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="grid grid-cols-2 gap-6">
              <div><label className="block text-sm font-medium text-admin-text mb-1">Stock Quantity</label><input type="number" className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} /></div>
              <div><label className="block text-sm font-medium text-admin-text mb-1">Low Stock Threshold</label><input type="number" className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" value={formData.lowStockThreshold} onChange={e => setFormData({...formData, lowStockThreshold: Number(e.target.value)})} /></div>
            </div>
          )}

          {activeTab === 'media' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-admin-text mb-1">Upload Images</label>
                <input 
                  type="file" 
                  multiple 
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUploading}
                  className="w-full p-3 border border-admin-border rounded-lg bg-white cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-admin-bg file:text-admin-text file:font-medium hover:file:bg-admin-border"
                />
                {isUploading && <p className="text-xs text-admin-muted mt-2 font-medium">Uploading... {uploadProgress}%</p>}
              </div>

              {formData.images && formData.images.length > 0 && (
                <div className="grid grid-cols-4 gap-4 mt-4">
                  {formData.images.map((url, idx) => (
                    <div key={idx} className="relative group">
                      <img src={url} alt={`Preview ${idx}`} className="w-full aspect-square object-cover rounded-lg border border-admin-border" />
                      <button 
                        type="button" 
                        onClick={() => removeImage(idx)}
                        className="absolute top-2 right-2 bg-admin-danger text-white w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity font-bold cursor-pointer"
                      >X</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-admin-border bg-admin-bg rounded-b-xl flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg bg-white border border-admin-border text-admin-text font-medium hover:bg-admin-bg transition-colors cursor-pointer">Cancel</button>
          <button type="submit" disabled={isUploading} className="px-5 py-2.5 rounded-lg bg-admin-primary text-white font-medium hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer">Save Product</button>
        </div>
      </form>
    </div>
  );
}
