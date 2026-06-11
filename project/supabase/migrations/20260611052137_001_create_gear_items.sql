CREATE TABLE gear_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL CHECK (category IN ('Camping', 'Hiking', 'Skiing', 'Other')),
  daily_rate DECIMAL(10,2) NOT NULL,
  weekly_rate DECIMAL(10,2),
  stock INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'unavailable')),
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE gear_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "gear_items_select" ON gear_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "gear_items_insert" ON gear_items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "gear_items_update" ON gear_items FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "gear_items_delete" ON gear_items FOR DELETE TO authenticated USING (true);

-- Insert seed data
INSERT INTO gear_items (name, description, category, daily_rate, weekly_rate, stock, status, image_url) VALUES
('Mountain Tent', 'Durable 4-season tent, sleeps 2-3 people. Easy setup with aluminum poles.', 'Camping', 25.00, 140.00, 5, 'available', 'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Lightweight Hiking Poles', 'Carbon fiber trekking poles, adjustable length, ergonomic grips.', 'Hiking', 10.00, 60.00, 12, 'available', 'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Snowboard + Bindings', 'All-mountain snowboard with responsive bindings, suitable for intermediate riders.', 'Skiing', 45.00, 250.00, 3, 'available', 'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Folding Chair', 'Portable camping chair with cup holder, supports up to 250 lbs.', 'Camping', 7.00, 40.00, 6, 'available', 'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Bear Spray', 'Professional grade bear deterrent, 225g canister with holster.', 'Hiking', 10.00, 50.00, 8, 'available', 'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=800');