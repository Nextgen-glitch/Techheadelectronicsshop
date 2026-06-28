import React, { useState, useEffect, FormEvent } from 'react';
import { collection, onSnapshot, doc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { User } from '../../types';
import { toast } from 'sonner';
import { Plus, Edit2, X } from 'lucide-react';
import { format } from 'date-fns';

export function StaffPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [staff, setStaff] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<User | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'users'), (snap) => {
      setStaff(snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as User)));
      setLoading(false);
    }, (error) => {
      toast.error('Failed to load staff: ' + error.message);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-medium text-admin-text hidden md:block">Staff Management</h1>
        <button 
          onClick={() => { setEditingStaff(null); setIsFormOpen(true); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-admin-primary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity ml-auto"
        >
          <Plus className="w-4 h-4" />
          Add staff
        </button>
      </div>

      <div className="bg-admin-card rounded-xl border border-admin-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-admin-text">
            <thead className="bg-admin-bg text-admin-muted font-medium border-b border-admin-border">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Email</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-admin-muted">Loading staff...</td></tr>
              ) : staff.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-admin-muted">No staff found.</td></tr>
              ) : staff.map(member => (
                <tr key={member.uid} className="hover:bg-admin-bg transition-colors">
                  <td className="px-6 py-4 font-medium text-admin-text">{member.name || 'N/A'}</td>
                  <td className="px-6 py-4">{member.email}</td>
                  <td className="px-6 py-4">
                    <span className="capitalize">{member.role}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                      member.status === 'active' ? 'bg-admin-success-bg text-admin-success-text' : 'bg-admin-danger-bg text-admin-danger'
                    }`}>{member.status || 'active'}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => { setEditingStaff(member); setIsFormOpen(true); }} className="p-2 hover:bg-admin-bg rounded-lg text-admin-muted hover:text-admin-primary transition-colors cursor-pointer">
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <StaffModal 
          staff={editingStaff} 
          onClose={() => setIsFormOpen(false)} 
        />
      )}
    </div>
  );
}

function StaffModal({ staff, onClose }: { staff: User | null; onClose: () => void }) {
  const [email, setEmail] = useState(staff?.email || '');
  const [name, setName] = useState(staff?.name || '');
  const [role, setRole] = useState(staff?.role || 'staff');
  const [status, setStatus] = useState(staff?.status || 'active');

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (staff) {
        await updateDoc(doc(db, 'users', staff.uid), {
          name,
          role,
          status
        });
        toast.success('Staff updated');
      } else {
        // Mocking invite since we can't create Auth user cleanly from client without dropping session
        const newUid = `invited_${Date.now()}`;
        await setDoc(doc(db, 'users', newUid), {
          email,
          name,
          role,
          status,
          createdAt: new Date().toISOString()
        });
        toast.success('Staff invitation added (User must sign up with this email)');
      }
      onClose();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-admin-sidebar/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-admin-card rounded-xl p-8 max-w-lg w-full border border-admin-border shadow-2xl">
        <div className="flex justify-between items-center mb-6 border-b border-admin-border pb-4">
          <h2 className="text-xl font-medium text-admin-text">{staff ? 'Edit staff' : 'Add staff'}</h2>
          <button onClick={onClose} className="p-2 text-admin-muted hover:bg-admin-bg hover:text-admin-text rounded-lg transition-colors cursor-pointer"><X className="w-5 h-5"/></button>
        </div>
        
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-admin-text mb-1">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              disabled={!!staff}
              className="w-full p-3 border border-admin-border rounded-lg bg-white text-admin-text focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary disabled:bg-admin-bg disabled:text-admin-muted"
              required
            />
            {!staff && <p className="text-xs text-admin-muted mt-1">User must sign up with this exact email to gain access.</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-admin-text mb-1">Name</label>
            <input 
              type="text" 
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full p-3 border border-admin-border rounded-lg bg-white text-admin-text focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-admin-text mb-1">Role</label>
            <select 
              value={role}
              onChange={e => setRole(e.target.value as 'admin' | 'staff')}
              className="w-full p-3 border border-admin-border rounded-lg bg-white text-admin-text focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
            >
              <option value="staff">Staff (Limited Access)</option>
              <option value="admin">Admin (Full Access)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-admin-text mb-1">Status</label>
            <select 
              value={status}
              onChange={e => setStatus(e.target.value as 'active' | 'disabled')}
              className="w-full p-3 border border-admin-border rounded-lg bg-white text-admin-text focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
            >
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>

          <div className="pt-6 border-t border-admin-border flex justify-end gap-3 mt-8">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg bg-white border border-admin-border text-admin-text font-medium hover:bg-admin-bg transition-colors cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2.5 rounded-lg bg-admin-primary text-white font-medium hover:opacity-90 transition-opacity cursor-pointer">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
