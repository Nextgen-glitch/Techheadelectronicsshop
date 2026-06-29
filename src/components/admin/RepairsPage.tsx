import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import { RepairBooking } from '../../types';
import { toast } from 'sonner';
import { Search, Eye, Plus, X, Upload as UploadIcon, FileText, Check, XCircle } from 'lucide-react';
import { format } from 'date-fns';

import { fetchRepairs, updateRepairStatus } from '../../lib/dataService';

export function RepairsPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [repairs, setRepairs] = useState<RepairBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedRepair, setSelectedRepair] = useState<RepairBooking | null>(null);

  useEffect(() => {
    const loadRepairs = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('repair_bookings')
          .select('*')
          .order('created_at', { ascending: false });
          
        if (error) {
          if (error.code === '42P01') {
            console.warn('Repair bookings table not found. Returning empty list.');
            setRepairs([]);
            return;
          }
          throw error;
        }

        console.log("Repair bookings fetched:", data);

        const mappedData: RepairBooking[] = (data || []).map((item: any) => {
          let parsedNotes: any = {};
          try {
            if (item.notes && item.notes.startsWith('{')) {
              parsedNotes = JSON.parse(item.notes);
            } else if (item.notes) {
              const nameMatch = item.notes.match(/Name:\s*(.*)/);
              const emailMatch = item.notes.match(/Email:\s*(.*)/);
              const phoneMatch = item.notes.match(/Phone:\s*(.*)/);
              const deliveryMatch = item.notes.match(/Delivery Date:\s*(.*)/i);
              if (nameMatch) parsedNotes.contact_name = nameMatch[1].trim();
              if (emailMatch) parsedNotes.contact_email = emailMatch[1].trim();
              if (phoneMatch) parsedNotes.contact_phone = phoneMatch[1].trim();
              if (deliveryMatch) parsedNotes.delivery_date = deliveryMatch[1].trim();
            }
          } catch (e) {
            // ignore
          }

          return {
            id: item.booking_number || item.case_id || item.id,
            deviceType: item.device_type,
            brandModel: item.brand || item.model || item.brand_model,
            issue: item.problem_description || item.issue,
            serviceMode: parsedNotes.service_mode || item.service_mode,
            date: parsedNotes.scheduled_date || item.scheduled_date || item.date,
            time: parsedNotes.scheduled_time || item.scheduled_time || item.time,
            contactName: item.contact_name || parsedNotes.contact_name || 'Unknown Customer',
            contactEmail: item.contact_email || parsedNotes.contact_email || '',
            contactPhone: item.contact_phone || parsedNotes.contact_phone || '',
            notes: item.notes,
            status: item.status,
            priceQuote: item.estimated_cost || item.price_quote || 0,
            createdAt: item.created_at,
            description: item.problem_description || item.description,
            deliveryDate: item.delivery_date || parsedNotes.delivery_date || ''
          };
        });

        setRepairs(mappedData);
      } catch (error: any) {
        toast.error('Failed to load repairs: ' + error.message);
      } finally {
        setLoading(false);
      }
    };
    loadRepairs();
  }, []);

  const handleUpdateStatus = async (repairId: string, newStatus: string, deliveryDate?: string) => {
    try {
      await updateRepairStatus(repairId, newStatus, deliveryDate);
      toast.success('Repair status updated');
      
      setRepairs(repairs.map(r => r.id === repairId ? { 
        ...r, 
        status: newStatus, 
        deliveryDate: deliveryDate !== undefined ? deliveryDate : r.deliveryDate 
      } : r));
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const filteredRepairs = repairs.filter(r => {
    // 1. Search Query Filter
    const matchesSearch = 
      r.id.toLowerCase().includes(search.toLowerCase()) || 
      (r.contactName || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.contactEmail || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.contactPhone || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.deviceType || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.issue || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.description || '').toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    // 2. Date Range Filter
    if (r.createdAt) {
      const itemDateStr = r.createdAt.split('T')[0]; // "YYYY-MM-DD"
      if (startDate && itemDateStr < startDate) return false;
      if (endDate && itemDateStr > endDate) return false;
    } else if (r.date) {
      if (startDate && r.date < startDate) return false;
      if (endDate && r.date > endDate) return false;
    }

    return true;
  });

  const getStatusBadgeClass = (status: string) => {
    if (['Done', 'Completed'].includes(status)) return 'bg-admin-success-bg text-admin-success-text';
    if (['In Progress', 'Accepted'].includes(status)) return 'bg-admin-teal-bg text-admin-primary';
    if (status === 'Declined') return 'bg-admin-danger-bg text-admin-danger';
    return 'bg-admin-warning-bg text-admin-warning-text'; // Pending
  };

  const pendingCount = repairs.filter(r => r.status === 'Pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-medium text-admin-text hidden md:block">Repairs Management</h1>
          {pendingCount > 0 && (
            <span className="bg-admin-warning-bg text-admin-warning-text px-3 py-1 rounded-full text-xs font-bold border border-orange-200">
              {pendingCount} New Request{pendingCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 items-stretch sm:items-center">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-admin-muted" />
            <input 
              type="text" 
              placeholder="Search repairs..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-admin-border rounded-lg text-sm focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary text-admin-text w-full sm:w-64"
            />
          </div>
          
          <div className="flex items-center gap-2 border border-admin-border bg-white rounded-lg px-3 py-1.5 text-sm text-admin-text">
            <span className="text-xs font-medium text-admin-muted">From:</span>
            <input 
              type="date" 
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="bg-transparent border-none outline-none text-xs text-admin-text cursor-pointer focus:ring-0 p-0"
            />
          </div>

          <div className="flex items-center gap-2 border border-admin-border bg-white rounded-lg px-3 py-1.5 text-sm text-admin-text">
            <span className="text-xs font-medium text-admin-muted">To:</span>
            <input 
              type="date" 
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="bg-transparent border-none outline-none text-xs text-admin-text cursor-pointer focus:ring-0 p-0"
            />
          </div>

          {(startDate || endDate) && (
            <button 
              onClick={() => { setStartDate(''); setEndDate(''); }}
              className="px-3 py-2 bg-admin-danger-bg text-admin-danger hover:bg-admin-danger hover:text-white rounded-lg transition-colors text-xs font-medium cursor-pointer flex items-center gap-1"
              title="Clear Date Filters"
            >
              <X className="w-3.5 h-3.5" /> Clear Filters
            </button>
          )}
        </div>
      </div>

      <div className="bg-admin-card rounded-xl border border-admin-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-admin-text">
            <thead className="bg-admin-bg text-admin-muted font-medium border-b border-admin-border">
              <tr>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Device Type</th>
                <th className="px-6 py-4 font-medium">Issue</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-admin-muted">Loading repairs...</td></tr>
              ) : filteredRepairs.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-admin-muted">No repairs found.</td></tr>
              ) : filteredRepairs.map(repair => (
                <tr key={repair.id} className="hover:bg-admin-bg transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium">{repair.contactName}</div>
                    <div className="text-xs text-admin-muted mt-1">{repair.contactEmail}</div>
                    <div className="text-xs text-admin-muted">{repair.contactPhone}</div>
                  </td>
                  <td className="px-6 py-4">{repair.deviceType || repair.brandModel || 'Unknown'}</td>
                  <td className="px-6 py-4">
                    <div className="max-w-[200px] truncate">{repair.issue || repair.description || 'Unknown'}</div>
                  </td>
                  <td className="px-6 py-4">{repair.createdAt ? format(new Date(repair.createdAt), 'MMM d, yyyy') : repair.date}</td>
                  <td className="px-6 py-4">
                    <select 
                      value={repair.status} 
                      onChange={e => {
                        const newStatus = e.target.value;
                        if (['Accepted', 'In Progress', 'Done'].includes(newStatus)) {
                          setSelectedRepair({ ...repair, status: newStatus });
                        } else {
                          handleUpdateStatus(repair.id, newStatus);
                        }
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-medium capitalize outline-none cursor-pointer appearance-none ${getStatusBadgeClass(repair.status)}`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Accepted">Accepted</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                      <option value="Declined">Declined</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right flex justify-end gap-2 items-center">
                    {repair.status === 'Pending' && (
                      <>
                        <button onClick={() => setSelectedRepair({ ...repair, status: 'Accepted' })} className="p-1.5 bg-admin-teal-bg text-admin-primary hover:bg-admin-primary hover:text-white rounded transition-colors cursor-pointer" title="Accept Request">
                          <Check className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleUpdateStatus(repair.id, 'Declined')} className="p-1.5 bg-admin-danger-bg text-admin-danger hover:bg-admin-danger hover:text-white rounded transition-colors cursor-pointer" title="Decline Request">
                          <XCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <button onClick={() => setSelectedRepair(repair)} className="p-2 hover:bg-admin-bg rounded-lg text-admin-muted hover:text-admin-primary transition-colors inline-block cursor-pointer ml-2">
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
        <RepairModal repair={selectedRepair} onClose={() => setSelectedRepair(null)} onUpdateStatus={handleUpdateStatus} />
      )}
    </div>
  );
}

function RepairModal({ 
  repair, 
  onClose, 
  onUpdateStatus 
}: { 
  repair: RepairBooking; 
  onClose: () => void; 
  onUpdateStatus: (id: string, status: string, deliveryDate?: string) => void 
}) {
  const [localStatus, setLocalStatus] = useState(repair.status);
  const [deliveryDate, setDeliveryDate] = useState(repair.deliveryDate || '');

  const handleSave = () => {
    onUpdateStatus(repair.id, localStatus, ['Accepted', 'In Progress', 'Done'].includes(localStatus) ? deliveryDate : undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-admin-sidebar/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-admin-card rounded-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-admin-border shadow-2xl">
        <div className="flex justify-between items-start mb-6 border-b border-admin-border pb-4">
          <div>
            <h2 className="text-xl font-medium text-admin-text">Repair Ticket {repair.id}</h2>
            {repair.createdAt && <div className="text-sm text-admin-muted mt-1">{format(new Date(repair.createdAt), 'MMM d, yyyy h:mm a')}</div>}
          </div>
          <button onClick={onClose} className="p-2 text-admin-muted hover:bg-admin-bg hover:text-admin-text rounded-lg transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
          <div className="space-y-4">
            <h3 className="font-medium text-admin-text border-b border-admin-border pb-2">Customer Details</h3>
            <div>
              <label className="block text-xs font-medium text-admin-muted mb-1">Customer Name</label>
              <div className="font-medium">{repair.contactName}</div>
            </div>
            <div>
              <label className="block text-xs font-medium text-admin-muted mb-1">Email</label>
              <div className="font-medium">{repair.contactEmail}</div>
            </div>
            <div>
              <label className="block text-xs font-medium text-admin-muted mb-1">Phone Number</label>
              <div className="font-medium">{repair.contactPhone}</div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-medium text-admin-text border-b border-admin-border pb-2">Device & Issue</h3>
            <div>
              <label className="block text-xs font-medium text-admin-muted mb-1">Device Type</label>
              <div className="font-medium">{repair.deviceType}</div>
            </div>
            <div>
              <label className="block text-xs font-medium text-admin-muted mb-1">Issue / Description</label>
              <div className="text-sm bg-admin-bg p-3 rounded-lg border border-admin-border whitespace-pre-wrap">
                {repair.issue || repair.description}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t border-admin-border pt-6 mt-6">
          <h3 className="font-medium text-admin-text">Status & Delivery Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-admin-muted">Fulfillment Status</label>
              <select 
                value={localStatus} 
                onChange={e => setLocalStatus(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-admin-border bg-white text-sm font-medium focus:outline-none focus:border-admin-primary text-admin-text cursor-pointer"
              >
                <option value="Pending">Pending</option>
                <option value="Accepted">Accepted (Approved)</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done (Ready for Pickup)</option>
                <option value="Declined">Declined</option>
              </select>
            </div>

            {['Accepted', 'In Progress', 'Done'].includes(localStatus) && (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-admin-muted">Delivery / Ready Date</label>
                <input 
                  type="date" 
                  value={deliveryDate}
                  onChange={e => setDeliveryDate(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-admin-border bg-white text-sm font-medium focus:outline-none focus:border-admin-primary text-admin-text cursor-pointer"
                />
              </div>
            )}
          </div>
          
          <div className="mt-4 p-4 bg-admin-bg rounded-lg border border-admin-border text-sm text-admin-muted">
            <p><strong>Note:</strong> Saving will update the customer tracking status. An approval email with the delivery date will be sent in background stubs.</p>
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3 border-t border-admin-border pt-6">
          <button onClick={onClose} className="px-5 py-2.5 rounded-lg bg-white border border-admin-border text-admin-text font-medium hover:bg-admin-bg transition-colors cursor-pointer">Cancel</button>
          <button onClick={handleSave} className="px-5 py-2.5 rounded-lg bg-admin-sidebar text-white font-medium hover:bg-admin-sidebar/80 transition-colors cursor-pointer">Save Changes</button>
        </div>
      </div>
    </div>
  );
}
