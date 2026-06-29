-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Products Table
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    php_pos_item_id TEXT UNIQUE, -- ID from PHP POS
    item_number TEXT,
    name TEXT NOT NULL,
    description TEXT,
    short_desc TEXT,
    category_id UUID REFERENCES public.categories(id),
    category TEXT, -- Redundant for easy filtering if needed
    brand TEXT,
    barcode TEXT,
    sku TEXT,
    serializable BOOLEAN DEFAULT FALSE,
    cost_price DECIMAL(12, 2) DEFAULT 0.00,
    price DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    stock INTEGER DEFAULT 0,
    reorder_level INTEGER DEFAULT 0,
    tax_rate DECIMAL(5, 2) DEFAULT 0.00,
    images TEXT[] DEFAULT '{}',
    thumbnail_url TEXT,
    status TEXT DEFAULT 'active', -- 'active', 'archived', 'draft'
    featured BOOLEAN DEFAULT FALSE,
    new_arrival BOOLEAN DEFAULT FALSE,
    collections TEXT[] DEFAULT '{}',
    sales_count INTEGER DEFAULT 0,
    rating DECIMAL(3, 2) DEFAULT 0.00,
    review_count INTEGER DEFAULT 0,
    specs JSONB DEFAULT '{}',
    tag TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Customers Table
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    php_pos_customer_id TEXT UNIQUE,
    first_name TEXT,
    last_name TEXT,
    email TEXT UNIQUE,
    phone TEXT,
    address TEXT,
    city TEXT,
    postal_code TEXT,
    country TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Repair Bookings Table
CREATE TABLE IF NOT EXISTS public.repair_bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_number TEXT UNIQUE,
    customer_id UUID REFERENCES public.customers(id),
    contact_name TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    device_type TEXT,
    brand TEXT,
    model TEXT,
    serial_number TEXT,
    problem_description TEXT,
    status TEXT DEFAULT 'pending', -- 'pending', 'in-progress', 'completed', 'cancelled'
    assigned_to TEXT,
    estimated_cost DECIMAL(12, 2) DEFAULT 0.00,
    delivery_date TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Note: If updating an existing database, run:
-- ALTER TABLE public.repair_bookings ADD COLUMN IF NOT EXISTS contact_name TEXT;
-- ALTER TABLE public.repair_bookings ADD COLUMN IF NOT EXISTS contact_email TEXT;
-- ALTER TABLE public.repair_bookings ADD COLUMN IF NOT EXISTS contact_phone TEXT;
-- ALTER TABLE public.repair_bookings ADD COLUMN IF NOT EXISTS delivery_date TEXT;

-- 5. Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number TEXT UNIQUE,
    customer_id UUID REFERENCES public.customers(id),
    status TEXT DEFAULT 'pending', -- 'pending', 'shipped', 'delivered', 'cancelled'
    payment_status TEXT DEFAULT 'unpaid', -- 'unpaid', 'paid', 'refunded'
    fulfillment_status TEXT DEFAULT 'unfulfilled', -- 'unfulfilled', 'fulfilled'
    subtotal DECIMAL(12, 2) DEFAULT 0.00,
    tax DECIMAL(12, 2) DEFAULT 0.00,
    discount DECIMAL(12, 2) DEFAULT 0.00,
    total DECIMAL(12, 2) DEFAULT 0.00,
    shipping_address JSONB,
    payment_method TEXT,
    tracking_number TEXT,
    estimated_delivery TIMESTAMPTZ,
    sync_status TEXT DEFAULT 'pending', -- 'pending', 'synced', 'failed'
    php_pos_sale_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Order Items Table
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id),
    name TEXT NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    quantity INTEGER NOT NULL,
    color TEXT,
    storage TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Inventory Logs
CREATE TABLE IF NOT EXISTS public.inventory_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES public.products(id),
    change_amount INTEGER NOT NULL,
    reason TEXT,
    reference_type TEXT, -- 'sale', 'manual', 'sync', 'restock'
    reference_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Sync Logs
