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
  const [generatedTicketCode, setGeneratedTicketCode] = useState('');
  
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
    
    const ticketCode = `REP-${Math.floor(100000 + Math.random() * 900000)}`;
    setGeneratedTicketCode(ticketCode);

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
        <p className="text-sm text-brand-secondary-text max-w-lg mx-auto leading-relaxed">
          Our technician will call or message you shortly to discuss your repair details and next steps.
        </p>
        <div className="p-6 bg-white border border-black/5 rounded-2xl max-w-md mx-auto space-y-3 shadow-sm">
          <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider block">Your Repair Booking Reference</span>
          <div className="font-mono text-2xl font-black text-[#111111] tracking-wider select-all">{generatedTicketCode}</div>
          <p className="text-xs text-brand-secondary-text leading-relaxed">
            Please save this reference number. You can use it along with your email address to check live status updates at any time.
          </p>
        </div>
        <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
          <button
            onClick={() => onNavigate('tracking')}
            className="px-6 py-3.5 bg-brand-primary text-white hover:bg-brand-hover text-xs font-bold rounded-full uppercase tracking-wider transition-all cursor-pointer shadow-md flex-1"
          >
            Track Repair Status
          </button>
          <button
            onClick={() => onNavigate('home')}
            className="px-6 py-3.5 bg-neutral-100 hover:bg-neutral-250 text-stone-900 text-xs font-bold rounded-full uppercase tracking-wider transition-all cursor-pointer border border-black/5 flex-1"
          >
            Return Home
          </button>
        </div>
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
