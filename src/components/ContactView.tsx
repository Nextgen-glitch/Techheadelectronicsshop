/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent } from 'react';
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

  const handleMessageSubmit = (e: FormEvent) => {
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
      q: "Can you fix my devices locally?",
      a: "Yes! Our store has a real repair workshop. Our friendly team can fix cracked screens, water damage, and other common hardware issues right here."
    },
    {
      q: "How long does shipping take?",
      a: "If you order before 2:00 PM, we ship it out the same day! Standard ground shipping takes 3 to 5 days, and express shipping takes 1 day."
    },
    {
      q: "Can I try out products in your store?",
      a: "Yes, of course! We have a hands-on demo table in our store where you can test out our phones, laptops, and accessories to see how they feel before you buy."
    },
    {
      q: "What does your 2-year warranty cover?",
      a: "Our warranty covers any natural hardware problems, like a screen stops working or a battery doesn't hold a charge. It does not cover accidental damage like drops or spills."
    },
    {
      q: "Is my credit card safe here?",
      a: "Yes, completely! We use secure checkout systems. Your credit card details are handled safely and are never stored on our servers."
    }
  ];

  return (
    <div id="contact-and-faqs-view" className="max-w-4xl mx-auto px-5 py-10 space-y-12 text-left">
      
      {/* Page Title */}
      <div className="space-y-2">
        <span className="text-[10px] font-bold text-brand-electric uppercase tracking-widest leading-none block">Need Help?</span>
        <h1 className="text-3xl md:text-4.5xl font-extrabold tracking-tight text-brand-primary-text font-display">
          Contact Us
        </h1>
        <p className="text-xs sm:text-sm text-brand-secondary-text">
          Get in touch with us or check our common questions below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Business locations details + hours (5 columns) */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-white border border-black/5 rounded-[24px] p-6 shadow-premium space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-primary-text border-b border-black/[0.04] pb-2 leading-none">
              Store Location
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex gap-3 align-start">
                <MapPin className="w-5 h-5 text-brand-muted shrink-0" />
                <div className="space-y-0.5">
                  <h4 className="font-bold text-brand-primary-text leading-tight font-display">TechHead Store</h4>
                  <p className="text-brand-secondary-text leading-normal">
                    100 Electronics Ave, Suite 300<br />
                    San Francisco, CA 94103
                  </p>
                </div>
              </div>

              <div className="flex gap-3 align-start border-t border-black/[0.02] pt-3">
                <Clock className="w-5 h-5 text-brand-muted shrink-0" />
                <div className="space-y-0.5">
                  <h4 className="font-bold text-brand-primary-text leading-tight font-display">Store Hours</h4>
                  <p className="text-brand-secondary-text leading-normal">
                    Mon - Fri: 08:30 - 18:30<br />
                    Saturday: 10:00 - 16:00<br />
                    Sunday: Closed
                  </p>
                </div>
              </div>

              <div className="flex gap-3 align-start border-t border-black/[0.02] pt-3">
                <Phone className="w-5 h-5 text-brand-muted shrink-0" />
                <div className="space-y-0.5">
                  <h4 className="font-bold text-brand-primary-text leading-tight">Call Us</h4>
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
              Your Privacy is Protected
            </span>
            <p className="text-brand-secondary-text leading-released">
              We keep all your messages and info safe and private. We never share your email with anyone else.
            </p>
          </div>
        </div>

        {/* Right Side: Message form (7 columns) */}
        <div className="md:col-span-7 bg-white p-6 md:p-8 rounded-[28px] border border-black/5 shadow-premium space-y-5">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">SEND A MESSAGE</span>
            <h2 className="text-lg font-bold text-brand-primary-text font-display">Send a message to our team</h2>
          </div>

          {formSubmitted ? (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-brand-primary-text font-semibold space-y-2 text-center">
              <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto animate-bounce" />
              <div className="text-sm font-bold text-stone-900">Message Sent!</div>
              <p className="text-brand-secondary-text font-normal">We got your message! Our team will reply to your email soon.</p>
            </div>
          ) : (
            <form onSubmit={handleMessageSubmit} className="space-y-4 text-xs">
              <div className="space-y-1 text-left">
                <label className="font-bold text-brand-primary-text uppercase">Your Name</label>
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
                <label className="font-bold text-brand-primary-text uppercase">Your Email</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@example.com" 
                  required
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div className="space-y-1 text-left">
                <label className="font-bold text-brand-primary-text uppercase block">What is this about?</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs font-bold text-brand-primary-text focus:outline-none"
                >
                  <option value="Product Question">Questions about a product</option>
                  <option value="Repair Status">Check my repair status</option>
                  <option value="Corporate Order">Buying in bulk</option>
                  <option value="Refund Help">Help with returns or shipping</option>
                </select>
              </div>

              <div className="space-y-1 text-left">
                <label className="font-bold text-brand-primary-text uppercase">Your Message</label>
                <textarea 
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..." 
                  required
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-4 bg-brand-luxury text-white hover:bg-black/95 text-xs font-bold rounded-full active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <Send className="w-3.5 h-3.5" />
                Send Message
              </button>
            </form>
          )}

        </div>

      </div>

      {/* FAQ KNOWLEDGE ACCORDION SEGMENT */}
      <section className="pt-12 border-t border-black/10 text-left space-y-6">
        <h2 className="text-2xl font-extrabold text-brand-primary-text font-display flex items-center gap-1.5 leading-none">
          <HelpCircle className="w-5.5 h-5.5 text-brand-muted shrink-0" />
          Frequently Asked Questions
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
