/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Mail, Phone, MapPin, Clock, MessageSquare, ChevronDown, CheckCircle, 
  HelpCircle, ShieldCheck, Sparkles, Send, ArrowRight
} from 'lucide-react';

export default function ContactView() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Product Question');
  const [message, setMessage] = useState('');

  const handleMessageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && email.trim() && message.trim()) {
      setFormSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
      setTimeout(() => setFormSubmitted(false), 5000);
    }
  };

  const faqs = [
    {
      q: "Do you have certified physical repair specialists locally?",
      a: "Yes. Our registered TechHead workshop centers are staffed by master electrical engineers capable of executing motherboard micro-soldering, restoring liquid oxidized ports, and replacing display panels under absolute dustless conditions."
    },
    {
      q: "How long does priority carrier dispatch and transit take?",
      a: "Orders completed before 14:00 are compiled and dispatched on the same business day. Delivery bounds vary: Priority Ground transit takes 3-5 days, while Priority Overnight Express guarantees arrival on the very next morning."
    },
    {
      q: "Can I inspect pre-built creative workstations in person before purchasing?",
      a: "Absolutely. Our flagship offices contain hands-on demo bays where you can load your personal creator software (e.g. video rendering, visual tools) onto our X1 Ultra Workstation or CoreBook Air to inspect thermodynamic and frame metrics directly."
    },
    {
      q: "What does the standard 24-Month TechHead Care protection cover?",
      a: "Our warranty covers physical hardware components against failure, including memory degradation, thermal fan friction, battery capacity limits, and controller drift. It does not cover user water accidents (unless registered under our premium Accidental Care tier)."
    },
    {
      q: "How do you secure dynamic transaction metadata under checkout?",
      a: "Our checkout corridors utilize isolated Zero-Knowledge payment encryption. Card data compiles directly into verified cryptographic token signatures, ensuring credit card details resides completely invisible to our local servers."
    }
  ];

  return (
    <div id="contact-and-faqs-view" className="max-w-4xl mx-auto px-5 py-10 space-y-12 text-left">
      
      {/* Page Title */}
      <div className="space-y-2">
        <span className="text-[10px] font-bold text-brand-electric uppercase tracking-widest leading-none block">Helpdesk Terminal</span>
        <h1 className="text-3xl md:text-4.5xl font-extrabold tracking-tight text-brand-primary-text font-display">
          Support & Local Lab Sitemaps
        </h1>
        <p className="text-xs sm:text-sm text-brand-secondary-text">
          Connect directly with lab engineers or explore answers inside our curated hardware knowledge directory.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Business locations details + hours (5 columns) */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-white border border-black/5 rounded-[24px] p-6 shadow-premium space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-primary-text border-b border-black/[0.04] pb-2 leading-none">
              Lab Flagship Coordinates
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex gap-3 align-start">
                <MapPin className="w-5 h-5 text-brand-muted shrink-0" />
                <div className="space-y-0.5">
                  <h4 className="font-bold text-brand-primary-text leading-tight font-display">TechHead Flagship Labs</h4>
                  <p className="text-brand-secondary-text leading-normal">
                    100 Electronics Ave, Suite 300<br />
                    TechCity Center, CA 94103
                  </p>
                </div>
              </div>

              <div className="flex gap-3 align-start border-t border-black/[0.02] pt-3">
                <Clock className="w-5 h-5 text-brand-muted shrink-0" />
                <div className="space-y-0.5">
                  <h4 className="font-bold text-brand-primary-text leading-tight font-display">Laboratory Hours</h4>
                  <p className="text-brand-secondary-text leading-normal">
                    Mon - Fri: 08:30 - 18:30<br />
                    Saturday: 10:00 - 16:00<br />
                    Sunday: Closed (Diagnostics testing only)
                  </p>
                </div>
              </div>

              <div className="flex gap-3 align-start border-t border-black/[0.02] pt-3">
                <Phone className="w-5 h-5 text-brand-muted shrink-0" />
                <div className="space-y-0.5">
                  <h4 className="font-bold text-brand-primary-text leading-tight">Direct Phone Desk</h4>
                  <p className="text-brand-secondary-text font-semibold font-mono">
                    +1 (800) 555-TECH
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Map/Secure sitemap badge */}
          <div className="p-5 rounded-[24px] bg-[#EEEEEB] border border-white text-xs space-y-3 shadow-premium">
            <span className="font-extrabold text-stone-900 uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-brand-success" />
              100% Secure Communications
            </span>
            <p className="text-brand-secondary-text leading-released">
              All communications, message metadata, and service questions transit through end-to-end SSL encryption filters.
            </p>
          </div>
        </div>

        {/* Right Side: Message form (7 columns) */}
        <div className="md:col-span-7 bg-white p-6 md:p-8 rounded-[28px] border border-black/5 shadow-premium space-y-5">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">SECURE MESSAGING PANEL</span>
            <h2 className="text-lg font-bold text-brand-primary-text font-display">Send secure dispatch request</h2>
          </div>

          {formSubmitted ? (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-brand-primary-text font-semibold space-y-2 text-center">
              <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto animate-bounce" />
              <div className="text-sm font-bold text-stone-900">Message Transferred</div>
              <p className="text-brand-secondary-text font-normal">Our laboratory dispatcher has received your message and will reply via email shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleMessageSubmit} className="space-y-4 text-xs">
              <div className="space-y-1 text-left">
                <label className="font-bold text-brand-primary-text uppercase">Caller Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe" 
                  required
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div className="space-y-1 text-left">
                <label className="font-bold text-brand-primary-text uppercase">Verified return email</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@creativestudios.com" 
                  required
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div className="space-y-1 text-left">
                <label className="font-bold text-brand-primary-text uppercase block">Subject Category</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs font-bold text-brand-primary-text focus:outline-none"
                >
                  <option value="Product Question">Product Specification inquiry</option>
                  <option value="Repair Status">Active Repair diagnostic check</option>
                  <option value="Corporate Order">Enterprise volume quote</option>
                  <option value="Refund Help">Return or Carrier shipping issue</option>
                </select>
              </div>

              <div className="space-y-1 text-left">
                <label className="font-bold text-brand-primary-text uppercase">Detailed Support Message</label>
                <textarea 
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Draft your query details..." 
                  required
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-4 bg-brand-luxury text-white hover:bg-black/95 text-xs font-bold rounded-full active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <Send className="w-3.5 h-3.5" />
                Transfer secure message
              </button>
            </form>
          )}

        </div>

      </div>

      {/* FAQ KNOWLEDGE ACCORDION SEGMENT */}
      <section className="pt-12 border-t border-black/10 text-left space-y-6">
        <h2 className="text-2xl font-extrabold text-brand-primary-text font-display flex items-center gap-1.5 leading-none">
          <HelpCircle className="w-5.5 h-5.5 text-brand-muted shrink-0" />
          Hardware & Service Knowledge Directory
        </h2>

        <div className="divide-y divide-black/5 bg-white border border-black/5 rounded-[28px] overflow-hidden shadow-premium">
          {faqs.map((faq, idx) => {
            const active = activeFaq === idx;
            return (
              <div key={idx} className="transition-all">
                <button
                  onClick={() => setActiveFaq(active ? null : idx)}
                  className="w-full p-5 flex justify-between items-center text-left hover:bg-neutral-50 cursor-pointer text-xs"
                >
                  <span className="font-bold text-brand-primary-text text-sm sm:text-base font-display">{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-brand-muted transition-transform duration-305 shrink-0 ${active ? 'rotate-180 text-brand-primary-text' : ''}`} />
                </button>
                {active && (
                  <div className="px-5 pb-5 pt-0 text-xs text-brand-secondary-text leading-relaxed font-sans font-light">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
