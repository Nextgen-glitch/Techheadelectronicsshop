import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { supabase } from '../../supabaseClient';
import { Collection, Product } from '../../types';
import { toast } from 'sonner';
import { Search, Plus, Edit2, Trash2, X, Image as ImageIcon } from 'lucide-react';

const INITIAL_COLLECTIONS = [
  { name: 'Gaming', slug: 'gaming', description: 'Everything for the ultimate gaming setup.', image: '', type: 'manual', auto_sort: null, display_order: 1, active: true },
  { name: 'Accessories', slug: 'accessories', description: 'Essential accessories for all your devices.', image: '', type: 'manual', auto_sort: null, display_order: 2, active: true },
  { name: 'Android Phones', slug: 'android-phones', description: 'The latest Android smartphones.', image: '', type: 'manual', auto_sort: null, display_order: 3, active: true },
  { name: 'iPhones', slug: 'iphones', description: 'Apple iPhones and accessories.', image: '', type: 'manual', auto_sort: null, display_order: 4, active: true },
  { name: 'Laptops', slug: 'laptops', description: 'Powerful laptops for work and play.', image: '', type: 'manual', auto_sort: null, display_order: 5, active: true },
  { name: 'Audio', slug: 'audio', description: 'Headphones, speakers, and audio gear.', image: '', type: 'manual', auto_sort: null, display_order: 6, active: true },
  { name: 'Smart Devices', slug: 'smart-devices', description: 'Smart home and wearable devices.', image: '', type: 'manual', auto_sort: null, display_order: 7, active: true },
  { name: 'Newest Arrivals', slug: 'newest-arrivals', description: 'The latest products added to our catalog.', image: '', type: 'automatic', auto_sort: 'newest', display_order: 8, active: true },
  { name: 'Best Sellers', slug: 'best-sellers', description: 'Our most popular products.', image: '', type: 'automatic', auto_sort: 'bestsellers', display_order: 9, active: true },
];