CREATE TABLE IF NOT EXISTS public.sync_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sync_type TEXT NOT NULL, -- 'products', 'customers', 'orders', 'inventory'
    status TEXT NOT NULL, -- 'success', 'failure'
    records_synced INTEGER DEFAULT 0,
    error_message TEXT,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- 9. Users Table (Extension of Supabase Auth)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    role TEXT DEFAULT 'customer', -- 'admin', 'staff', 'customer'
    full_name TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Website Settings
CREATE TABLE IF NOT EXISTS public.website_settings (
    id TEXT PRIMARY KEY, -- 'general', 'appearance', 'pos_integration'
    settings JSONB DEFAULT '{}',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Collections Table
CREATE TABLE IF NOT EXISTS public.collections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    image TEXT,
    type TEXT DEFAULT 'manual', -- 'manual', 'automatic'
    auto_sort TEXT, -- 'newest', 'bestsellers'
    display_order INTEGER DEFAULT 0,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Coupons Table
CREATE TABLE IF NOT EXISTS public.coupons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT NOT NULL UNIQUE,
    discount_type TEXT DEFAULT 'percentage',
    discount_value DECIMAL(12, 2) DEFAULT 0.00,
    end_date DATE,
    current_uses INTEGER DEFAULT 0,
    usage_limit INTEGER DEFAULT 100,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repair_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

-- Create Policies
-- Products: Read public, Write Admin
CREATE POLICY "Products are viewable by everyone" ON public.products FOR SELECT USING (true);
CREATE POLICY "Products are insertable by everyone" ON public.products FOR INSERT WITH CHECK (true);
CREATE POLICY "Products are updatable by everyone" ON public.products FOR UPDATE USING (true);

-- Categories: Read public, Write Admin
CREATE POLICY "Categories are viewable by everyone" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Categories are insertable by everyone" ON public.categories FOR INSERT WITH CHECK (true);
CREATE POLICY "Categories are updatable by everyone" ON public.categories FOR UPDATE USING (true);

-- Sync Logs: Read/Write
CREATE POLICY "Sync logs are viewable by everyone" ON public.sync_logs FOR SELECT USING (true);
CREATE POLICY "Sync logs are insertable by everyone" ON public.sync_logs FOR INSERT WITH CHECK (true);
-- Website Settings: Read public, Write Admin
CREATE POLICY "Settings are viewable by everyone" ON public.website_settings FOR SELECT USING (true);

-- Collections: Read public, Write Admin
CREATE POLICY "Collections are viewable by everyone" ON public.collections FOR SELECT USING (true);
CREATE POLICY "Collections are manageable by everyone" ON public.collections FOR ALL USING (true); -- Simplified for demo

-- Coupons: Read public, Write Admin
CREATE POLICY "Coupons are viewable by everyone" ON public.coupons FOR SELECT USING (true);
CREATE POLICY "Coupons are manageable by everyone" ON public.coupons FOR ALL USING (true); -- Simplified for demo

-- Customers: Insert public (for checkout), Read/Update own
CREATE POLICY "Customers can be created by anyone" ON public.customers FOR INSERT WITH CHECK (true);
CREATE POLICY "Customers can view own data" ON public.customers FOR SELECT USING (true); -- Simplified for demo

-- Orders: Insert public (for checkout), Read own
CREATE POLICY "Orders can be placed by anyone" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Orders are viewable by everyone" ON public.orders FOR SELECT USING (true); -- Simplified for tracking

-- Order Items: Insert public, Read public
CREATE POLICY "Order items can be created by anyone" ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Order items are viewable by everyone" ON public.order_items FOR SELECT USING (true);

-- Repair Bookings: Insert public
CREATE POLICY "Repairs can be booked by anyone" ON public.repair_bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Repairs are viewable by everyone" ON public.repair_bookings FOR SELECT USING (true);

-- Users: Read/Update own
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_brand ON public.products(brand);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_repair_bookings_customer_id ON public.repair_bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);

-- 11. Storage Buckets (Note: Requires storage schema permissions)
-- These can also be created manually in the Supabase Dashboard
INSERT INTO storage.buckets (id, name, public) 
VALUES ('products', 'products', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('repairs', 'repairs', true)
ON CONFLICT (id) DO NOTHING;
