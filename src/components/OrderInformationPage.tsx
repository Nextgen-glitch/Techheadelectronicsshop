import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { CartItem } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Loader2 } from 'lucide-react';

interface Props {
  cart: CartItem[];
  subtotal: number;
  total: number;
  onClearCart: () => void;
}

export const OrderInformationPage: React.FC<Props> = ({ cart, subtotal, total, onClearCart }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Bahamas',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.firstName) newErrors.firstName = 'First Name is required';
    if (!formData.lastName) newErrors.lastName = 'Last Name is required';
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Valid Email is required';
    if (!formData.phone) newErrors.phone = 'Phone Number is required';
    if (!formData.address) newErrors.address = 'Street Address is required';
    if (!formData.city) newErrors.city = 'City is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    try {
        // 1. Get or Create Customer
        let { data: existingCustomer, error: customerFetchError } = await supabase
            .from('customers')
            .select('id')
            .eq('email', formData.email)
            .single();

        let customerId = existingCustomer?.id;

        if (!customerId) {
            const { data: newCustomer, error: customerInsertError } = await supabase
                .from('customers')
                .insert([{
                    first_name: formData.firstName,
                    last_name: formData.lastName,
                    email: formData.email,
                    phone: formData.phone,
                    address: formData.address,
                    city: formData.city,
                    postal_code: formData.postalCode,
                    country: formData.country,
                }])
                .select('id')
                .single();
            
            if (customerInsertError) throw customerInsertError;
            customerId = newCustomer?.id;
        }

        // 2. Create Order
        const date = new Date();
        const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
        const { count } = await supabase.from('orders').select('*', { count: 'exact', head: true });
        const orderNumber = `THE-${dateStr}-${((count || 0) + 1).toString().padStart(4, '0')}`;

        const { data: order, error: orderInsertError } = await supabase
            .from('orders')
            .insert([{
                customer_id: customerId,
                status: 'Pending',
                payment_status: 'Payment Pending',
                fulfillment_status: 'Pending',
                subtotal: subtotal,
                tax: 0,
                discount: 0,
                total: total,
                payment_method: 'Pay at Store Pickup',
                shipping_address: `${formData.address}, ${formData.city}, ${formData.country}`,
            }])
            .select('id')
            .single();

        if (orderInsertError) throw orderInsertError;

        // 3. Insert Order Items
        const orderItems = cart.map(item => ({
            order_id: order.id,
            product_id: item.product.id,
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity,
            color: item.selectedColor?.name ?? null,
            storage: item.selectedStorage ?? null
        }));

        const { error: itemsInsertError } = await supabase
            .from('order_items')
            .insert(orderItems);

        if (itemsInsertError) throw itemsInsertError;

        // Call server function for emails
        try {
            await fetch('/api/send-order-emails', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderId: order.id })
            });
        } catch (e) {
            console.error('Email sending failed', e);
        }

        onClearCart();
        setShowSuccess(true);
    } catch (error) {
        console.error('Error submitting order:', error);
        alert('Failed to submit order. Please try again.');
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Complete Your Order</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="First Name *" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="border p-2 rounded" />
                    <input type="text" placeholder="Last Name *" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="border p-2 rounded" />
                </div>
                {errors.firstName && <p className="text-red-500 text-sm">{errors.firstName}</p>}
                {errors.lastName && <p className="text-red-500 text-sm">{errors.lastName}</p>}
                
                <input type="email" placeholder="Email Address *" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border p-2 rounded" />
                {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                
                <input type="tel" placeholder="Phone Number *" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border p-2 rounded" />
                {errors.phone && <p className="text-red-500 text-sm">{errors.phone}</p>}
                
                <input type="text" placeholder="Street Address *" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full border p-2 rounded" />
                
                <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="City *" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="border p-2 rounded" />
                    <input type="text" placeholder="Postal Code (optional)" value={formData.postalCode} onChange={e => setFormData({...formData, postalCode: e.target.value})} className="border p-2 rounded" />
                </div>
                
                <button type="submit" disabled={isSubmitting} className="w-full bg-[#1687C7] text-white py-3 rounded-lg font-bold hover:bg-[#1687C7]/90 transition">
                    {isSubmitting ? <Loader2 className="animate-spin mx-auto" /> : 'Place Order'}
                </button>
            </form>

            <div className="bg-stone-50 p-6 rounded-lg h-fit">
                <h2 className="text-xl font-bold mb-4">Order Summary</h2>
                {cart.map((item, index) => (
                    <div key={index} className="flex gap-4 mb-4 border-b pb-4">
                        <img src={item.product.images[0]} alt={item.product.name} className="w-16 h-16 object-cover rounded" />
                        <div>
                            <p className="font-semibold">{item.product.name}</p>
                            <p>Qty: {item.quantity}</p>
                            <p>${(item.product.price * item.quantity).toFixed(2)}</p>
                        </div>
                    </div>
                ))}
                <div className="mt-4 border-t pt-4">
                    <p className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></p>
                    <p className="flex justify-between font-bold text-xl"><span>Total</span><span>${total.toFixed(2)}</span></p>
                </div>
            </div>
        </div>

        <AnimatePresence>
            {showSuccess && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
                    <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white p-8 rounded-2xl max-w-md w-full text-center">
                        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold mb-4">Order Successfully Received</h2>
                        <p className="mb-6">Thank you for placing your order with TechHead Electronics. Please check your inbox or spam folder for your order details.</p>
                        <button onClick={() => navigate('/')} className="block w-full bg-black text-white py-3 rounded-lg font-bold mb-2">Continue Shopping</button>
                        <button onClick={() => navigate('/orders')} className="block w-full border py-3 rounded-lg font-bold">View My Order</button>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    </div>
  );
};
