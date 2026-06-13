/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Wrench, Smartphone, Laptop, Tablet, Gamepad, Zap, AlertTriangle, 
  Settings, Clock, Sparkles, ShieldAlert, ArrowLeft, ArrowRight,
  MapPin, Check, Mail, Phone, Clipboard, HelpCircle
} from 'lucide-react';
import { RepairBooking } from '../types';

interface RepairViewProps {
  onAddBooking: (booking: RepairBooking) => void;
  onNavigate: (view: string) => void;
}

export default function RepairView({
  onAddBooking,
  onNavigate
}: RepairViewProps) {
  // repair steps: 1 = Category, 2 = Details, 3 = Service Mode / Time, 4 = Contact, 5 = Review / Confirmed
  const [step, setStep] = useState<number>(1);

  // Booking attributes
  const [deviceType, setDeviceType] = useState('Phones');
  const [brandModel, setBrandModel] = useState('');
  const [issue, setIssue] = useState('Screen Glass Replacement');
  const [serviceMode, setServiceMode] = useState<'Carry-In' | 'Mail-In' | 'Home Visit'>('Carry-In');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [notes, setNotes] = useState('');

  // Generated attributes
  const [generatedCaseId, setGeneratedCaseId] = useState('');
  const [validationError, setValidationError] = useState('');

  // Price estimate algorithm
  const estimatedPriceQuote = useMemo(() => {
    let base = 60; // base diagnostics
    if (deviceType === 'Laptops') base += 80;
    if (deviceType === 'Gaming') base += 50;
    
    if (issue.includes('Screen')) base += 120;
    else if (issue.includes('Battery')) base += 40;
    else if (issue.includes('Water')) base += 150;
    else if (issue.includes('Software')) base += 25;

    if (serviceMode === 'Home Visit') base += 45; // traveling fee

    return base;
  }, [deviceType, issue, serviceMode]);

  // Form submission blocks
  const handleStep1Submit = () => {
    setValidationError('');
    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandModel.trim()) {
      setValidationError('Please configure a specific brand and product model name.');
      return;
    }
    setValidationError('');
    setStep(3);
  };

  const handleStep3Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) {
      setValidationError('Please choose an engineering arrival date and block timing.');
      return;
    }
    setValidationError('');
    setStep(4);
  };

  const handleStep4Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactPhone.trim()) {
      setValidationError('Please complete primary client contact channels.');
      return;
    }

    setValidationError('');
    
    // Generate technical case citation
    const ticketCode = `TH-REP-CASE-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).substring(3, 6).toUpperCase()}`;
    setGeneratedCaseId(ticketCode);

    const bookingPayload: RepairBooking = {
      id: ticketCode,
      deviceType,
      brandModel,
      issue,
      serviceMode,
      date,
      time,
      contactName,
      contactEmail,
      contactPhone,
      notes: notes.trim() || undefined,
      status: 'Pending',
      priceQuote: estimatedPriceQuote
    };

    onAddBooking(bookingPayload);
    setStep(5); // Show customized success ticket
  };

  const handleConclude = () => {
    onNavigate('home');
  };

  return (
    <div id="repair-booking-view" className="max-w-4xl mx-auto px-5 py-8 md:py-12 space-y-8 text-left">
      
      {/* Visual compact repair hero */}
      {step < 5 && (
        <div className="relative bento-card border-none bg-brand-luxury text-white p-8 md:p-12 shadow-heavy overflow-hidden">
          {/* White Dot Pattern overlay */}
          <div className="absolute inset-0 dot-pattern-white pointer-events-none" />
          
          {/* Subtle diagnostics grid */}
          <div className="absolute top-1/2 right-10 -translate-y-1/2 w-[220px] h-[220px] bg-red-500/10 rounded-full blur-[80px] pointer-events-none" />
          
          <div className="space-y-3 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/5 text-[10px] font-bold uppercase tracking-wider text-[#FF5C5C]">
              <Wrench className="w-3.5 h-3.5" />
              Need Help? Book a Repair
            </div>
            
            <h1 className="text-3xl md:text-4.5xl font-extrabold tracking-tight font-display leading-[1.12]">
              Book a Repair
            </h1>
            
            <p className="text-xs md:text-sm text-gray-300 max-w-xl leading-relaxed">
              Get your device fixed quickly. We repair broken screens, replace dead batteries, clean water damage, and fix charging ports right in our store.
            </p>
          </div>
        </div>
      )}

      {/* STEP 1: DEVICE TYPE SELECTION */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-brand-primary-text font-display">Step 1: What device needs help?</h2>
            <p className="text-xs text-brand-secondary-text">Tell us the type of device you want us to repair.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { id: 'Phones', label: 'Phones', desc: 'Screens, charging ports, and battery swaps', icon: Smartphone, color: 'text-rose-500' },
              { id: 'Laptops', label: 'Laptops', desc: 'Battery replacements, fan issues, and diagnostics', icon: Laptop, color: 'text-indigo-500' },
              { id: 'Tablets', label: 'Tablets', desc: 'Cracked screens, glass repairs, and calibration', icon: Tablet, color: 'text-emerald-500' },
              { id: 'Gaming', label: 'Gaming Gear', desc: 'Console cleaning, stuck buttons, and power issues', icon: Gamepad, color: 'text-orange-500' },
            ].map((opt) => {
              const active = deviceType === opt.id;
              const IconComp = opt.icon;
              return (
                <button
                  key={opt.id}
                  onClick={() => setDeviceType(opt.id)}
                  className={`p-5 rounded-[24px] border text-left space-y-4 hover:shadow-premium duration-200 cursor-pointer ${
                    active 
                      ? 'border-brand-primary bg-white shadow-premium ring-1 ring-brand-primary' 
                      : 'border-black/5 bg-[#FAFAF8] text-brand-secondary-text'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl bg-white flex items-center justify-center border font-semibold ${opt.color}`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-brand-primary-text font-display">{opt.label}</h3>
                    <p className="text-[10px] text-brand-muted mt-1 leading-normal">{opt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={handleStep1Submit}
              className="px-8 py-3.5 bg-brand-luxury text-white hover:bg-black/90 text-xs font-bold rounded-full active:scale-95 transition-transform flex items-center gap-1 shadow-md cursor-pointer"
            >
              Next step
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: DETAILS DESCRIPTION */}
      {step === 2 && (
        <form onSubmit={handleStep2Submit} className="relative bento-card bg-white p-6 md:p-8 space-y-6 overflow-hidden">
          {/* Bento Dot Pattern Background */}
          <div className="absolute inset-0 dot-pattern pointer-events-none" />
          
          <div className="space-y-1 relative z-10">
            <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Step 2 of 4</span>
            <h2 className="text-lg font-bold text-brand-primary-text font-display">Tell us about the issue</h2>
            <p className="text-xs text-brand-secondary-text">Tell us the brand name and what needs fixing.</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-primary-text uppercase block">Device Brand and Model</label>
              <input 
                type="text" 
                value={brandModel}
                onChange={(e) => setBrandModel(e.target.value)}
                placeholder="e.g., iPhone 15, MacBook Pro 2022" 
                required
                className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-primary-text uppercase block">What is the main problem?</label>
                <select
                  value={issue}
                  onChange={(e) => setIssue(e.target.value)}
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs font-bold text-brand-primary-text focus:outline-none"
                >
                  <option value="Screen Glass Replacement">Broken screen or glass repair</option>
                  <option value="Lithium Battery swap">Battery replacement</option>
                  <option value="Motherboard Power Service">Water damage or won't turn on</option>
                  <option value="Fluid Oxidation clean">Charging port won't work</option>
                  <option value="Software flash diagnostic">Software crashes or updates</option>
                </select>
              </div>

              <div className="space-y-2 text-xs">
                <span className="font-bold text-brand-primary-text uppercase block">Estimated Price</span>
                <div className="p-3 rounded-xl bg-orange-50/50 border border-orange-200 font-mono text-base font-extrabold text-brand-primary-text mt-1">
                  ${estimatedPriceQuote} <span className="text-[10px] font-sans text-brand-muted font-normal uppercase tracking-wider">Parts and labor included</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-left">
              <label className="text-xs font-bold text-brand-primary-text uppercase block">Other notes (optional)</label>
              <textarea 
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe any other problems or how it happened..." 
                className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none"
              />
            </div>
          </div>

          {validationError && <div className="text-xs font-bold text-brand-error">{validationError}</div>}

          <div className="flex gap-3 pt-2">
            <button 
              type="button" 
              onClick={() => setStep(1)}
              className="flex-1 py-3.5 border border-black/10 text-brand-primary-text text-xs font-bold rounded-full text-center"
            >
              Back
            </button>
            <button 
              type="submit"
              className="flex-[2] py-3.5 bg-brand-luxury text-white hover:bg-black/90 text-xs font-bold rounded-full text-center active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              Choose Service Mode
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: SERVICE MODE & SCHEDULE TIMING */}
      {step === 3 && (
        <form onSubmit={handleStep3Submit} className="relative bento-card bg-white p-6 md:p-8 space-y-6 overflow-hidden">
          {/* Bento Dot Pattern Background */}
          <div className="absolute inset-0 dot-pattern pointer-events-none" />
          
          <div className="space-y-1 relative z-10">
            <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Step 3 of 4</span>
            <h2 className="text-lg font-bold text-brand-primary-text font-display">How should we service your device?</h2>
            <p className="text-xs text-brand-secondary-text">Choose whether you want to drop it off or mail it with ease.</p>
          </div>

          {/* Mode selections */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { mode: 'Carry-In', desc: 'Bring it to us', sub: 'takes about 45 minutes' },
              { mode: 'Mail-In', desc: 'Mail it to us', sub: 'takes about 3 to 5 days' },
              { mode: 'Home Visit', desc: 'We come to you', sub: 'additional fee applies' },
            ].map((opt) => {
              const active = serviceMode === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  onClick={() => setServiceMode(opt.mode as any)}
                  className={`p-4 rounded-xl border text-left text-xs space-y-1.5 cursor-pointer duration-150 ${
                    active ? 'border-brand-primary bg-neutral-50/50 text-stone-900 ring-1 ring-brand-primary' : 'border-black/5 bg-[#FAFAF8]'
                  }`}
                >
                  <div className="flex justify-between items-center text-xs font-bold text-stone-900">
                    <span>{opt.mode}</span>
                    {active && <Check className="w-4 h-4 text-emerald-600 shrink-0 select-none" />}
                  </div>
                  <p className="text-[10px] text-brand-secondary-text leading-relaxed">{opt.desc}</p>
                  <span className="inline-block text-[9px] font-extrabold uppercase bg-white px-1.5 py-0.5 border border-black/[0.04] rounded text-brand-muted font-mono">{opt.sub}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-2 text-left">
              <label className="text-xs font-bold text-brand-primary-text uppercase block">Choose a date</label>
              <input 
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs font-semibold text-brand-primary-text focus:outline-none"
              />
            </div>
            
            <div className="space-y-2 text-left">
              <label className="text-xs font-bold text-brand-primary-text uppercase block">Choose a time slot</label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs font-bold text-brand-primary-text focus:outline-none"
              >
                <option value="">Select a time...</option>
                <option value="Morning (08:30 - 12:00)">Morning (08:30am - 12:00pm)</option>
                <option value="Midday (12:00 - 15:30)">Afternoon (12:00pm - 03:30pm)</option>
                <option value="Late Afternoon (15:30 - 18:30)">Evening (03:30pm - 06:30pm)</option>
              </select>
            </div>
          </div>

          {validationError && <div className="text-xs font-bold text-brand-error">{validationError}</div>}

          <div className="flex gap-3 pt-2">
            <button 
              type="button" 
              onClick={() => setStep(2)}
              className="flex-1 py-3.5 border border-black/10 text-brand-primary-text text-xs font-bold rounded-full text-center"
            >
              Back
            </button>
            <button 
              type="submit"
              className="flex-[2] py-3.5 bg-brand-luxury text-white hover:bg-black/90 text-xs font-bold rounded-full text-center active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              Tell us how to reach you
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          </div>
        </form>
      )}

      {/* STEP 4: CONTACT INFORMATION */}
      {step === 4 && (
        <form onSubmit={handleStep4Submit} className="relative bento-card bg-white p-6 md:p-8 space-y-6 overflow-hidden">
          {/* Bento Dot Pattern Background */}
          <div className="absolute inset-0 dot-pattern pointer-events-none" />
          
          <div className="space-y-1 relative z-10">
            <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Step 4 of 4</span>
            <h2 className="text-lg font-bold text-brand-primary-text font-display">Your Contact Details</h2>
            <p className="text-xs text-brand-secondary-text">Please enter your details so we can update you on your repair.</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-primary-text uppercase block">Your Full Name</label>
              <input 
                type="text" 
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Jane Montgomery" 
                required
                className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-primary-text uppercase block">Your Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
                  <input 
                    type="email" 
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="jane@creativestudios.com" 
                    required
                    className="w-full bg-[#FAFAF8] border border-black/10 py-3.5 pl-11 pr-4 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-primary-text uppercase block">Your Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
                  <input 
                    type="tel" 
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+1 (555) 902-8324" 
                    required
                    className="w-full bg-[#FAFAF8] border border-black/10 py-3.5 pl-11 pr-4 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          {validationError && <div className="text-xs font-bold text-brand-error">{validationError}</div>}

          {/* Secure details quote block */}
          <div className="p-5 border border-dashed border-red-200 bg-red-50/10 rounded-[20px] text-xs space-y-2">
            <span className="font-extrabold text-[#111111] uppercase tracking-wider flex items-center gap-1 inline-block">
              <ShieldAlert className="w-4 h-4 text-[#FF5C5C]" />
              Repair Details
            </span>
            <p className="text-brand-secondary-text leading-normal">
              By booking this repair, your device will be assigned to a friendly expert helper. The estimate is a guide, and we will confirm the final price once we take a look.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button 
              type="button" 
              onClick={() => setStep(3)}
              className="flex-1 py-4 border border-black/10 text-brand-primary-text text-xs font-bold rounded-full text-center"
            >
              Back
            </button>
            <button 
              type="submit"
              id="repair-submit-booking-btn"
              className="flex-[2] py-4 bg-[#FF5C5C] text-white hover:bg-rose-600 text-xs font-extrabold rounded-full text-center active:scale-95 transition-all shadow-heavy flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Book My Repair — ${estimatedPriceQuote}
            </button>
          </div>
        </form>
      )}

      {/* STEP 5: REGISTRATION SUCCESS TICKET */}
      {step === 5 && (
        <div className="relative bento-card bg-[#FAFAF8] p-6 sm:p-12 text-center max-w-2xl mx-auto space-y-8 overflow-hidden text-left">
          {/* Bento Dot Pattern Background */}
          <div className="absolute inset-0 dot-pattern pointer-events-none" />
          
          <div className="space-y-3 text-center relative z-10">
            <div className="w-[72px] h-[72px] bg-red-100 rounded-full flex items-center justify-center mx-auto text-[#FF5C5C] shadow-inner">
              <Clipboard className="w-9 h-9 text-red-600 animate-pulse" />
            </div>
            
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-brand-electric uppercase tracking-widest">REPAIR BOOKED</span>
              <h1 className="text-3xl font-extrabold text-[#111111] font-display">Repair Request Received</h1>
              <p className="text-xs text-brand-secondary-text">We received your request. A friendly helper will look at your device soon.</p>
            </div>
          </div>

          {/* Ticket Specs invoice */}
          <div className="bg-white rounded-[24px] border border-black/5 p-6 space-y-4 text-xs">
            <div className="flex justify-between items-baseline border-b border-black/5 pb-3">
              <span className="font-bold text-brand-secondary-text uppercase tracking-wider">Repair Ticket</span>
              <span className="font-mono font-bold text-stone-900 text-sm">{generatedCaseId}</span>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between">
                <span>Device Type</span>
                <span className="font-semibold text-[#111111]">{brandModel} ({deviceType})</span>
              </div>
              <div className="flex justify-between">
                <span>What needs fixing</span>
                <span className="font-semibold text-[#111111]">{issue}</span>
              </div>
              <div className="flex justify-between">
                <span>Service Mode</span>
                <span className="font-semibold text-brand-luxury bg-brand-soft border border-black/10 px-2 py-0.5 rounded text-[10px]">{serviceMode}</span>
              </div>
              <div className="flex justify-between">
                <span>Scheduled Time</span>
                <span className="font-semibold text-brand-electric">{date} @ {time}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Price</span>
                <span className="font-mono font-bold text-stone-900 text-sm">${estimatedPriceQuote}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-black/5 flex items-center gap-3 text-stone-800 text-[11px] leading-relaxed">
              <MapPin className="w-5 h-5 text-brand-muted shrink-0" />
              <span>Repair Location: <b>TechHead Workshop, 100 Electronics Ave, Suite 300 (Carry-In details sent to {contactEmail})</b></span>
            </div>
          </div>

          <div className="p-4 bg-red-50/20 border border-dashed border-[#FF5C5C]/20 rounded-xl text-xs text-brand-secondary-text text-left leading-relaxed">
            🔍 <span className="font-bold text-brand-primary-text">Want to see your repair status?</span> Go to the <b>Account</b> tab to check status updates on your repair.
          </div>

          {/* Nav buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2 col-span-2">
            <button
              onClick={() => onNavigate('account')} // Navigate directly to Account panel where repair tickets reside
              className="px-6 py-4 bg-brand-luxury text-white hover:bg-black/95 text-xs font-bold rounded-full text-center flex items-center justify-center gap-1 cursor-pointer shadow-md"
            >
              Check status
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
            
            <button
              onClick={handleConclude}
              className="px-6 py-4 bg-transparent border border-black/10 text-brand-primary-text hover:bg-neutral-100 text-xs font-bold rounded-full text-center"
            >
              Return to Home Page
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
