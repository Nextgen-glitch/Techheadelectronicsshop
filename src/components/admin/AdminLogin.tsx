import React, { useState, FormEvent } from 'react';
import { supabase } from '../../supabaseClient';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { Terminal, Lock } from 'lucide-react';
import { toast } from 'sonner';

export function AdminLogin({ onLogin }: { onLogin: (user: any, role: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isReset, setIsReset] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    if (isReset) {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
        toast.success('Password reset email sent');
        setIsReset(false);
      } catch (error: any) {
        toast.error(error.message);
      }
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      if (!data.user) throw new Error('No user found');

      // Check role in Supabase users table
      const { data: userProfile, error: profileError } = await supabase
        .from('users')
        .select('role')
        .eq('id', data.user.id)
        .single();
      
      if (profileError || !userProfile) {
        await supabase.auth.signOut();
        throw new Error('Access denied. No staff profile found in Supabase.');
      }
      
      const role = userProfile.role;
      if (role !== 'admin' && role !== 'staff') {
        await supabase.auth.signOut();
        throw new Error('Access denied. Insufficient permissions.');
      }
      
      onLogin(data.user, role);
      toast.success('Login successful');
    } catch (error: any) {
      toast.error(error.message || 'Failed to login');
      await supabase.auth.signOut();
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-admin-bg flex items-center justify-center p-4">
      <div className="bg-admin-card p-10 rounded-2xl border border-admin-border max-w-md w-full shadow-lg">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-admin-primary rounded-full flex items-center justify-center text-white mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-medium text-admin-text">Store Manager</h2>
          <p className="text-admin-muted text-sm mt-2">{isReset ? 'Reset your password' : 'Sign in to access admin panel'}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-admin-text mb-1">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
              required
            />
          </div>
          
          {!isReset && (
            <div>
              <label className="block text-sm font-medium text-admin-text mb-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
                required
              />
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 bg-admin-primary text-white font-medium rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer mt-2"
          >
            {loading ? 'Processing...' : (isReset ? 'Send Reset Link' : 'Sign in')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            type="button"
            onClick={() => setIsReset(!isReset)}
            className="text-sm text-admin-muted hover:text-admin-text transition-colors cursor-pointer"
          >
            {isReset ? 'Back to login' : 'Forgot password?'}
          </button>
        </div>
      </div>
    </div>
  );
}
