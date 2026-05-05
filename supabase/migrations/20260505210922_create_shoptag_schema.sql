/*
  # ShopTag Schema

  1. New Tables
    - `products`: id, name, price, description, image_url
    - `stores`: id, name
    - `campaigns`: id, name, display_location
    - `scan_events`: id, product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp

  2. Seed Data
    - 4 products (Everyday Performance Jacket, Linen Overshirt, City Commuter Tote, Soft Knit Hoodie)
    - 3 stores (Queen West, Yorkdale, Gastown)
    - 4 campaigns with display locations
    - ~100 pre-seeded scan events showing a realistic funnel

  3. Security
    - RLS enabled on all tables
    - Public read access on products, stores, campaigns (static reference data)
    - Public read + insert on scan_events (anonymous attribution)
*/

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY,
  name text NOT NULL,
  price numeric(10,2) NOT NULL,
  description text NOT NULL,
  image_url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read products"
  ON products FOR SELECT
  TO anon, authenticated
  USING (true);

-- Stores table
CREATE TABLE IF NOT EXISTS stores (
  id text PRIMARY KEY,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE stores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read stores"
  ON stores FOR SELECT
  TO anon, authenticated
  USING (true);

-- Campaigns table
CREATE TABLE IF NOT EXISTS campaigns (
  id text PRIMARY KEY,
  name text NOT NULL,
  display_location text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read campaigns"
  ON campaigns FOR SELECT
  TO anon, authenticated
  USING (true);

-- Scan events table
CREATE TABLE IF NOT EXISTS scan_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id text NOT NULL REFERENCES products(id),
  store_id text NOT NULL REFERENCES stores(id),
  campaign_id text NOT NULL REFERENCES campaigns(id),
  event_type text NOT NULL CHECK (event_type IN ('scan', 'product_view', 'save', 'add_to_cart', 'purchase', 'email_signup')),
  customer_status text NOT NULL DEFAULT 'anonymous' CHECK (customer_status IN ('anonymous', 'connected')),
  display_location text NOT NULL,
  anonymous_session_id text NOT NULL,
  timestamp timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scan_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read scan_events"
  ON scan_events FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public can insert scan_events"
  ON scan_events FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Seed reference data
INSERT INTO products (id, name, price, description, image_url) VALUES
  ('jacket_001', 'Everyday Performance Jacket', 148.00, 'Lightweight, water-resistant layer for all-day wear. Available in 4 colours and sizes XS–XXL.', 'https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('overshirt_001', 'Linen Overshirt', 98.00, 'Easy-fit linen overshirt with chest pockets. A warm-weather staple in 3 washed tones.', 'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('tote_001', 'City Commuter Tote', 78.00, 'Structured canvas tote with a padded laptop sleeve. Holds everything for a full day out.', 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('hoodie_001', 'Soft Knit Hoodie', 118.00, 'Relaxed fit brushed-cotton hoodie. Preshrunk and garment-dyed for a lived-in feel.', 'https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg?auto=compress&cs=tinysrgb&w=800')
ON CONFLICT (id) DO NOTHING;

INSERT INTO stores (id, name) VALUES
  ('queen_west', 'Queen West'),
  ('yorkdale', 'Yorkdale'),
  ('gastown', 'Gastown')
ON CONFLICT (id) DO NOTHING;

INSERT INTO campaigns (id, name, display_location) VALUES
  ('spring_window', 'Spring Window Display', 'Window Display'),
  ('new_arrivals', 'New Arrivals Launch', 'Front Table'),
  ('weekend_push', 'Weekend Retail Push', 'Endcap Rack'),
  ('influencer_tryon', 'Influencer Try-On', 'Fitting Room')
ON CONFLICT (id) DO NOTHING;

-- Seed scan events: realistic funnel across products, stores, campaigns
-- jacket_001 at queen_west / new_arrivals (Front Table) — 87 scans, 72 views, 42 saves, 28 carts, 8 purchases
DO $$
DECLARE
  i int;
  sid text;
BEGIN
  -- 87 scan + product_view pairs
  FOR i IN 1..87 LOOP
    sid := 'seed_jqn_' || i;
    INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
      VALUES ('jacket_001', 'queen_west', 'new_arrivals', 'scan', 'anonymous', 'Front Table', sid, now() - (random() * interval '30 days'));
    IF i <= 72 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('jacket_001', 'queen_west', 'new_arrivals', 'product_view', 'anonymous', 'Front Table', sid, now() - (random() * interval '30 days'));
    END IF;
    IF i <= 42 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('jacket_001', 'queen_west', 'new_arrivals', 'save', 'connected', 'Front Table', sid, now() - (random() * interval '30 days'));
    END IF;
    IF i <= 28 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('jacket_001', 'queen_west', 'new_arrivals', 'add_to_cart', 'connected', 'Front Table', sid, now() - (random() * interval '30 days'));
    END IF;
    IF i <= 8 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('jacket_001', 'queen_west', 'new_arrivals', 'purchase', 'connected', 'Front Table', sid, now() - (random() * interval '30 days'));
    END IF;
  END LOOP;

  -- overshirt_001 at yorkdale / spring_window — 64 scans, 55 views, 44 saves, 18 carts, 7 purchases
  FOR i IN 1..64 LOOP
    sid := 'seed_oyw_' || i;
    INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
      VALUES ('overshirt_001', 'yorkdale', 'spring_window', 'scan', 'anonymous', 'Window Display', sid, now() - (random() * interval '30 days'));
    IF i <= 55 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('overshirt_001', 'yorkdale', 'spring_window', 'product_view', 'anonymous', 'Window Display', sid, now() - (random() * interval '30 days'));
    END IF;
    IF i <= 44 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('overshirt_001', 'yorkdale', 'spring_window', 'save', 'connected', 'Window Display', sid, now() - (random() * interval '30 days'));
    END IF;
    IF i <= 18 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('overshirt_001', 'yorkdale', 'spring_window', 'add_to_cart', 'connected', 'Window Display', sid, now() - (random() * interval '30 days'));
    END IF;
    IF i <= 7 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('overshirt_001', 'yorkdale', 'spring_window', 'purchase', 'connected', 'Window Display', sid, now() - (random() * interval '30 days'));
    END IF;
  END LOOP;

  -- tote_001 at gastown / weekend_push — 51 scans, 38 views, 22 saves, 18 carts, 12 purchases
  FOR i IN 1..51 LOOP
    sid := 'seed_tgw_' || i;
    INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
      VALUES ('tote_001', 'gastown', 'weekend_push', 'scan', 'anonymous', 'Endcap Rack', sid, now() - (random() * interval '30 days'));
    IF i <= 38 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('tote_001', 'gastown', 'weekend_push', 'product_view', 'anonymous', 'Endcap Rack', sid, now() - (random() * interval '30 days'));
    END IF;
    IF i <= 22 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('tote_001', 'gastown', 'weekend_push', 'save', 'connected', 'Endcap Rack', sid, now() - (random() * interval '30 days'));
    END IF;
    IF i <= 18 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('tote_001', 'gastown', 'weekend_push', 'add_to_cart', 'connected', 'Endcap Rack', sid, now() - (random() * interval '30 days'));
    END IF;
    IF i <= 12 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('tote_001', 'gastown', 'weekend_push', 'purchase', 'connected', 'Endcap Rack', sid, now() - (random() * interval '30 days'));
    END IF;
  END LOOP;

  -- hoodie_001 at queen_west / influencer_tryon — 45 scans, 40 views, 25 saves, 14 carts, 5 purchases
  FOR i IN 1..45 LOOP
    sid := 'seed_hqi_' || i;
    INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
      VALUES ('hoodie_001', 'queen_west', 'influencer_tryon', 'scan', 'anonymous', 'Fitting Room', sid, now() - (random() * interval '30 days'));
    IF i <= 40 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('hoodie_001', 'queen_west', 'influencer_tryon', 'product_view', 'anonymous', 'Fitting Room', sid, now() - (random() * interval '30 days'));
    END IF;
    IF i <= 25 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('hoodie_001', 'queen_west', 'influencer_tryon', 'save', 'connected', 'Fitting Room', sid, now() - (random() * interval '30 days'));
    END IF;
    IF i <= 14 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('hoodie_001', 'queen_west', 'influencer_tryon', 'add_to_cart', 'connected', 'Fitting Room', sid, now() - (random() * interval '30 days'));
    END IF;
    IF i <= 5 THEN
      INSERT INTO scan_events (product_id, store_id, campaign_id, event_type, customer_status, display_location, anonymous_session_id, timestamp)
        VALUES ('hoodie_001', 'queen_west', 'influencer_tryon', 'purchase', 'connected', 'Fitting Room', sid, now() - (random() * interval '30 days'));
    END IF;
  END LOOP;
END $$;
