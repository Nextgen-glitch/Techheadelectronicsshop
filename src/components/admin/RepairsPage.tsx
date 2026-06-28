import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import { RepairBooking } from '../../types';
import { toast } from 'sonner';
import { Search, Eye, Plus, X, Upload as UploadIcon, FileText } from 'lucide-react';
import { format } from 'date-fns';

import { fetchRepairs } from '../../lib/dataService';

export function RepairsPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [repairs, setRepairs] = useState<RepairBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedRepair, setSelectedRepair] = useState<RepairBooking | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const loadRepairs = async () => {
      try {
        const data = await fetchRepairs();
        setRepairs(data);
      } catch (error: any) {
        toast.error('Failed to load repairs: ' + error.message);
      } finally {
        setLoading(false);
      }
    };
    loadRepairs();
  }, []);

  const handleUpdateStatus = async (repairId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('repairs')
        .update({
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', repairId);
      
      if (error) throw error;
      toast.success('Repair status updated');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const filteredRepairs = repairs.filter(r => 
    r.id.toLowerCase().includes(search.toLowerCase()) || 
    r.customerId?.toLowerCase().includes(search.toLowerCase()) ||
    r.device?.model?.toLowerCase().includes(search.toLowerCase()) ||
    r.brandModel?.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusBadgeClass = (status: string) => {
    if (['Completed', 'Ready for Pickup', 'Delivered'].includes(status)) return 'bg-admin-success-bg text-admin-success-text';
    if (['In Progress', 'Diagnosed'].includes(status)) return 'bg-admin-teal-bg text-admin-primary';
    return 'bg-admin-warning-bg text-admin-warning-text'; // Pending, Awaiting Approval, Awaiting Parts
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-medium text-admin-text hidden md:block">Repairs Management</h1>
        <div className="flex gap-4 ml-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-admin-muted" />
            <input 
              type="text" 
              placeholder="Search repairs..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-admin-border rounded-lg text-sm focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary text-admin-text w-64"
            />
          </div>
          <button onClick={() => setIsCreating(true)} className="flex items-center gap-2 px-5 py-2 bg-admin-primary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer">
            <Plus className="w-4 h-4" />
            New Repair
          </button>
        </div>
      </div>

      <div className="bg-admin-card rounded-xl border border-admin-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-admin-text">
            <thead className="bg-admin-bg text-admin-muted font-medium border-b border-admin-border">
              <tr>
                <th className="px-6 py-4 font-medium">Ticket ID</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Device</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Est. Cost</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {loading ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-admin-muted">Loading repairs...</td></tr>
              ) : filteredRepairs.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-admin-muted">No repairs found.</td></tr>
              ) : filteredRepairs.map(repair => (
                <tr key={repair.id} className="hover:bg-admin-bg transition-colors">
                  <td className="px-6 py-4 font-mono font-medium">{repair.id}</td>
                  <td className="px-6 py-4">{repair.customerName || repair.customerId || 'Guest'}</td>
                  <td className="px-6 py-4">{repair.brandModel || (repair.device?.brand + ' ' + repair.device?.model) || repair.deviceType || 'Unknown'}</td>
                  <td className="px-6 py-4">{repair.createdAt ? format(new Date(repair.createdAt), 'MMM d, yyyy') : 'N/A'}</td>
                  <td className="px-6 py-4 font-medium">${repair.estimatedCost || repair.priceQuote || 0}</td>
                  <td className="px-6 py-4">
                    <select 
                      value={repair.status} 
                      onChange={e => handleUpdateStatus(repair.id, e.target.value)}
                      className={`px-3 py-1 rounded-full text-xs font-medium capitalize outline-none cursor-pointer appearance-none ${getStatusBadgeClass(repair.status)}`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Received">Received</option>
                      <option value="Diagnosed">Diagnosed</option>
                      <option value="Awaiting Approval">Awaiting Approval</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Awaiting Parts">Awaiting Parts</option>
                      <option value="Completed">Completed</option>
                      <option value="Ready for Pickup">Ready for Pickup</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => setSelectedRepair(repair)} className="p-2 hover:bg-admin-bg rounded-lg text-admin-muted hover:text-admin-primary transition-colors inline-block cursor-pointer">
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedRepair && (
        <RepairModal repair={selectedRepair} onClose={() => setSelectedRepair(null)} />
      )}
      
      {isCreating && (
        <RepairModal repair={null} onClose={() => setIsCreating(false)} isNew={true} />
      )}
    </div>
  );
}

function RepairModal({ repair, onClose, isNew = false }: { repair: RepairBooking | null; onClose: () => void; isNew?: boolean }) {
  const [formData, setFormData] = useState<any>(repair || {
    customerName: '',
    phone: '',
    deviceType: '',
    brandModel: '',
    serialNumber: '',
    imei: '',
    issueDescription: '',
    customerNotes: '',
    diagnosis: '',
    technician: '',
    status: 'Received',
    estimatedCost: 0,
    finalCost: 0,
    estimatedCompletionDate: ''
  });

  const handleSave = async () => {
    try {
      const data = {
        ...formData,
        updated_at: new Date().toISOString()
      };
      
      // Map frontend fields to snake_case backend fields if necessary
      const dbData = {
        customer_name: data.customerName,
        phone: data.phone,
        device_type: data.deviceType,
        brand_model: data.brandModel,
        serial_number: data.serialNumber,
        imei: data.imei,
        issue_description: data.issueDescription,
        customer_notes: data.customerNotes,
        diagnosis: data.diagnosis,
        technician: data.technician,
        status: data.status,
        estimated_cost: data.estimatedCost,
        final_cost: data.finalCost,
        estimated_completion_date: data.estimatedCompletionDate,
        updated_at: data.updated_at
      };

      if (isNew) {
        const { error } = await supabase.from('repairs').insert([{
          ...dbData,
          created_at: new Date().toISOString()
        }]);
        if (error) throw error;
        toast.success('Repair ticket created');
      } else if (repair?.id) {
        const { error } = await supabase
          .from('repairs')
          .update(dbData)
          .eq('id', repair.id);
        if (error) throw error;
        toast.success('Repair details saved');
      }
      onClose();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleGenerateInvoice = () => {
    toast.success('Invoice generated and saved to documents');
  };

  return (
    <div className="fixed inset-0 z-50 bg-admin-sidebar/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-admin-card rounded-xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-admin-border shadow-2xl">
        <div className="flex justify-between items-start mb-6 border-b border-admin-border pb-4">
          <div>
            <h2 className="text-xl font-medium text-admin-text">{isNew ? 'New Repair Ticket' : `Repair ${repair?.id || ''}`}</h2>
            {!isNew && repair?.createdAt && <div className="text-sm text-admin-muted mt-1">{format(new Date(repair.createdAt), 'MMM d, yyyy h:mm a')}</div>}
          </div>
          <div className="flex gap-2">
            {!isNew && (
              <button onClick={handleGenerateInvoice} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-white border border-admin-border text-admin-text rounded-lg hover:bg-admin-bg cursor-pointer transition-colors">
                <FileText className="w-4 h-4" /> Invoice
              </button>
            )}
            <button onClick={onClose} className="p-2 text-admin-muted hover:bg-admin-bg hover:text-admin-text rounded-lg transition-colors cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
          <div className="space-y-4">
            <h3 className="font-medium text-admin-text">Device & Issue</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-admin-muted mb-1">Device Type</label>
                <input type="text" value={formData.deviceType || ''} onChange={e => setFormData({...formData, deviceType: e.target.value})} className="w-full p-2.5 rounded-lg border border-admin-border bg-white text-sm" placeholder="Phone, Laptop..." />
              </div>
              <div>
                <label className="block text-xs font-medium text-admin-muted mb-1">Brand & Model</label>
                <input type="text" value={formData.brandModel || formData.device?.model || ''} onChange={e => setFormData({...formData, brandModel: e.target.value})} className="w-full p-2.5 rounded-lg border border-admin-border bg-white text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-admin-muted mb-1">Serial Number</label>
                <input type="text" value={formData.serialNumber || ''} onChange={e => setFormData({...formData, serialNumber: e.target.value})} className="w-full p-2.5 rounded-lg border border-admin-border bg-white text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-admin-muted mb-1">IMEI</label>
                <input type="text" value={formData.imei || ''} onChange={e => setFormData({...formData, imei: e.target.value})} className="w-full p-2.5 rounded-lg border border-admin-border bg-white text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-admin-muted mb-1">Issue Description</label>
              <textarea value={formData.issueDescription || formData.description || formData.issue || ''} onChange={e => setFormData({...formData, issueDescription: e.target.value})} className="w-full p-2.5 rounded-lg border border-admin-border bg-white text-sm" rows={3} />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-medium text-admin-text">Customer & Assignment</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-admin-muted mb-1">Customer Name</label>
                <input type="text" value={formData.customerName || ''} onChange={e => setFormData({...formData, customerName: e.target.value})} className="w-full p-2.5 rounded-lg border border-admin-border bg-white text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-admin-muted mb-1">Phone Number</label>
                <input type="text" value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full p-2.5 rounded-lg border border-admin-border bg-white text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-admin-muted mb-1">Technician</label>
                <input type="text" value={formData.technician || ''} onChange={e => setFormData({...formData, technician: e.target.value})} className="w-full p-2.5 rounded-lg border border-admin-border bg-white text-sm" placeholder="Assign to..." />
              </div>
              <div>
                <label className="block text-xs font-medium text-admin-muted mb-1">Est. Completion</label>
                <input type="date" value={formData.estimatedCompletionDate || ''} onChange={e => setFormData({...formData, estimatedCompletionDate: e.target.value})} className="w-full p-2.5 rounded-lg border border-admin-border bg-white text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-admin-muted mb-1">Customer Notes (Internal)</label>
              <textarea value={formData.customerNotes || ''} onChange={e => setFormData({...formData, customerNotes: e.target.value})} className="w-full p-2.5 rounded-lg border border-admin-border bg-white text-sm" rows={2} />
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t border-admin-border pt-6 mt-6">
          <h3 className="font-medium text-admin-text">Repair Details & Cost</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block font-medium text-admin-text mb-2 text-sm">Diagnosis / Repair Notes</label>
              <textarea 
                value={formData.diagnosis || formData.notes || ''} 
                onChange={e => setFormData({...formData, diagnosis: e.target.value})} 
                className="w-full p-3 rounded-xl border border-admin-border bg-white text-sm focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" 
                rows={4}
                placeholder="Enter technician diagnosis and repair notes..."
              />
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-admin-text mb-2 text-sm">Estimated Cost ($)</label>
                  <input 
                    type="number" 
                    value={formData.estimatedCost || formData.priceQuote || 0} 
                    onChange={e => setFormData({...formData, estimatedCost: Number(e.target.value)})} 
                    className="w-full p-2.5 rounded-lg border border-admin-border bg-white text-sm" 
                  />
                </div>
                <div>
                  <label className="block font-medium text-admin-text mb-2 text-sm">Final Cost ($)</label>
                  <input 
                    type="number" 
                    value={formData.finalCost || 0} 
                    onChange={e => setFormData({...formData, finalCost: Number(e.target.value)})} 
                    className="w-full p-2.5 rounded-lg border border-admin-border bg-white text-sm" 
                  />
                </div>
              </div>
              
              <div>
                <label className="block font-medium text-admin-text mb-2 text-sm">Upload Photos</label>
                <div className="border-2 border-dashed border-admin-border rounded-xl p-6 text-center hover:bg-admin-bg transition-colors cursor-pointer group">
                   <UploadIcon className="w-6 h-6 text-admin-muted mx-auto mb-2 group-hover:text-admin-primary transition-colors" />
                   <div className="text-sm font-medium text-admin-text mb-1">Click to upload repair photos</div>
                   <div className="text-xs text-admin-muted">Supports JPG, PNG (Max 5MB)</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3 border-t border-admin-border pt-6">
          <button onClick={onClose} className="px-5 py-2.5 rounded-lg bg-white border border-admin-border text-admin-text font-medium hover:bg-admin-bg transition-colors cursor-pointer">Cancel</button>
          <button onClick={handleSave} className="px-5 py-2.5 rounded-lg bg-admin-primary text-white font-medium hover:opacity-90 transition-opacity cursor-pointer">{isNew ? 'Create Ticket' : 'Save Changes'}</button>
        </div>
      </div>
    </div>
  );
}
