# Admin Setup Guide

This project now requires authentication for the admin panel.

## Create Admin User

To create an admin user:

1. Go to your Supabase Dashboard → Authentication → Users
2. Click "Add user" or "Invite"
3. Create a user with:
   - **Email:** `admin@banfflocal.com` (or any email)
   - **Password:** Choose a secure password

4. After creating the user, verify they are in the `admin_users` table:
   - Go to Table Editor → `admin_users`
   - If the email isn't listed, add it manually:
     ```sql
     INSERT INTO admin_users (email) VALUES ('admin@banfflocal.com');
     ```

## Test Admin Access

1. Navigate to `/admin` - you'll be redirected to login
2. Sign in with your admin credentials
3. You'll have full access to the admin panel

## Adding More Admin Users

Simply:
1. Create the user in Supabase Auth (Authentication → Users)
2. Add their email to the `admin_users` table:
   ```sql
   INSERT INTO admin_users (email) VALUES ('newadmin@example.com');
   ```

## Removing Admin Access

Remove the email from `admin_users` table:
```sql
DELETE FROM admin_users WHERE email = 'admin@example.com';
```

The user account remains, but they lose admin panel access.
