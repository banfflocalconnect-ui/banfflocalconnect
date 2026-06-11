CREATE TABLE proxy_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  product_url TEXT NOT NULL,
  specs TEXT,
  status TEXT NOT NULL DEFAULT 'pending-quote' CHECK (status IN ('pending-quote', 'quoted', 'payment-received', 'purchased', 'shipped', 'delivered', 'cancelled')),
  quoted_amount DECIMAL(10,2),
  service_fee DECIMAL(10,2),
  shipping_estimate DECIMAL(10,2),
  quoted_date TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE proxy_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "proxy_orders_select" ON proxy_orders FOR SELECT TO authenticated USING (true);
CREATE POLICY "proxy_orders_insert" ON proxy_orders FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "proxy_orders_update" ON proxy_orders FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "proxy_orders_delete" ON proxy_orders FOR DELETE TO authenticated USING (true);

-- Insert sample order
INSERT INTO proxy_orders (customer_name, email, product_url, specs, status, notes) VALUES
('Jane Doe', 'jane@example.com', 'https://example-canadian-store.ca/hiking-boots', 'Size 8, Brown color, 1 pair', 'pending-quote', 'Customer needs this before their trip on July 1st');