export function CollectionsPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);

  const fetchData = async () => {
    try {
      const { data: cols, error: colsError } = await supabase
        .from('collections')
        .select('*')
        .order('display_order', { ascending: true });
      
      if (colsError) throw colsError;

      if ((!cols || cols.length === 0) && !loading) {
        // Seed initial collections
        const seedData = INITIAL_COLLECTIONS.map(c => ({
          ...c,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }));
        const { error: seedError } = await supabase.from('collections').insert(seedData);
        if (seedError) throw seedError;
        toast.success('Seeded initial collections');
        fetchData();
        return;
      }

      setCollections(cols as Collection[]);

      const { data: prods, error: prodsError } = await supabase
        .from('products')
        .select('id, name, status, collections');
      
      if (prodsError) throw prodsError;
      setProducts(prods as any as Product[]);
    } catch (e: any) {
      toast.error('Failed to load data: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const channel = supabase
      .channel('collections_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'collections' }, fetchData)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const toggleActive = async (id: string, current: boolean) => {
    try {
      const { error } = await supabase
        .from('collections')
        .update({ active: !current, updated_at: new Date().toISOString() })
        .eq('id', id);
      
      if (error) throw error;
      toast.success(`Collection ${!current ? 'activated' : 'deactivated'}`);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this collection? This action cannot be undone.')) {
      try {
        const { error } = await supabase.from('collections').delete().eq('id', id);
        if (error) throw error;
        toast.success('Collection deleted');
      } catch (e: any) {
        toast.error(e.message);
      }
    }
  };

  const getProductCount = (col: Collection) => {
    if (col.type === 'automatic') {
      return Math.min(12, products.filter(p => p.status?.toLowerCase() === 'active').length);
    }
    return products.filter(p => p.status?.toLowerCase() === 'active' && p.collections?.includes(col.slug)).length;
  };

  const filteredCollections = collections.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-medium text-admin-text hidden md:block">Collections</h1>
        <div className="flex gap-4 ml-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-admin-muted" />
            <input 
              type="text" 
              placeholder="Search collections..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-admin-border rounded-lg text-sm focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary text-admin-text w-64"
            />
          </div>
          <button 
            onClick={() => { setEditingCollection(null); setIsFormOpen(true); }}
            className="flex items-center gap-2 px-5 py-2.5 bg-admin-primary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Collection
          </button>
        </div>
      </div>

      <div className="bg-admin-card rounded-xl border border-admin-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-admin-text">
            <thead className="bg-admin-bg text-admin-muted font-medium border-b border-admin-border">
              <tr>
                <th className="px-6 py-4 font-medium w-16 text-center">Order</th>
                <th className="px-6 py-4 font-medium">Image</th>
                <th className="px-6 py-4 font-medium">Collection</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium text-center">Products</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {loading ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-admin-muted">Loading collections...</td></tr>
              ) : filteredCollections.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-admin-muted">No collections found.</td></tr>
              ) : filteredCollections.map(col => (
                <tr key={col.id} className="hover:bg-admin-bg transition-colors">
                  <td className="px-6 py-4 text-center font-mono font-medium">{col.display_order}</td>
                  <td className="px-6 py-4">
                    {col.image ? (
                      <img src={col.image} alt={col.name} className="w-10 h-10 rounded-lg object-cover border border-admin-border bg-white" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg border border-admin-border bg-admin-bg flex items-center justify-center text-admin-muted">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-admin-text">{col.name}</div>
                    <div className="text-xs text-admin-muted mt-0.5 font-mono">/{col.slug}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                      col.type === 'automatic' ? 'bg-admin-teal-bg text-admin-primary' : 'bg-admin-bg border border-admin-border text-admin-muted'
                    }`}>
                      {col.type} {col.type === 'automatic' && `(${col.auto_sort})`}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center font-medium">
                    {getProductCount(col)}
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleActive(col.id, col.active)}
                      className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors cursor-pointer ${
                        col.active ? 'bg-admin-success-bg text-admin-success-text hover:bg-admin-success-bg/80' : 'bg-admin-danger-bg text-admin-danger hover:bg-admin-danger-bg/80'
                      }`}
                    >
                      {col.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button 
                        onClick={() => { setEditingCollection(col); setIsFormOpen(true); }} 
                        className="p-2 hover:bg-admin-bg rounded-lg text-admin-muted hover:text-admin-primary transition-colors cursor-pointer"
                        title="Edit Collection"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(col.id)} 
                        className="p-2 hover:bg-admin-danger-bg rounded-lg text-admin-muted hover:text-admin-danger transition-colors cursor-pointer"
                        title="Delete Collection"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <CollectionModal 
          collection={editingCollection} 
          onClose={() => setIsFormOpen(false)} 
        />
      )}
    </div>
  );
}

