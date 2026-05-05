/*
  # Fix scan_events INSERT RLS policy

  ## Problem
  The existing "Public can insert scan_events" policy used `WITH CHECK (true)`, granting
  completely unrestricted insert access to anon and authenticated roles. Any caller could
  insert arbitrary rows with fabricated product/store/campaign IDs or invalid event types.

  ## Changes
  - Drop the overly permissive INSERT policy
  - Replace it with a constrained policy that validates:
    1. product_id references a real row in the products table
    2. store_id references a real row in the stores table
    3. campaign_id references a real row in the campaigns table
    4. event_type is one of the allowed enum values
    5. anonymous_session_id is a non-empty string

  Foreign key constraints on the table already enforce referential integrity at the DB
  level, but the RLS WITH CHECK adds an explicit, auditable policy layer that prevents
  inserts that would fail FK checks from even being attempted, and rejects any row
  whose event_type or session ID doesn't meet minimum quality requirements.

  ## Security
  - Anon and authenticated users may only insert events that reference valid, existing
    products, stores, and campaigns — they cannot fabricate attribution for non-existent
    entities.
  - The SELECT policy is unchanged; public read access on scan_events is retained for
    the merchant dashboard.
*/

-- Drop the unrestricted policy
DROP POLICY IF EXISTS "Public can insert scan_events" ON scan_events;

-- Replace with a constrained policy
CREATE POLICY "Public can insert valid scan_events"
  ON scan_events
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    product_id IN (SELECT id FROM products)
    AND store_id IN (SELECT id FROM stores)
    AND campaign_id IN (SELECT id FROM campaigns)
    AND event_type IN ('scan', 'product_view', 'save', 'add_to_cart', 'purchase', 'email_signup')
    AND anonymous_session_id <> ''
  );
