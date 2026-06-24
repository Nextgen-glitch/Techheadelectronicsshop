import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, updateDoc, doc, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { RepairBooking } from '../../types';
import { toast } from 'sonner';
import { Search, Eye, Plus, X } from 'lucide-react';
import { format } from 'date-fns';

export function RepairsPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [repairs, setRepairs] = useState<RepairBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedRepair, setSelectedRepair] = useState<RepairBooking | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'repairs'), (snap) => {
      setRepairs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as RepairBooking)));
      setLoading(false);
    }, (error) => {
      toast.error('Failed to load repairs: ' + error.message);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleUpdateStatus = async (repairId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'repairs', repairId), {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
      toast.success('Repair status updated');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const filteredRepairs = repairs.filter(r => 
    r.id.toLowerCase().includes(search.toLowerCase()) || 
    r.customerId?.toLowerCase().includes(search.toLowerCase()) ||
    r.device.model.toLowerCase().includes(search.toLowerCase())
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
          <button className="flex items-center gap-2 px-5 py-2 bg-admin-primary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer">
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
                  <td className="px-6 py-4">{repair.customerId || 'Guest'}</td>
                  <td className="px-6 py-4">{repair.device.brand} {repair.device.model}</td>
                  <td className="px-6 py-4">{repair.createdAt ? format(new Date(repair.createdAt), 'MMM d, yyyy') : 'N/A'}</td>
                  <td className="px-6 py-4 font-medium">${repair.estimatedCost || 0}</td>
                  <td className="px-6 py-4">
                    <select 
                      value={repair.status} 
                      onChange={e => handleUpdateStatus(repair.id, e.target.value)}
                      className={`px-3 py-1 rounded-full text-xs font-medium capitalize outline-none cursor-pointer appearance-none ${getStatusBadgeClass(repair.status)}`}
                    >
                      <option value="Pending">Pending</option>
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
    </div>
  );
}

function RepairModal({ repair, onClose }: { repair: RepairBooking; onClose: () => void }) {
  const [diagnosis, setDiagnosis] = useState(repair.diagnosis || '');
  const [estimatedCost, setEstimatedCost] = useState(repair.estimatedCost || 0);

  const handleSave = async () => {
    try {
      await updateDoc(doc(db, 'repairs', repair.id), {
        diagnosis,
        estimatedCost,
        updatedAt: new Date().toISOString()
      });
      toast.success('Repair details saved');
      onClose();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-admin-sidebar/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-admin-card rounded-xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-admin-border shadow-2xl">
        <div className="flex justify-between items-start mb-6 border-b border-admin-border pb-4">
          <div>
            <h2 className="text-xl font-medium text-admin-text">Repair {repair.id}</h2>
            <div className="text-sm text-admin-muted mt-1">{repair.createdAt ? format(new Date(repair.createdAt), 'MMM d, yyyy h:mm a') : 'N/A'}</div>
          </div>
          <button onClick={onClose} className="p-2 text-admin-muted hover:bg-admin-bg hover:text-admin-text rounded-lg transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
          <div>
            <h3 className="font-medium text-admin-text mb-3">Device info</h3>
            <div className="text-sm text-admin-text bg-admin-bg p-4 rounded-xl border border-admin-border space-y-2">
              <p><span className="text-admin-muted">Brand:</span> {repair.device.brand}</p>
              <p><span className="text-admin-muted">Model:</span> {repair.device.model}</p>
              <p><span className="text-admin-muted">Issue type:</span> {repair.issueType}</p>
              <p><span className="text-admin-muted">Description:</span> {repair.description}</p>
            </div>
          </div>
          <div>
            <h3 className="font-medium text-admin-text mb-3">Customer info</h3>
            <div className="text-sm text-admin-text bg-admin-bg p-4 rounded-xl border border-admin-border space-y-2">
              <p><span className="text-admin-muted">Customer ID:</span> {repair.customerId || 'Guest'}</p>
              <p><span className="text-admin-muted">Priority:</span> <span className="font-medium">{repair.priority}</span></p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block font-medium text-admin-text mb-2 text-sm">Diagnosis notes</label>
            <textarea 
              value={diagnosis} 
              onChange={e => setDiagnosis(e.target.value)} 
              className="w-full p-4 rounded-xl border border-admin-border bg-white text-admin-text focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" 
              rows={4}
              placeholder="Enter technician diagnosis..."
            />
          </div>
          <div>
            <label className="block font-medium text-admin-text mb-2 text-sm">Estimated cost ($)</label>
            <input 
              type="number" 
              value={estimatedCost} 
              onChange={e => setEstimatedCost(Number(e.target.value))} 
              className="w-full p-3 rounded-xl border border-admin-border bg-white text-admin-text focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary" 
            />
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3 border-t border-admin-border pt-6">
          <button onClick={onClose} className="px-5 py-2.5 rounded-lg bg-white border border-admin-border text-admin-text font-medium hover:bg-admin-bg transition-colors cursor-pointer">Cancel</button>
          <button onClick={handleSave} className="px-5 py-2.5 rounded-lg bg-admin-primary text-white font-medium hover:opacity-90 transition-opacity cursor-pointer">Save changes</button>
        </div>
      </div>
    </div>
  );
}
