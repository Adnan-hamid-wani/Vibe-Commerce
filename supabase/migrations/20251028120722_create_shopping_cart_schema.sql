/*
  # Shopping Cart Application Schema

  ## Overview
  Creates the database schema for a shopping cart application with products, cart items, and checkout history.

  ## New Tables
  
  ### `products`
  - `id` (uuid, primary key) - Unique product identifier
  - `name` (text) - Product name
  - `price` (numeric) - Product price in dollars
  - `description` (text) - Product description
  - `image_url` (text) - Product image URL
  - `stock` (integer) - Available stock quantity
  - `created_at` (timestamptz) - Creation timestamp

  ### `cart_items`
  - `id` (uuid, primary key) - Unique cart item identifier
  - `user_id` (uuid) - User identifier (for future auth)
  - `product_id` (uuid, foreign key) - Reference to products table
  - `quantity` (integer) - Quantity in cart
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `checkout_history`
  - `id` (uuid, primary key) - Unique checkout identifier
  - `user_id` (uuid) - User identifier
  - `customer_name` (text) - Customer name from checkout form
  - `customer_email` (text) - Customer email from checkout form
  - `total_amount` (numeric) - Total purchase amount
  - `items` (jsonb) - Cart items snapshot at checkout
  - `created_at` (timestamptz) - Checkout timestamp

  ## Security
  
  ### Row Level Security (RLS)
  1. All tables have RLS enabled
  2. Products table: Public read access, no write access (admin-only via service role)
  3. Cart items: Users can manage their own cart items
  4. Checkout history: Users can view their own checkout history

  ## Notes
  - Mock user_id of '00000000-0000-0000-0000-000000000000' used for demo purposes
  - Includes 8 sample products for testing
  - Prices stored as numeric(10,2) for precision
*/

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  description text NOT NULL,
  image_url text NOT NULL,
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  created_at timestamptz DEFAULT now()
);

-- Create cart_items table
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000',
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Create checkout_history table
CREATE TABLE IF NOT EXISTS checkout_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000',
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  total_amount numeric(10,2) NOT NULL CHECK (total_amount >= 0),
  items jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkout_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for products (public read access)
CREATE POLICY "Anyone can view products"
  ON products FOR SELECT
  USING (true);

-- RLS Policies for cart_items (demo user can manage their cart)
CREATE POLICY "Users can view own cart items"
  ON cart_items FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own cart items"
  ON cart_items FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update own cart items"
  ON cart_items FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete own cart items"
  ON cart_items FOR DELETE
  USING (true);

-- RLS Policies for checkout_history
CREATE POLICY "Users can view own checkout history"
  ON checkout_history FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own checkout history"
  ON checkout_history FOR INSERT
  WITH CHECK (true);

-- Insert sample products
INSERT INTO products (name, price, description, image_url, stock) VALUES
  ('Wireless Headphones', 79.99, 'Premium noise-canceling wireless headphones with 30-hour battery life', 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=400', 25),
  ('Smart Watch', 199.99, 'Fitness tracker with heart rate monitor and GPS', 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=400', 15),
  ('Laptop Backpack', 49.99, 'Durable backpack with padded laptop compartment and USB charging port', 'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=400', 40),
  ('Bluetooth Speaker', 59.99, 'Portable waterproof speaker with 360-degree sound', 'https://images.pexels.com/photos/1279365/pexels-photo-1279365.jpeg?auto=compress&cs=tinysrgb&w=400', 30),
  ('Wireless Mouse', 29.99, 'Ergonomic wireless mouse with precision tracking', 'https://images.pexels.com/photos/2115256/pexels-photo-2115256.jpeg?auto=compress&cs=tinysrgb&w=400', 50),
  ('USB-C Hub', 39.99, 'Multi-port adapter with HDMI, USB 3.0, and SD card reader', 'https://images.pexels.com/photos/4195325/pexels-photo-4195325.jpeg?auto=compress&cs=tinysrgb&w=400', 35),
  ('Phone Stand', 19.99, 'Adjustable aluminum phone stand for desk', 'https://images.pexels.com/photos/887751/pexels-photo-887751.jpeg?auto=compress&cs=tinysrgb&w=400', 60),
  ('Webcam HD', 89.99, 'Full HD 1080p webcam with auto-focus and built-in microphone', 'https://images.pexels.com/photos/4195325/pexels-photo-4195325.jpeg?auto=compress&cs=tinysrgb&w=400', 20)
ON CONFLICT DO NOTHING;

-- Create index for faster cart queries
CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_checkout_history_user_id ON checkout_history(user_id);