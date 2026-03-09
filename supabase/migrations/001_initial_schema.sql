-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Enums
CREATE TYPE user_role AS ENUM ('contractor', 'supplier', 'admin');
CREATE TYPE material_category AS ENUM (
  'shingles', 'underlayment', 'flashing', 'fasteners',
  'gutters', 'insulation', 'ventilation', 'tools', 'other'
);
CREATE TYPE quote_status AS ENUM ('pending', 'responded', 'accepted', 'rejected', 'expired');
CREATE TYPE order_status AS ENUM (
  'pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'
);
CREATE TYPE notification_type AS ENUM (
  'quote_received', 'quote_responded', 'quote_accepted',
  'order_placed', 'order_shipped', 'order_delivered',
  'payment_received', 'review_received'
);

-- Profiles
CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        user_role   NOT NULL,
  full_name   TEXT        NOT NULL,
  avatar_url  TEXT,
  phone       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE contractor_profiles (
  id             UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  company_name   TEXT    NOT NULL,
  license_number TEXT,
  service_areas  TEXT[]  NOT NULL DEFAULT '{}',
  bio            TEXT,
  avg_rating     NUMERIC(3,2) NOT NULL DEFAULT 0,
  review_count   INT          NOT NULL DEFAULT 0
);

CREATE TABLE supplier_profiles (
  id                         UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  company_name               TEXT    NOT NULL,
  website_url                TEXT,
  description                TEXT,
  stripe_account_id          TEXT UNIQUE,
  stripe_onboarding_complete BOOLEAN NOT NULL DEFAULT FALSE,
  verified                   BOOLEAN NOT NULL DEFAULT FALSE,
  avg_rating                 NUMERIC(3,2) NOT NULL DEFAULT 0,
  review_count               INT          NOT NULL DEFAULT 0
);

-- Listings
CREATE TABLE listings (
  id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id            UUID              NOT NULL REFERENCES supplier_profiles(id) ON DELETE CASCADE,
  title                  TEXT              NOT NULL,
  description            TEXT,
  category               material_category NOT NULL,
  unit                   TEXT              NOT NULL,
  unit_price             INT               NOT NULL CHECK (unit_price > 0),
  minimum_order_quantity INT               NOT NULL DEFAULT 1,
  stock_quantity         INT,
  images                 TEXT[]            NOT NULL DEFAULT '{}',
  tags                   TEXT[]            NOT NULL DEFAULT '{}',
  is_active              BOOLEAN           NOT NULL DEFAULT TRUE,
  created_at             TIMESTAMPTZ       NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ       NOT NULL DEFAULT now(),
  search_vector          TSVECTOR GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(title,'') || ' ' || coalesce(description,''))
  ) STORED
);

CREATE INDEX idx_listings_supplier  ON listings(supplier_id);
CREATE INDEX idx_listings_category  ON listings(category);
CREATE INDEX idx_listings_search    ON listings USING GIN(search_vector);
CREATE INDEX idx_listings_is_active ON listings(is_active);

