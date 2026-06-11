CREATE TABLE rental_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  item_type TEXT NOT NULL CHECK (item_type IN ('gear', 'package')),
  item_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'active', 'completed', 'cancelled')),
  special_requests TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE rental_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "rental_orders_select" ON rental_orders FOR SELECT TO authenticated USING (true);
CREATE POLICY "rental_orders_insert" ON rental_orders FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "rental_orders_update" ON rental_orders FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "rental_orders_delete" ON rental_orders FOR DELETE TO authenticated USING (true);

-- Insert sample order
INSERT INTO rental_orders (customer_name, email, phone, item_type, item_id, item_name, start_date, end_date, total_price, status, special_requests) VALUES
('John Smith', 'john@example.com', '+1-555-0123', 'gear', 'sample-id', 'Mountain Tent', '2026-06-15', '2026-06-18', 75.00, 'pending', 'Need extra stakes for windy conditions');