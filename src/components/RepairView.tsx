import React, { useState, FormEvent } from 'react';
import { Wrench, Check, ArrowRight, ShieldAlert } from 'lucide-react';
import { RepairBooking } from '../types';

interface RepairViewProps {
  onAddBooking: (booking: RepairBooking) => Promise<void>;
  onNavigate: (view: string) => void;
}

export default function RepairView({
  onAddBooking,
  onNavigate
}: RepairViewProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [deviceType, setDeviceType] = useState('');
  const [issue, setIssue] = useState('');
  
  const [submitted, setSubmitted] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !deviceType.trim() || !issue.trim()) {
      setValidationError('Please fill out all required fields.');
      return;
    }

    setValidationError('');
    setIsSubmitting(true);
    
    const ticketCode = `TH-REP-CASE-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).substring(3, 6).toUpperCase()}`;

    const bookingPayload: RepairBooking = {
      id: ticketCode,
      deviceType: deviceType.trim(),
      brandModel: deviceType.trim(), // fallback for old field
      issue: issue.trim(),
      serviceMode: 'Carry-In', // default for old field
      date: new Date().toISOString().split('T')[0], // default for old field
      time: '12:00', // default for old field
      contactName: fullName.trim(),
      contactEmail: email.trim(),
      contactPhone: phone.trim(),
      status: 'Pending',
      priceQuote: 0,
      createdAt: new Date().toISOString(),
      description: issue.trim(),
    };

    try {
      await onAddBooking(bookingPayload);
      setSubmitted(true);
    } catch (err: any) {
      console.error(err);
      setValidationError(err.message || 'Failed to submit repair request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16 text-center space-y-6">
        <div className="w-20 h-20 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="w-10 h-10 text-brand-primary" />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight font-display text-brand-primary-text">
          Your repair request has been received!
        </h2>
        <p className="text-sm text-brand-secondary-text max-w-md mx-auto">
          We'll be in touch shortly to confirm the details and get your device fixed.
        </p>
        <button
          onClick={() => onNavigate('home')}
          className="mt-8 px-8 py-3.5 bg-brand-luxury text-white hover:bg-black/90 text-xs font-bold rounded-full uppercase tracking-wider transition-colors inline-block cursor-pointer"
        >
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div id="repair-booking-view" className="max-w-3xl mx-auto px-5 py-8 md:py-12 space-y-8 text-left">
      <div className="text-center space-y-4 mb-10">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-brand-primary/10 text-brand-primary mb-2">
          <Wrench className="w-6 h-6" />
        </div>
        <h1 className="text-3xl md:text-4.5xl font-extrabold tracking-tight font-display text-brand-primary-text">
          Book a Repair
        </h1>
        <p className="text-sm text-brand-secondary-text max-w-lg mx-auto">
          Fill out the form below and we'll get your device fixed quickly and professionally.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-10 rounded-2xl shadow-sm border border-black/5 space-y-6">
        {validationError && (
          <div className="p-4 bg-red-50 text-red-600 text-xs rounded-xl flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            {validationError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-primary-text uppercase block">Full Name *</label>
            <input 
              type="text" 
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-primary-text uppercase block">Email Address *</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-primary-text uppercase block">Phone Number *</label>
            <input 
              type="tel" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-primary-text uppercase block">Device Type *</label>
            <input 
              type="text" 
              value={deviceType}
              onChange={(e) => setDeviceType(e.target.value)}
              placeholder="e.g. iPhone 12, MacBook Pro"
              required
              className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-brand-primary-text uppercase block">Device Issue / Description *</label>
          <textarea 
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            required
            rows={4}
            placeholder="Describe the problem you are experiencing..."
            className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary resize-y"
          />
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-8 py-3.5 bg-brand-luxury text-white hover:bg-black/90 text-xs font-bold rounded-full uppercase tracking-wider transition-colors flex items-center gap-2 cursor-pointer shadow-md ${isSubmitting ? 'opacity-70 pointer-events-none' : ''}`}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Repair Request'}
            {!isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </form>
    </div>
  );
}
