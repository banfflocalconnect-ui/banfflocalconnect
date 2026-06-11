CREATE TABLE gear_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  total_price DECIMAL(10,2) NOT NULL,
  gear_ids TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE gear_packages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "gear_packages_select" ON gear_packages FOR SELECT TO authenticated USING (true);
CREATE POLICY "gear_packages_insert" ON gear_packages FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "gear_packages_update" ON gear_packages FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "gear_packages_delete" ON gear_packages FOR DELETE TO authenticated USING (true);

-- Insert seed data (gear_ids will be populated after we know the actual IDs)
INSERT INTO gear_packages (name, description, total_price, gear_ids) VALUES
('Camping Starter Package', 'Everything you need for your first camping adventure. Includes mountain tent and comfortable folding chair.', 30.00, ARRAY['tent-placeholder', 'chair-placeholder']),
('Hiking Starter Package', 'Essential hiking safety gear bundle. Includes bear spray and lightweight trekking poles.', 30.00, ARRAY['spray-placeholder', 'poles-placeholder']);