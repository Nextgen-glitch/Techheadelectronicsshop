/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Lock, CreditCard, ChevronRight, CheckCircle, ArrowLeft, 
  Plus, Sparkles, ClipboardCheck, ArrowRight,
  ShieldCheck, HelpCircle, Truck, ShoppingBag
} from 'lucide-react';
import { CartItem, Product, ColorSwatch } from '../types';

interface CheckoutViewProps {
  cartItems: CartItem[];
  onClearCart: () => void;
  onNavigate: (view: string) => void;
  onCompleteCheckout: (orderId: string, orderDetails: any) => void;
}

export default function CheckoutView({
  cartItems,
  onClearCart,
  onNavigate,
  onCompleteCheckout
}: CheckoutViewProps) {
  // Checkout Steps: 1 = Contact Info, 2 = Shipping, 3 = Payment, 4 = Confirmation
  const [step, setStep] = useState<number>(1);

  // Form Fields State
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [phone, setPhone] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');

  // Generated attributes
  const [generatedOrderId, setGeneratedOrderId] = useState('');
  const [validationError, setValidationError] = useState('');

  // Calculations
  const calculations = React.useMemo(() => {
    const subtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const shipping = subtotal > 350 ? 0 : 12;
    const tax = Math.round(subtotal * 0.08);
    const total = subtotal + shipping + tax;
    return { subtotal, shipping, tax, total };
  }, [cartItems]);

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !phone.trim()) {
      setValidationError('Please configure email and mobile contact contact pathways.');
      return;
    }
    setValidationError('');
    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !address.trim() || !city.trim() || !postalCode.trim()) {
      setValidationError('Please complete all physical logistics dispatch attributes.');
      return;
    }
    setValidationError('');
    setStep(3);
  };

  const handleStep3Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardName.trim() || !cardNumber.trim() || !cardExpiry.trim() || !cardCVV.trim()) {
      setValidationError('Please populate credit card transaction fields.');
      return;
    }

    setValidationError('');
    
    // Generate a unique beautiful techhead receipt code
    const uniqueReceiptCode = `TH-2026-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).substring(3, 7).toUpperCase()}`;
    setGeneratedOrderId(uniqueReceiptCode);

    // Save mock order globally in App.tsx state
    const simulatedOrder = {
      id: uniqueReceiptCode,
      date: new Date().toLocaleDateString(),
      items: cartItems.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        image: item.product.images[0],
        price: item.product.price,
        quantity: item.quantity,
        color: item.selectedColor.name,
        storage: item.selectedStorage
      })),
      subtotal: calculations.subtotal,
      shipping: calculations.shipping,
      tax: calculations.tax,
      discount: 0,
      total: calculations.total,
      shippingAddress: {
        name: `${firstName} ${lastName}`,
        email: email,
        phone: phone,
        address: address,
        city: city,
        postalCode: postalCode,
        country: 'United States'
      },
      paymentMethod: `Credit Card (•••• •••• •••• ${cardNumber.slice(-4) || '1234'})`,
      status: 'Order Placed',
      trackingNumber: `TH-TRACK-${Math.floor(500000 + Math.random() * 400000)}`,
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString()
    };

    onCompleteCheckout(uniqueReceiptCode, simulatedOrder);
    setStep(4); // Trigger beautiful confirmation panel
  };

  const handleFinishAndClear = () => {
    onClearCart();
    onNavigate('home');
  };

  return (
    <div id="checkout-view" className="max-w-4xl mx-auto px-5 py-8 md:py-12 space-y-8 text-left">
      
      {/* 4-Step Progress Indicator (Hidden in step 4 confirmation for massive client surprise impact) */}
      {step < 4 && (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-black/5">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => onNavigate('cart')}
              className="p-2 hover:bg-neutral-100 rounded-full text-brand-secondary-text hover:text-brand-luxury transition-colors"
              aria-label="Back to cart"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="text-left">
              <span className="text-[9px] font-bold text-brand-muted uppercase tracking-wider">Distraction-Free Tunnel</span>
              <h1 className="text-xl font-bold text-brand-primary-text font-display leading-none">Checkout secure channel</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-brand-muted uppercase tracking-wider font-mono">
            <span className={step === 1 ? 'text-brand-luxury font-extrabold underline underline-offset-4' : ''}>01 CONTACT</span>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-300" />
            <span className={step === 2 ? 'text-brand-luxury font-extrabold underline underline-offset-4' : ''}>02 SHIPPING</span>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-300" />
            <span className={step === 3 ? 'text-brand-luxury font-extrabold underline underline-offset-4' : ''}>03 PAYMENT</span>
          </div>
        </div>
      )}

      {/* STEP 1: CONTACT INFORMATION */}
      {step === 1 && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          <form onSubmit={handleStep1Submit} className="md:col-span-7 bg-white p-6 md:p-8 rounded-[28px] border border-black/5 shadow-premium space-y-5 text-left">
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-bold text-brand-electric">Secure Verification Step 1</div>
              <h2 className="text-xl font-extrabold text-brand-primary-text font-display">Client Contact Credentials</h2>
              <p className="text-xs text-brand-secondary-text">Identify yourself to track real-time laboratory updates and receipts.</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-primary-text uppercase tracking-wider block">Professional Email Contact</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. creator@workstation.com" 
                required
                className="w-full bg-[#FAFAF8] border border-black/10 px-5 py-3.5 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary focus:ring-1"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-primary-text uppercase tracking-wider block">Telephone Gateway number</label>
              <input 
                type="tel" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +1 (555) 904-8392" 
                required
                className="w-full bg-[#FAFAF8] border border-black/10 px-5 py-3.5 rounded-xl text-xs text-brand-primary-text focus:outline-none focus:border-brand-primary focus:ring-1"
              />
            </div>

            {validationError && <div className="text-xs font-bold text-brand-error">{validationError}</div>}

            <button 
              type="submit"
              className="w-full py-4 bg-brand-luxury hover:bg-black/90 text-white text-xs font-bold rounded-full active:scale-95 transition-transform flex items-center justify-center gap-1 cursor-pointer"
            >
              Continue to delivery parameters
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
            
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-brand-muted font-bold tracking-wider uppercase text-center pt-2">
              <Lock className="w-3.5 h-3.5 text-brand-success" />
              AES-256 secure network corridor active
            </div>
          </form>

          {/* Right Summary Column */}
          <div className="md:col-span-5 space-y-4">
            <OrdersSidebarCalculations calculations={calculations} items={cartItems} />
          </div>

        </div>
      )}

      {/* STEP 2: SHIPPING PARAMETERS */}
      {step === 2 && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          <form onSubmit={handleStep2Submit} className="md:col-span-7 bg-white p-6 md:p-8 rounded-[28px] border border-black/5 shadow-premium space-y-5">
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-bold text-brand-electric">Secure Verification Step 2</div>
              <h2 className="text-xl font-extrabold text-brand-primary-text font-display">Logistics & Delivering parameters</h2>
              <p className="text-xs text-brand-secondary-text">Instruct our Priority Dispatch Hub where to configure carbon-neutral transit lanes.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-primary-text uppercase block">First Name</label>
                <input 
                  type="text" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John" 
                  required
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-primary-text uppercase block">Last Name</label>
                <input 
                  type="text" 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe" 
                  required
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-primary-text uppercase block">Physical Street Address</label>
              <input 
                type="text" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="100 Silicon Boulevard" 
                required
                className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-primary-text uppercase block">City</label>
                <input 
                  type="text" 
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="San Francisco" 
                  required
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-primary-text uppercase block">Postal Code</label>
                <input 
                  type="text" 
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="94105" 
                  required
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs text-brand-primary-text focus:outline-none"
                />
              </div>
            </div>

            {validationError && <div className="text-xs font-bold text-brand-error">{validationError}</div>}

            <div className="flex gap-3 pt-2">
              <button 
                type="button" 
                onClick={() => setStep(1)}
                className="flex-1 py-4 border border-black/10 text-brand-primary-text text-xs font-bold rounded-full text-center active:scale-95 transition-all"
              >
                Back
              </button>
              
              <button 
                type="submit"
                className="flex-[2] py-4 bg-brand-luxury text-white hover:bg-black/90 text-xs font-bold rounded-full active:scale-95 transition-all text-center flex items-center justify-center gap-1 cursor-pointer"
              >
                Continue to Payment
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>
          </form>

          {/* Right Summary Column */}
          <div className="md:col-span-5 space-y-4">
            <OrdersSidebarCalculations calculations={calculations} items={cartItems} />
          </div>

        </div>
      )}

      {/* STEP 3: PAYMENT & AUDIT REVIEWS */}
      {step === 3 && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          <form onSubmit={handleStep3Submit} className="md:col-span-7 bg-white p-6 md:p-8 rounded-[28px] border border-black/5 shadow-premium space-y-5 text-left">
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-bold text-brand-electric">Secure Verification Step 3</div>
              <h2 className="text-xl font-extrabold text-[#111111] font-display">Secure Transaction Gateway</h2>
              <p className="text-xs text-brand-secondary-text">Fill in standard testing payment credentials safely. Zero genuine billing is processed.</p>
            </div>

            <div className="p-4 rounded-xl bg-orange-50/50 border border-orange-200 text-xs text-brand-secondary-text leading-relaxed">
              💡 <span className="font-bold text-brand-primary-text">Safe Simulator Mode:</span> Type mock numeric credentials (e.g. 4111 8888 2222 5555) to register order success without physical card exposure.
            </div>

            <div className="space-y-2 text-left">
              <label className="text-xs font-bold text-brand-primary-text uppercase block">Cardholder Legal Name</label>
              <input 
                type="text" 
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                placeholder="JOHN DOE" 
                required
                className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3.5 rounded-xl text-xs font-mono uppercase text-[#111111] focus:outline-none"
              />
            </div>

            <div className="space-y-2 text-left">
              <label className="text-xs font-bold text-brand-primary-text uppercase block">16-Digit Card Credentials</label>
              <div className="relative">
                <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
                <input 
                  type="text" 
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="4111 •••• •••• 5555" 
                  required
                  maxLength={19}
                  className="w-full bg-[#FAFAF8] border border-black/10 py-3.5 pl-11 pr-4 rounded-xl text-xs font-mono text-[#111111] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 text-left">
                <label className="text-xs font-bold text-brand-primary-text uppercase block">Expiry Bounds</label>
                <input 
                  type="text" 
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  placeholder="MM/YY" 
                  maxLength={5}
                  required
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs font-mono text-[#111111] focus:outline-none focus:border-brand-primary"
                />
              </div>
              <div className="space-y-2 text-left">
                <label className="text-xs font-bold text-brand-primary-text uppercase block">CVV Pin</label>
                <input 
                  type="password" 
                  value={cardCVV}
                  onChange={(e) => setCardCVV(e.target.value)}
                  placeholder="•••" 
                  maxLength={3}
                  required
                  className="w-full bg-[#FAFAF8] border border-black/10 px-4 py-3 rounded-xl text-xs font-mono text-[#111111] focus:outline-none"
                />
              </div>
            </div>

            {validationError && <div className="text-xs font-bold text-brand-error">{validationError}</div>}

            <div className="flex gap-3 pt-2">
              <button 
                type="button" 
                onClick={() => setStep(2)}
                className="flex-1 py-4 border border-black/10 text-brand-primary-text text-xs font-bold rounded-full text-center active:scale-95 transition-all"
              >
                Back
              </button>
              
              <button 
                type="submit"
                id="checkout-payment-btn"
                className="flex-[2] py-4 bg-brand-success text-brand-primary-text hover:bg-emerald-400 text-xs font-extrabold rounded-full active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer shadow-heavy"
              >
                <Lock className="w-3.5 h-3.5 text-brand-primary-text" />
                Submit Testing Order — ${calculations.total}
              </button>
            </div>
          </form>

          {/* Right Summary Column */}
          <div className="md:col-span-5 space-y-4">
            <OrdersSidebarCalculations calculations={calculations} items={cartItems} />
          </div>

        </div>
      )}

      {/* STEP 4: ORDER SUCCESS CONFIRMATION RECEIPT */}
      {step === 4 && (
        <div className="bg-[#FAFAF8] border border-white rounded-[32px] p-6 sm:p-12 text-center max-w-2xl mx-auto space-y-8 shadow-premium text-left">
          
          <div className="space-y-3 text-center">
            <div className="w-[72px] h-[72px] bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-brand-success shadow-inner">
              <CheckCircle className="w-10 h-10 text-emerald-600 animate-bounce" />
            </div>
            
            <div className="space-y-1">
              <div className="text-[10px] font-bold text-brand-electric uppercase tracking-widest">TRANSACTION PERFECTED</div>
              <h1 className="text-3xl font-extrabold text-[#111111] font-display">Hardware Reserved Successfully</h1>
              <p className="text-xs text-brand-secondary-text">Congratulations! We verified mock payment details. Your active shipment timeline starts today.</p>
            </div>
          </div>

          {/* Generated Code Invoice Block */}
          <div className="bg-white rounded-2xl border border-black/5 p-5 md:p-6 space-y-4 text-xs">
            <div className="flex justify-between items-baseline border-b border-black/5 pb-3">
              <span className="font-bold text-brand-secondary-text uppercase tracking-wider">Unique Delivery Code</span>
              <span className="font-mono font-bold text-stone-900 text-sm">{generatedOrderId}</span>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between">
                <span>Receiver Identity</span>
                <span className="font-bold text-[#111111]">{firstName} {lastName}</span>
              </div>
              <div className="flex justify-between">
                <span>Physical Hub address</span>
                <span className="font-bold text-[#111111]">{address}, {city}, USA</span>
              </div>
              <div className="flex justify-between">
                <span>Priority Carrier dispatch</span>
                <span className="font-bold text-brand-electric">Ground Transit Priority (3-5 Days)</span>
              </div>
              <div className="flex justify-between">
                <span>Receipt Total charged</span>
                <span className="font-mono font-bold text-stone-900 text-sm">${calculations.total}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-black/5 grid grid-cols-2 gap-4">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider">Estimated Delivery</span>
                <div className="font-mono text-xs font-bold text-stone-900">
                  {new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                </div>
              </div>
              <div className="space-y-0.5 text-right">
                <span className="text-[10px] font-bold text-brand-muted uppercase tracking-wider text-right">Carrier Code link</span>
                <div className="font-mono text-xs font-bold text-brand-electric">TH-TRACK-PENDING</div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-[#EEEEEB] rounded-xl text-xs text-brand-secondary-text text-center space-y-1 leading-relaxed">
            <span className="font-bold text-[#111111]">💡 Test your Order Timeline:</span> Copy your unique delivery code <b className="font-mono text-stone-900">{generatedOrderId}</b> and click "Track Live Shipment Route" below to view transit checkpoints!
          </div>

          {/* Conclude navigation links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => {
                onClearCart();
                onNavigate('tracking'); // Navigate directly to order tracking with this code
              }}
              className="px-6 py-4 bg-brand-luxury text-white hover:bg-black/95 text-xs font-bold rounded-full text-center flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Truck className="w-4 h-4" />
              Track Live Shipment Route
            </button>
            
            <button
              onClick={handleFinishAndClear}
              className="px-6 py-4 bg-transparent border border-black/10 text-brand-primary-text hover:bg-neutral-100 text-xs font-bold rounded-full text-center"
            >
              Conclude checkout & reset
            </button>
          </div>

        </div>
      )}

    </div>
  );
}

// Internal reusable widget for checkout summary panel in columns
function OrdersSidebarCalculations({ calculations, items }: { calculations: any, items: CartItem[] }) {
  return (
    <div className="bg-brand-soft border border-black/5 rounded-[24px] p-5 space-y-4 text-left">
      <h3 className="text-xs font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5 border-b border-black/10 pb-3">
        <ShoppingBag className="w-4 h-4 text-brand-muted" />
        Items under transaction
      </h3>

      <div className="space-y-3 overflow-y-auto max-h-52 divide-y divide-black/[0.04]">
        {items.map((item, idx) => (
          <div key={idx} className="flex gap-3 pt-2.5 items-center justify-between text-xs">
            <img src={item.product.images[0]} alt={item.product.name} className="w-10 h-10 object-cover rounded-lg bg-white border border-black/5 shrink-0" />
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-brand-primary-text truncate">{item.product.name}</h4>
              <p className="text-[10px] text-brand-muted">Qty: {item.quantity} • {item.selectedColor.name}</p>
            </div>
            <span className="font-mono text-brand-primary-text font-bold text-right shrink-0">
              ${item.product.price * item.quantity}
            </span>
          </div>
        ))}
      </div>

      <div className="text-xs space-y-2.5 pt-4 border-t border-black/10 text-brand-secondary-text font-medium font-sans">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span className="font-mono text-brand-primary-text font-bold">${calculations.subtotal}</span>
        </div>
        <div className="flex justify-between">
          <span>Courier dispatch shipping</span>
          <span className="font-mono text-brand-primary-text font-bold">
            {calculations.shipping === 0 ? 'FREE' : `$${calculations.shipping}`}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Estimated Sales Tax (8%)</span>
          <span className="font-mono text-brand-primary-text font-bold">${calculations.tax}</span>
        </div>
        <div className="flex justify-between text-sm font-extrabold text-brand-primary-text pt-2 leading-none border-t border-black/[0.04]">
          <span>Total Balance</span>
          <span className="font-mono">${calculations.total}</span>
        </div>
      </div>
    </div>
  );
}
