-- Create admin_users table to track who has admin access
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read (for checking admin status)
CREATE POLICY "admin_users_select" ON admin_users FOR SELECT USING (true);
CREATE POLICY "admin_users_insert" ON admin_users FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "admin_users_delete" ON admin_users FOR DELETE TO authenticated USING (true);

-- Insert default admin user (you'll need to create this user in Supabase Auth first)
-- This is a placeholder - the actual user must be created via Supabase Auth
INSERT INTO admin_users (email) VALUES ('admin@banfflocal.com');