-- Quotes
CREATE TABLE quotes (
  id             UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  contractor_id  UUID         NOT NULL REFERENCES contractor_profiles(id),
  supplier_id    UUID         NOT NULL REFERENCES supplier_profiles(id),
  status         quote_status NOT NULL DEFAULT 'pending',
  message        TEXT,
  supplier_notes TEXT,
  quoted_total   INT,
  expires_at     TIMESTAMPTZ,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_quotes_contractor ON quotes(contractor_id);
CREATE INDEX idx_quotes_supplier   ON quotes(supplier_id);
CREATE INDEX idx_quotes_status     ON quotes(status);

CREATE TABLE quote_items (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id         UUID NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
  listing_id       UUID NOT NULL REFERENCES listings(id),
  quantity         INT  NOT NULL CHECK (quantity > 0),
  notes            TEXT,
  quoted_unit_price INT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_quote_items_quote   ON quote_items(quote_id);
CREATE INDEX idx_quote_items_listing ON quote_items(listing_id);

-- Orders
CREATE TABLE orders (
  id                       UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id                 UUID         NOT NULL UNIQUE REFERENCES quotes(id),
  contractor_id            UUID         NOT NULL REFERENCES contractor_profiles(id),
  supplier_id              UUID         NOT NULL REFERENCES supplier_profiles(id),
  status                   order_status NOT NULL DEFAULT 'pending_payment',
  subtotal                 INT          NOT NULL CHECK (subtotal > 0),
  platform_fee             INT          NOT NULL,
  supplier_payout          INT          NOT NULL,
  stripe_payment_intent_id TEXT UNIQUE,
  stripe_transfer_id       TEXT UNIQUE,
  delivery_line1           TEXT         NOT NULL,
  delivery_line2           TEXT,
  delivery_city            TEXT         NOT NULL,
  delivery_state           TEXT         NOT NULL,
  delivery_zip             TEXT         NOT NULL,
  delivery_country         TEXT         NOT NULL DEFAULT 'US',
  tracking_number          TEXT,
  notes                    TEXT,
  created_at               TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_contractor ON orders(contractor_id);
CREATE INDEX idx_orders_supplier   ON orders(supplier_id);
CREATE INDEX idx_orders_status     ON orders(status);

CREATE TABLE order_items (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id      UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  listing_id    UUID NOT NULL REFERENCES listings(id),
  listing_title TEXT NOT NULL,
  unit_price    INT  NOT NULL,
  quantity      INT  NOT NULL CHECK (quantity > 0),
  subtotal      INT  NOT NULL
);

CREATE INDEX idx_order_items_order ON order_items(order_id);

-- Reviews
CREATE TABLE reviews (
  id            UUID      PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id      UUID      NOT NULL REFERENCES orders(id),
  reviewer_id   UUID      NOT NULL REFERENCES profiles(id),
  reviewee_id   UUID      NOT NULL REFERENCES profiles(id),
  reviewer_role user_role NOT NULL,
  rating        SMALLINT  NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body          TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (order_id, reviewer_id)
);

CREATE INDEX idx_reviews_reviewee ON reviews(reviewee_id);

-- Notifications
CREATE TABLE notifications (
  id           UUID              PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID              NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type         notification_type NOT NULL,
  title        TEXT              NOT NULL,
  body         TEXT              NOT NULL,
  read         BOOLEAN           NOT NULL DEFAULT FALSE,
  reference_id UUID,
  created_at   TIMESTAMPTZ       NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, read);

-- Platform config
CREATE TABLE platform_config (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
INSERT INTO platform_config VALUES ('commission_rate_bps', '500');

-- Triggers
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER trg_listings_updated_at BEFORE UPDATE ON listings FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER trg_quotes_updated_at   BEFORE UPDATE ON quotes   FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER trg_orders_updated_at   BEFORE UPDATE ON orders   FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, role, full_name)
  VALUES (
    NEW.id,
    (NEW.raw_user_meta_data->>'role')::user_role,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

CREATE OR REPLACE FUNCTION update_avg_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE contractor_profiles SET
    avg_rating   = (SELECT AVG(rating) FROM reviews WHERE reviewee_id = NEW.reviewee_id),
    review_count = (SELECT COUNT(*)    FROM reviews WHERE reviewee_id = NEW.reviewee_id)
  WHERE id = NEW.reviewee_id;

  UPDATE supplier_profiles SET
    avg_rating   = (SELECT AVG(rating) FROM reviews WHERE reviewee_id = NEW.reviewee_id),
    review_count = (SELECT COUNT(*)    FROM reviews WHERE reviewee_id = NEW.reviewee_id)
  WHERE id = NEW.reviewee_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_avg_rating
  AFTER INSERT OR UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_avg_rating();

-- RLS
ALTER TABLE profiles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_profiles   ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings            ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes              ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_items         ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders              ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items         ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews             ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications       ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_public_read"  ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_self_update"  ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "cp_public_read"        ON contractor_profiles FOR SELECT USING (true);
CREATE POLICY "cp_self_write"         ON contractor_profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "sp_public_read"        ON supplier_profiles   FOR SELECT USING (true);
CREATE POLICY "sp_self_write"         ON supplier_profiles   FOR ALL USING (auth.uid() = id);
CREATE POLICY "listings_public_read"  ON listings FOR SELECT USING (is_active = true OR auth.uid() = supplier_id);
CREATE POLICY "listings_supplier_cud" ON listings FOR ALL USING (auth.uid() = supplier_id);
CREATE POLICY "quotes_parties"        ON quotes FOR ALL USING (auth.uid() = contractor_id OR auth.uid() = supplier_id);
CREATE POLICY "quote_items_parties"   ON quote_items FOR ALL USING (
  EXISTS (SELECT 1 FROM quotes q WHERE q.id = quote_items.quote_id AND (q.contractor_id = auth.uid() OR q.supplier_id = auth.uid()))
);
CREATE POLICY "orders_parties"        ON orders FOR ALL USING (auth.uid() = contractor_id OR auth.uid() = supplier_id);
CREATE POLICY "order_items_parties"   ON order_items FOR ALL USING (
  EXISTS (SELECT 1 FROM orders o WHERE o.id = order_items.order_id AND (o.contractor_id = auth.uid() OR o.supplier_id = auth.uid()))
);
CREATE POLICY "reviews_public_read"   ON reviews FOR SELECT USING (true);
CREATE POLICY "reviews_author_insert" ON reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);
CREATE POLICY "notifs_owner"          ON notifications FOR ALL USING (auth.uid() = user_id);