function CollectionModal({ collection: editingCol, onClose }: { collection: Collection | null; onClose: () => void }) {
  const [formData, setFormData] = useState<Partial<Collection>>(
    editingCol || {
      name: '',
      slug: '',
      description: '',
      image: '',
      type: 'manual',
      auto_sort: null,
      display_order: 0,
      active: true
    }
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Auto-generate slug from name
  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!editingCol) {
      setFormData({
        ...formData,
        name: val,
        slug: val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      });
    } else {
      setFormData({ ...formData, name: val });
    }
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    setIsUploading(true);
    setUploadProgress(10);
    
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `collections/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('products')
        .getPublicUrl(filePath);

      setFormData({ ...formData, image: publicUrl });
      toast.success('Image uploaded');
    } catch (error: any) {
      toast.error('Upload failed: ' + error.message);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const now = new Date().toISOString();
      if (editingCol) {
        const { error } = await supabase
          .from('collections')
          .update({
            ...formData,
            updated_at: now
          })
          .eq('id', editingCol.id);
        
        if (error) throw error;
        toast.success('Collection updated');
      } else {
        const { error } = await supabase
          .from('collections')
          .insert({
            ...formData,
            created_at: now,
            updated_at: now
          });
        
        if (error) throw error;
        toast.success('Collection created');
      }
      onClose();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-admin-sidebar/40 backdrop-blur-sm flex items-center justify-center p-6 z-50">
      <form onSubmit={handleSubmit} className="bg-admin-card rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl border border-admin-border">
        <div className="p-6 border-b border-admin-border flex justify-between items-center bg-admin-bg/50 rounded-t-xl">
          <h2 className="text-xl font-medium text-admin-text">{editingCol ? 'Edit' : 'Add'} Collection</h2>
          <button type="button" onClick={onClose} className="p-2 text-admin-muted hover:bg-admin-bg hover:text-admin-text rounded-lg transition-colors cursor-pointer font-bold">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-admin-text mb-1">Name</label>
              <input 
                className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" 
                value={formData.name} 
                onChange={handleNameChange} 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-admin-text mb-1">Slug</label>
              <input 
                className="w-full p-3 border border-admin-border bg-admin-bg text-admin-muted rounded-lg focus:outline-none" 
                value={formData.slug} 
                onChange={e => setFormData({ ...formData, slug: e.target.value })} 
                required 
                readOnly={!!editingCol}
                title={editingCol ? "Slug cannot be changed after creation" : ""}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-admin-text mb-1">Description</label>
            <textarea 
              className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" 
              rows={3} 
              value={formData.description} 
              onChange={e => setFormData({ ...formData, description: e.target.value })} 
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-admin-text mb-1">Type</label>
              <select 
                className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" 
                value={formData.type} 
                onChange={e => {
                  const type = e.target.value as 'manual' | 'automatic';
                  setFormData({ 
                    ...formData, 
                    type,
                    auto_sort: type === 'manual' ? null : 'newest'
                  });
                }}
              >
                <option value="manual">Manual (Hand-picked)</option>
                <option value="automatic">Automatic (Rule-based)</option>
              </select>
            </div>
            {formData.type === 'automatic' && (
              <div>
                <label className="block text-sm font-medium text-admin-text mb-1">Sort Rule</label>
                <select 
                  className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" 
                  value={formData.auto_sort || 'newest'} 
                  onChange={e => setFormData({ ...formData, auto_sort: e.target.value as 'newest' | 'bestsellers' })}
                >
                  <option value="newest">Newest Arrivals</option>
                  <option value="bestsellers">Best Sellers</option>
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-admin-text mb-1">Display Order</label>
              <input 
                type="number"
                className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" 
                value={formData.display_order} 
                onChange={e => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })} 
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-admin-text mb-1">Collection Image</label>
            <input 
              type="file" 
              accept="image/*"
              onChange={handleImageUpload}
              disabled={isUploading}
              className="w-full p-3 border border-admin-border rounded-lg bg-white cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-admin-bg file:text-admin-text file:font-medium hover:file:bg-admin-border"
            />
            {isUploading && <p className="text-xs text-admin-muted mt-2 font-medium">Uploading... {uploadProgress}%</p>}
            
            {formData.image && (
              <div className="mt-4 relative group inline-block">
                <img src={formData.image} alt="Preview" className="h-32 w-auto object-cover rounded-lg border border-admin-border" />
                <button 
                  type="button" 
                  onClick={() => setFormData({ ...formData, image: '' })}
                  className="absolute top-2 right-2 bg-admin-danger text-white w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity font-bold cursor-pointer"
                >X</button>
              </div>
            )}
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input 
              type="checkbox" 
              checked={formData.active} 
              onChange={e => setFormData({ ...formData, active: e.target.checked })}
              className="w-5 h-5 rounded border-admin-border text-admin-primary focus:ring-admin-primary"
            />
            <span className="text-sm font-medium text-admin-text">Active (Visible on Storefront)</span>
          </label>
        </div>

        <div className="p-6 border-t border-admin-border bg-admin-bg rounded-b-xl flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg bg-white border border-admin-border text-admin-text font-medium hover:bg-admin-bg transition-colors cursor-pointer">Cancel</button>
          <button type="submit" disabled={isUploading} className="px-5 py-2.5 rounded-lg bg-admin-primary text-white font-medium hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer">Save Collection</button>
        </div>
      </form>
    </div>
  );
}
